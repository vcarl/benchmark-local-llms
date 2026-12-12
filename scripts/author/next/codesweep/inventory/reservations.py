"""Short-lived holds that keep stock aside for an order."""


class Hold:
    __slots__ = ("order_id", "sku", "qty", "expires_at")

    def __init__(self, order_id, sku, qty, expires_at):
        self.order_id = order_id
        self.sku = sku
        self.qty = qty
        self.expires_at = expires_at


class Reservations:
    def __init__(self, ttl=60.0):
        if ttl <= 0:
            raise ValueError("ttl must be positive")
        self.ttl = ttl
        self._holds = {}  # (order_id, sku) -> Hold

    def _live(self, now):
        """Drop holds that have reached their expiry time."""
        for key in [k for k, h in self._holds.items() if h.expires_at <= now]:
            del self._holds[key]

    def hold(self, order_id, sku, qty, now):
        """Hold `qty` of `sku` for `order_id` until now + ttl."""
        if qty <= 0:
            raise ValueError("qty must be positive")
        self._live(now)
        key = (order_id, sku)
        self._holds[key] = Hold(order_id, sku, qty, now + self.ttl)

    def held(self, sku, now):
        """Units of `sku` currently held across all orders."""
        self._live(now)
        return sum(h.qty for h in self._holds.values() if h.sku == sku)

    def holds_for(self, order_id, now):
        """[(sku, qty)] held for the order, in SKU order."""
        self._live(now)
        return sorted((h.sku, h.qty) for h in self._holds.values() if h.order_id == order_id)

    def release(self, order_id, sku=None):
        """Drop the order's holds (one SKU, or all); return the units released."""
        freed = 0
        for key in [k for k in self._holds if k[0] == order_id and (sku is None or k[1] == sku)]:
            freed += self._holds.pop(key).qty
        return freed

    def expires_at(self, order_id, sku):
        hold = self._holds.get((order_id, sku))
        return None if hold is None else hold.expires_at

    def orders(self, now):
        self._live(now)
        return sorted({h.order_id for h in self._holds.values()})
