"""Priority task scheduler with dependencies, retries and a concurrency limit."""

from graph import TaskGraph
from retry import NO_RETRY

PENDING, RUNNING, DONE, FAILED, BLOCKED, CANCELLED = (
    "pending",
    "running",
    "done",
    "failed",
    "blocked",
    "cancelled",
)
TERMINAL = {DONE, FAILED, BLOCKED, CANCELLED}


class Task:
    def __init__(self, task_id, priority, policy, ready_at, seq):
        self.task_id = task_id
        self.priority = priority
        self.policy = policy
        self.ready_at = ready_at
        self.seq = seq
        self.state = PENDING
        self.failures = 0


class Scheduler:
    def __init__(self, max_running=None):
        self.max_running = max_running
        self.graph = TaskGraph()
        self._tasks = {}
        self._running = set()
        self.log = []  # (time, task_id, event)

    def submit(self, task_id, now, priority=0, deps=(), policy=None, not_before=0.0):
        """Register a task at time `now`."""
        self.graph.add(task_id, deps)
        task = Task(task_id, priority, policy or NO_RETRY, max(now, not_before), len(self._tasks))
        self._tasks[task_id] = task
        if any(self._tasks[d].state in (FAILED, BLOCKED, CANCELLED) for d in self.graph.dependencies(task_id)):
            task.state = BLOCKED
        self._note(now, task_id, task.state)

    def _note(self, now, task_id, event):
        self.log.append((now, task_id, event))

    def status(self, task_id):
        return self._tasks[task_id].state

    def failures(self, task_id):
        return self._tasks[task_id].failures

    def ready_at(self, task_id):
        return self._tasks[task_id].ready_at

    def _done(self):
        return {t for t, task in self._tasks.items() if task.state == DONE}

    def _eligible(self, now):
        done = self._done()
        return [
            task
            for task in self._tasks.values()
            if task.state == PENDING and task.ready_at <= now and self.graph.satisfied(task.task_id, done)
        ]

    def pop(self, now):
        """Start the best runnable task and return its id, or None."""
        if self.max_running is not None and len(self._running) >= self.max_running:
            return None
        candidates = self._eligible(now)
        if not candidates:
            return None
        best = min(candidates, key=lambda t: (-t.priority, t.ready_at, t.seq))
        best.state = RUNNING
        self._running.add(best.task_id)
        self._note(now, best.task_id, RUNNING)
        return best.task_id

    def finish(self, task_id, ok, now):
        """Report the outcome of a running task."""
        task = self._tasks[task_id]
        if task.state != RUNNING:
            raise ValueError("%r is not running" % (task_id,))
        self._running.discard(task_id)
        if ok:
            task.state = DONE
            self._note(now, task_id, DONE)
            return
        task.failures += 1
        delay = task.policy.next_delay(task.failures)
        if delay is None:
            task.state = FAILED
            self._note(now, task_id, FAILED)
            self._block_dependents(task_id, now)
        else:
            task.state = PENDING
            task.ready_at = now + delay
            self._note(now, task_id, "retry")

    def _block_dependents(self, task_id, now):
        for other in sorted(self.graph.descendants(task_id), key=lambda t: self._tasks[t].seq):
            task = self._tasks[other]
            if task.state == PENDING:
                task.state = BLOCKED
                self._note(now, other, BLOCKED)

    def cancel(self, task_id, now):
        """Cancel a task that is not running or finished; its dependents are blocked."""
        task = self._tasks[task_id]
        if task.state not in (PENDING, BLOCKED):
            raise ValueError("cannot cancel %r while %s" % (task_id, task.state))
        task.state = CANCELLED
        self._note(now, task_id, CANCELLED)
        self._block_dependents(task_id, now)

    def next_event(self, now):
        """Earliest time at or after `now` when pop could hand something out, or None."""
        done = self._done()
        times = [
            max(task.ready_at, now)
            for task in self._tasks.values()
            if task.state == PENDING and self.graph.satisfied(task.task_id, done)
        ]
        return min(times) if times else None

    def finished(self):
        return all(task.state in TERMINAL for task in self._tasks.values())

    def counts(self):
        out = {}
        for task in self._tasks.values():
            out[task.state] = out.get(task.state, 0) + 1
        return out

    def running(self):
        return sorted(self._running, key=lambda t: self._tasks[t].seq)
