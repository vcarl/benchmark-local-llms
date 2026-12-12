"""Dependency graph between tasks."""


class TaskGraph:
    """Tasks may only depend on tasks added before them, so the graph has no cycles."""

    def __init__(self):
        self._deps = {}  # task_id -> tuple of dependency ids
        self._dependents = {}  # task_id -> set of ids that depend on it
        self._order = []

    def add(self, task_id, deps=()):
        if task_id in self._deps:
            raise ValueError("duplicate task %r" % (task_id,))
        deps = tuple(dict.fromkeys(deps))
        for dep in deps:
            if dep not in self._deps:
                raise KeyError(dep)
        self._deps[task_id] = deps
        self._dependents[task_id] = set()
        self._order.append(task_id)
        for dep in deps:
            self._dependents[dep].add(task_id)

    def __contains__(self, task_id):
        return task_id in self._deps

    def dependencies(self, task_id):
        return self._deps[task_id]

    def dependents(self, task_id):
        """Direct dependents, sorted."""
        return sorted(self._dependents[task_id], key=self._order.index)

    def descendants(self, task_id):
        """Every task that depends on `task_id`, directly or through others."""
        seen = set()
        stack = list(self._dependents[task_id])
        while stack:
            current = stack.pop()
            if current in seen:
                continue
            seen.add(current)
            stack.extend(self._dependents[current])
        return seen

    def ancestors(self, task_id):
        """Every task `task_id` needs, directly or through others."""
        seen = set()
        stack = list(self._deps[task_id])
        while stack:
            current = stack.pop()
            if current not in seen:
                seen.add(current)
                stack.extend(self._deps[current])
        return seen

    def depth(self, task_id):
        """Length of the longest dependency chain below `task_id` (0 for a root)."""
        deps = self._deps[task_id]
        return 0 if not deps else 1 + max(self.depth(d) for d in deps)

    def order(self):
        """Task ids with every task after its dependencies, otherwise in insertion order."""
        return list(self._order)

    def roots(self):
        return [t for t in self._order if not self._deps[t]]

    def satisfied(self, task_id, done):
        """True when every dependency of `task_id` is in `done`."""
        return all(dep in done for dep in self._deps[task_id])

    def __len__(self):
        return len(self._order)
