import importlib, os, re, sys, tempfile
files = {"graph.py":"\"\"\"Dependency graph between tasks.\"\"\"\n\n\nclass TaskGraph:\n    \"\"\"Tasks may only depend on tasks added before them, so the graph has no cycles.\"\"\"\n\n    def __init__(self):\n        self._deps = {}  # task_id -> tuple of dependency ids\n        self._dependents = {}  # task_id -> set of ids that depend on it\n        self._order = []\n\n    def add(self, task_id, deps=()):\n        if task_id in self._deps:\n            raise ValueError(\"duplicate task %r\" % (task_id,))\n        deps = tuple(dict.fromkeys(deps))\n        for dep in deps:\n            if dep not in self._deps:\n                raise KeyError(dep)\n        self._deps[task_id] = deps\n        self._dependents[task_id] = set()\n        self._order.append(task_id)\n        for dep in deps:\n            self._dependents[dep].add(task_id)\n\n    def __contains__(self, task_id):\n        return task_id in self._deps\n\n    def dependencies(self, task_id):\n        return self._deps[task_id]\n\n    def dependents(self, task_id):\n        \"\"\"Direct dependents, sorted.\"\"\"\n        return sorted(self._dependents[task_id], key=self._order.index)\n\n    def descendants(self, task_id):\n        \"\"\"Every task that depends on `task_id`, directly or through others.\"\"\"\n        seen = set()\n        stack = list(self._dependents[task_id])\n        while stack:\n            current = stack.pop()\n            if current in seen:\n                continue\n            seen.add(current)\n        return seen\n\n    def ancestors(self, task_id):\n        \"\"\"Every task `task_id` needs, directly or through others.\"\"\"\n        seen = set()\n        stack = list(self._deps[task_id])\n        while stack:\n            current = stack.pop()\n            if current not in seen:\n                seen.add(current)\n                stack.extend(self._deps[current])\n        return seen\n\n    def depth(self, task_id):\n        \"\"\"Length of the longest dependency chain below `task_id` (0 for a root).\"\"\"\n        deps = self._deps[task_id]\n        return 0 if not deps else 1 + max(self.depth(d) for d in deps)\n\n    def order(self):\n        \"\"\"Task ids with every task after its dependencies, otherwise in insertion order.\"\"\"\n        return list(self._order)\n\n    def roots(self):\n        return [t for t in self._order if not self._deps[t]]\n\n    def satisfied(self, task_id, done):\n        \"\"\"True when every dependency of `task_id` is in `done`.\"\"\"\n        return all(dep in done for dep in self._deps[task_id])\n\n    def __len__(self):\n        return len(self._order)","retry.py":"\"\"\"Retry policy: how many attempts and how long to wait between them.\"\"\"\n\n\nclass RetryPolicy:\n    def __init__(self, max_attempts=3, base=1.0, factor=2.0, cap=60.0):\n        if max_attempts < 1:\n            raise ValueError(\"max_attempts must be at least 1\")\n        if base < 0 or cap < 0:\n            raise ValueError(\"base and cap must not be negative\")\n        if factor < 1:\n            raise ValueError(\"factor must be at least 1\")\n        self.max_attempts = max_attempts\n        self.base = base\n        self.factor = factor\n        self.cap = cap\n\n    def next_delay(self, failures):\n        \"\"\"Delay before the next attempt after `failures` failures so far.\n\n        None means the attempts are used up.\n        \"\"\"\n        if failures < 1:\n            raise ValueError(\"failures must be at least 1\")\n        if failures >= self.max_attempts:\n            return None\n        return self.base * min(self.cap, self.factor ** (failures - 1))\n\n    def schedule(self):\n        \"\"\"Every delay this policy can produce, in order.\"\"\"\n        out = []\n        for failures in range(1, self.max_attempts):\n            out.append(self.next_delay(failures))\n        return out\n\n    def worst_case_wait(self):\n        \"\"\"Total time spent waiting if every attempt fails.\"\"\"\n        return sum(self.schedule())\n\n    def __repr__(self):\n        return \"RetryPolicy(max_attempts=%d, base=%s, factor=%s, cap=%s)\" % (\n            self.max_attempts,\n            self.base,\n            self.factor,\n            self.cap,\n        )\n\n\nNO_RETRY = RetryPolicy(max_attempts=1)","scheduler.py":"\"\"\"Priority task scheduler with dependencies, retries and a concurrency limit.\"\"\"\n\nfrom graph import TaskGraph\nfrom retry import NO_RETRY\n\nPENDING, RUNNING, DONE, FAILED, BLOCKED, CANCELLED = (\n    \"pending\",\n    \"running\",\n    \"done\",\n    \"failed\",\n    \"blocked\",\n    \"cancelled\",\n)\nTERMINAL = {DONE, FAILED, BLOCKED, CANCELLED}\n\n\nclass Task:\n    def __init__(self, task_id, priority, policy, ready_at, seq):\n        self.task_id = task_id\n        self.priority = priority\n        self.policy = policy\n        self.ready_at = ready_at\n        self.seq = seq\n        self.state = PENDING\n        self.failures = 0\n\n\nclass Scheduler:\n    def __init__(self, max_running=None):\n        self.max_running = max_running\n        self.graph = TaskGraph()\n        self._tasks = {}\n        self._running = set()\n        self.log = []  # (time, task_id, event)\n\n    def submit(self, task_id, now, priority=0, deps=(), policy=None, not_before=0.0):\n        \"\"\"Register a task at time `now`.\"\"\"\n        self.graph.add(task_id, deps)\n        task = Task(task_id, priority, policy or NO_RETRY, max(now, not_before), len(self._tasks))\n        self._tasks[task_id] = task\n        if any(self._tasks[d].state in (FAILED, BLOCKED, CANCELLED) for d in self.graph.dependencies(task_id)):\n            task.state = BLOCKED\n        self._note(now, task_id, task.state)\n\n    def _note(self, now, task_id, event):\n        self.log.append((now, task_id, event))\n\n    def status(self, task_id):\n        return self._tasks[task_id].state\n\n    def failures(self, task_id):\n        return self._tasks[task_id].failures\n\n    def ready_at(self, task_id):\n        return self._tasks[task_id].ready_at\n\n    def _done(self):\n        return {t for t, task in self._tasks.items() if task.state == DONE}\n\n    def _eligible(self, now):\n        done = self._done()\n        return [\n            task\n            for task in self._tasks.values()\n            if task.state == PENDING and task.ready_at <= now and self.graph.satisfied(task.task_id, done)\n        ]\n\n    def pop(self, now):\n        \"\"\"Start the best runnable task and return its id, or None.\"\"\"\n        if self.max_running is not None and len(self._running) >= self.max_running:\n            return None\n        candidates = self._eligible(now)\n        if not candidates:\n            return None\n        best = min(candidates, key=lambda t: (-t.priority, t.seq))\n        best.state = RUNNING\n        self._running.add(best.task_id)\n        self._note(now, best.task_id, RUNNING)\n        return best.task_id\n\n    def finish(self, task_id, ok, now):\n        \"\"\"Report the outcome of a running task.\"\"\"\n        task = self._tasks[task_id]\n        if task.state != RUNNING:\n            raise ValueError(\"%r is not running\" % (task_id,))\n        self._running.discard(task_id)\n        if ok:\n            task.state = DONE\n            self._note(now, task_id, DONE)\n            return\n        task.failures += 1\n        delay = task.policy.next_delay(task.failures)\n        if delay is None:\n            task.state = FAILED\n            self._note(now, task_id, FAILED)\n            self._block_dependents(task_id, now)\n        else:\n            task.state = PENDING\n            task.ready_at = now + delay\n            self._note(now, task_id, \"retry\")\n\n    def _block_dependents(self, task_id, now):\n        for other in sorted(self.graph.descendants(task_id), key=lambda t: self._tasks[t].seq):\n            task = self._tasks[other]\n            if task.state == PENDING:\n                task.state = BLOCKED\n                self._note(now, other, BLOCKED)\n\n    def cancel(self, task_id, now):\n        \"\"\"Cancel a task that is not running or finished; its dependents are blocked.\"\"\"\n        task = self._tasks[task_id]\n        if task.state not in (PENDING, BLOCKED):\n            raise ValueError(\"cannot cancel %r while %s\" % (task_id, task.state))\n        task.state = CANCELLED\n        self._note(now, task_id, CANCELLED)\n        self._block_dependents(task_id, now)\n\n    def next_event(self, now):\n        \"\"\"Earliest time at or after `now` when pop could hand something out, or None.\"\"\"\n        done = self._done()\n        times = [\n            max(task.ready_at, now)\n            for task in self._tasks.values()\n            if task.state == PENDING and self.graph.satisfied(task.task_id, done)\n        ]\n        return min(times) if times else None\n\n    def finished(self):\n        return all(task.state in TERMINAL for task in self._tasks.values())\n\n    def counts(self):\n        out = {}\n        for task in self._tasks.values():\n            out[task.state] = out.get(task.state, 0) + 1\n        return out\n\n    def running(self):\n        return sorted(self._running, key=lambda t: self._tasks[t].seq)"}
parts = re.split(r"(?m)^# file: (\S+\.py)[ \t]*$", SUBMISSION)
reply = dict(zip(parts[1::2], parts[2::2]))
assert set(reply) <= set(files), sorted(set(reply) - set(files))
files.update(reply)
tmp = tempfile.mkdtemp()
for name, body in files.items():
    with open(os.path.join(tmp, name), "w") as fh:
        fh.write(body)
