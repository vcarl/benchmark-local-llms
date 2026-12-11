"""In-memory job queue with visibility timeouts, retries and a dead-letter list."""

from backoff import Backoff
from message import Message


class Queue:
    def __init__(self, visibility_timeout=30.0, max_attempts=3, backoff=None):
        if visibility_timeout <= 0:
            raise ValueError("visibility_timeout must be positive")
        if max_attempts < 1:
            raise ValueError("max_attempts must be at least 1")
        self.visibility_timeout = visibility_timeout
        self.max_attempts = max_attempts
        self.backoff = backoff or Backoff()
        self._msgs = {}
        self._dead = []
        self._seq = 0

    # ---- producing -----------------------------------------------------
    def send(self, body, now, delay=0.0, priority=0):
        if delay < 0:
            raise ValueError("delay must not be negative")
        self._seq += 1
        mid = "m%d" % self._seq
        self._msgs[mid] = Message(mid, self._seq, body, priority, now, now + delay)
        return mid

    # ---- consuming -----------------------------------------------------
    def _reap(self, now):
        """Handle deliveries whose visibility timeout has run out."""
        for msg in sorted(self._msgs.values(), key=lambda m: m.seq):
            if msg.in_flight and msg.visible_at <= now:
                if msg.attempts >= self.max_attempts:
                    self._bury(msg, "expired")
                else:
                    msg.release(msg.visible_at)

    def _bury(self, msg, reason):
        del self._msgs[msg.id]
        msg.in_flight = False
        self._dead.append((msg, reason))

    def receive(self, now, max_messages=1):
        self._reap(now)
        ready = [m for m in self._msgs.values() if not m.in_flight and m.visible_at <= now]
        ready.sort(key=lambda m: m.order_key())
        out = []
        for msg in ready[:max_messages]:
            msg.lease(now, self.visibility_timeout)
            out.append(msg.snapshot())
        return out

    def _held(self, receipt, now):
        """The message currently leased under `receipt`, or None."""
        self._reap(now)
        mid = receipt.partition("#")[0]
        msg = self._msgs.get(mid)
        if msg is None or not msg.in_flight or msg.receipt != receipt:
            return None
        return msg

    def ack(self, receipt, now):
        msg = self._held(receipt, now)
        if msg is None:
            return False
        del self._msgs[msg.id]
        return True

    def nack(self, receipt, now, delay=None):
        msg = self._held(receipt, now)
        if msg is None:
            return False
        if msg.attempts >= self.max_attempts:
            self._bury(msg, "rejected")
            return True
        wait = self.backoff(msg.attempts) if delay is None else delay
        msg.release(now + wait)
        return True

    def extend(self, receipt, now, seconds):
        msg = self._held(receipt, now)
        if msg is None:
            return False
        msg.visible_at = now + seconds
        return True

    # ---- inspection ----------------------------------------------------
    def stats(self, now):
        self._reap(now)
        counts = {"ready": 0, "delayed": 0, "in_flight": 0, "dead": len(self._dead)}
        for msg in self._msgs.values():
            if msg.in_flight:
                counts["in_flight"] += 1
            elif msg.visible_at <= now:
                counts["ready"] += 1
            else:
                counts["delayed"] += 1
        return counts

    def peek(self, now):
        """The message `receive(now)` would hand out next, without leasing it."""
        self._reap(now)
        ready = [m for m in self._msgs.values() if m.is_ready(now)]
        if not ready:
            return None
        return min(ready, key=lambda m: m.order_key()).snapshot()

    def set_priority(self, mid, priority):
        """Change the priority of a message that is not currently leased."""
        msg = self._msgs.get(mid)
        if msg is None or msg.in_flight:
            return False
        msg.priority = priority
        return True

    def oldest_age(self, now):
        """Age in seconds of the oldest message still in the queue (0.0 when empty)."""
        ages = [m.age(now) for m in self._msgs.values()]
        return max(ages) if ages else 0.0

    def ids(self):
        return sorted(self._msgs, key=lambda i: self._msgs[i].seq)

    def dead_letters(self):
        return [(m.snapshot(), reason) for m, reason in self._dead]

    def requeue_dead(self, now):
        """Give every dead letter a fresh start; return how many moved."""
        moved = len(self._dead)
        for msg, _ in self._dead:
            msg.attempts = 0
            msg.receipt = None
            msg.release(now)
            self._msgs[msg.id] = msg
        self._dead = []
        return moved

    def purge(self):
        n = len(self._msgs)
        self._msgs.clear()
        return n

    def __len__(self):
        return len(self._msgs)
