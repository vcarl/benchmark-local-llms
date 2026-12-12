"""Message record stored by the queue."""

import copy


class Message:
    def __init__(self, id, seq, body, priority, sent_at, visible_at):
        self.id = id
        self.seq = seq
        self.body = copy.deepcopy(body)
        self.priority = priority
        self.sent_at = sent_at
        self.visible_at = visible_at
        self.attempts = 0
        self.receipt = None
        self.in_flight = False

    def snapshot(self):
        """A detached copy that is safe to hand to callers."""
        clone = Message(self.id, self.seq, None, self.priority, self.sent_at, self.visible_at)
        clone.body = copy.deepcopy(self.body)
        clone.attempts = self.attempts
        clone.receipt = self.receipt
        clone.in_flight = self.in_flight
        return clone

    def order_key(self):
        """Delivery order: priority first, then readiness time, then send order."""
        return (-self.priority, self.visible_at, self.seq)

    def lease(self, now, timeout):
        """Start a new delivery and return its receipt."""
        self.attempts += 1
        self.in_flight = True
        self.visible_at = now + timeout
        self.receipt = "%s#%d" % (self.id, self.attempts)
        return self.receipt

    def release(self, visible_at):
        """End the current delivery; the message is ready again from `visible_at`."""
        self.in_flight = False
        self.visible_at = visible_at

    def age(self, now):
        """Seconds since the message was sent."""
        return max(0.0, now - self.sent_at)

    def is_ready(self, now):
        return not self.in_flight and self.visible_at <= now

    def to_dict(self):
        return {
            "id": self.id,
            "body": copy.deepcopy(self.body),
            "priority": self.priority,
            "attempts": self.attempts,
            "visible_at": self.visible_at,
        }

    def __repr__(self):
        return "Message(%s, attempts=%d, in_flight=%s)" % (self.id, self.attempts, self.in_flight)