sys.path.insert(0, tmp)
graph = importlib.import_module("graph")
retry = importlib.import_module("retry")
scheduler = importlib.import_module("scheduler")

def mk(**kw):
    return scheduler.Scheduler(**kw)


def pol(attempts=3, base=1.0, factor=2.0, cap=60.0):
    return retry.RetryPolicy(attempts, base, factor, cap)


def test_priority_then_submission_order():
    s = mk()
    s.submit("low", 0, priority=1)
    s.submit("hi1", 0, priority=5)
    s.submit("hi2", 0, priority=5)
    assert [s.pop(0) for _ in range(4)] == ["hi1", "hi2", "low", None]


def test_dependencies_gate_runnability():
    s = mk()
    s.submit("a", 0)
    s.submit("b", 0, priority=9, deps=["a"])
    assert s.pop(0) == "a"
    assert s.pop(0) is None
    s.finish("a", True, 1)
    assert s.pop(1) == "b"


def test_not_before_and_ready_at():
    s = mk()
    s.submit("a", 2, not_before=10)
    assert s.ready_at("a") == 10
    assert s.pop(9.9) is None
    assert s.next_event(3) == 10
    assert s.pop(10) == "a"


def test_backoff_delays_grow_and_cap():
    p = pol(attempts=6, base=2.0, factor=2.0, cap=10.0)
    assert p.schedule() == [2.0, 4.0, 8.0, 10.0, 10.0]
    assert p.next_delay(6) is None
    assert p.worst_case_wait() == 34.0
    q = pol(attempts=4, base=1.0, factor=3.0, cap=100.0)
    assert q.schedule() == [1.0, 3.0, 9.0]


def test_retry_then_permanent_failure():
    s = mk()
    s.submit("a", 0, policy=pol(3, base=1.0, factor=2.0))
    t = 0
    seen = []
    while True:
        t = s.next_event(t)
        assert s.pop(t) == "a"
        s.finish("a", False, t)
        seen.append((t, s.status("a")))
        if s.status("a") == "failed":
            break
    assert seen == [(0, "pending"), (1, "pending"), (3, "failed")]
    assert s.failures("a") == 3
    assert s.finished()


def test_failure_blocks_whole_chain_and_siblings_survive():
    s = mk()
    s.submit("fetch", 0)
    s.submit("parse", 0, deps=["fetch"])
    s.submit("report", 0, deps=["parse"])
    s.submit("audit", 0, deps=["report"])
    s.submit("other", 0)
    assert s.pop(0) == "fetch"
    s.finish("fetch", False, 1)
    assert [s.status(t) for t in ("parse", "report", "audit", "other")] == ["blocked", "blocked", "blocked", "pending"]
    assert not s.finished()
    assert s.pop(1) == "other"
    s.finish("other", True, 2)
    assert s.finished()
    assert s.counts() == {"failed": 1, "blocked": 3, "done": 1}


def test_diamond_blocks_once_and_cancel_propagates():
    s = mk()
    s.submit("a", 0)
    s.submit("b", 0, deps=["a"])
    s.submit("c", 0, deps=["a"])
    s.submit("d", 0, deps=["b", "c"])
    s.cancel("b", 0)
    assert [s.status(t) for t in "abcd"] == ["pending", "cancelled", "pending", "blocked"]
    assert s.pop(0) == "a"
    s.finish("a", True, 1)
    assert s.pop(1) == "c"
    s.finish("c", True, 2)
    assert s.finished()


def test_submit_under_a_dead_dependency_is_blocked():
    s = mk()
    s.submit("a", 0)
    s.pop(0)
    s.finish("a", False, 1)
    s.submit("late", 2, deps=["a"])
    assert s.status("late") == "blocked"


def test_equal_priority_prefers_longest_eligible():
    s = mk()
    s.submit("a", 0, policy=pol(2, base=5.0))
    s.pop(0)
    s.finish("a", False, 1)
    s.submit("b", 2)
    s.submit("c", 3)
    assert [s.pop(6), s.pop(6), s.pop(6)] == ["b", "c", "a"]


def test_priority_still_beats_waiting_time():
    s = mk()
    s.submit("old", 0, priority=0)
    s.submit("new", 100, priority=1)
    assert s.pop(100) == "new"


def test_concurrency_limit_and_slot_release_on_retry():
    s = mk(max_running=1)
    s.submit("a", 0, policy=pol(2, base=1.0))
    s.submit("b", 0)
    assert s.pop(0) == "a"
    assert s.pop(0) is None
    s.finish("a", False, 1)
    assert s.running() == []
    assert s.pop(1) == "b"
    s.finish("b", True, 2)
    assert s.pop(2) == "a"
    s.finish("a", True, 3)
    assert s.finished()


def test_finish_requires_running_and_cancel_rejects_running():
    s = mk()
    s.submit("a", 0)
    try:
        s.finish("a", True, 0)
        raise AssertionError("finish of a pending task accepted")
    except ValueError:
        pass
    s.pop(0)
    try:
        s.cancel("a", 1)
        raise AssertionError("cancel of a running task accepted")
    except ValueError:
        pass

_failed = []
for _name, _fn in list(globals().items()):
    if _name.startswith("test_") and callable(_fn):
        try:
            _fn()
        except BaseException as _e:
            _failed.append("%s: %r" % (_name, _e))
assert not _failed, _failed
