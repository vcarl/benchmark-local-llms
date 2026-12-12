"""Stock lots: what was received, when, and at what unit cost."""

import bisect


class ShortageError(Exception):
    """Raised when a take asks for more than is on hand."""


class Lot:
    __slots__ = ("lot_id", "sku", "qty", "cost", "received")

    def __init__(self, lot_id, sku, qty, cost, received):
        self.lot_id = lot_id
        self.sku = sku
        self.qty = qty
        self.cost = cost
        self.received = received

    def key(self):
        return (self.received, self.lot_id)

    def __repr__(self):
        return "Lot(%d, %s, qty=%s, cost=%s, received=%s)" % (
            self.lot_id,
            self.sku,
            self.qty,
            self.cost,
            self.received,
        )


class LotBook:
    """Lots per SKU, kept in first-in-first-out order."""

    def __init__(self):
        self._lots = {}  # sku -> [Lot] with qty > 0, sorted by Lot.key()
        self._by_id = {}  # every lot ever received, depleted or not
        self._next_id = 1

    def receive(self, sku, qty, cost, now):
        """Add a lot received at `now`; return its id."""
        if qty <= 0:
            raise ValueError("qty must be positive")
        lot = Lot(self._next_id, sku, qty, cost, now)
        self._next_id += 1
        self._by_id[lot.lot_id] = lot
        self._insert(lot)
        return lot.lot_id

    def _insert(self, lot):
        lots = self._lots.setdefault(lot.sku, [])
        keys = [other.key() for other in lots]
        lots.insert(bisect.bisect_right(keys, lot.key()), lot)

    def on_hand(self, sku):
        return sum(lot.qty for lot in self._lots.get(sku, ()))

    def value(self, sku):
        """Total cost of the stock on hand for `sku`."""
        return sum(lot.qty * lot.cost for lot in self._lots.get(sku, ()))

    def take(self, sku, qty):
        """Remove `qty` units oldest first; return [(lot_id, qty, unit_cost)].

        Nothing is removed when the stock cannot cover the request.
        """
        if qty <= 0:
            raise ValueError("qty must be positive")
        if self.on_hand(sku) < qty:
            raise ShortageError("%s: want %s, have %s" % (sku, qty, self.on_hand(sku)))
        taken = []
        need = qty
        lots = self._lots[sku]
        while need > 0:
            lot = lots[0]
            used = min(lot.qty, need)
            lot.qty -= used
            need -= used
            taken.append((lot.lot_id, used, lot.cost))
            if lot.qty == 0:
                lots.pop(0)
        return taken

    def put_back(self, allocations):
        """Return units to the lots named in `allocations` (as `take` reported them)."""
        for lot_id, qty, _cost in allocations:
            lot = self._by_id[lot_id]
            if lot.qty == 0:
                self._insert(lot)
            lot.qty += qty

    def expire(self, now, shelf_life):
        """Discard lots that are `shelf_life` old or older; return {sku: units discarded}."""
        dropped = {}
        for sku, lots in self._lots.items():
            keep = []
            for lot in lots:
                if lot.received + shelf_life <= now:
                    dropped[sku] = dropped.get(sku, 0) + lot.qty
                    lot.qty = 0
                else:
                    keep.append(lot)
            lots[:] = keep
        return dropped

    def lots(self, sku):
        """Copies of the live lots for `sku`, oldest first."""
        return [Lot(l.lot_id, l.sku, l.qty, l.cost, l.received) for l in self._lots.get(sku, ())]

    def skus(self):
        return sorted(s for s, lots in self._lots.items() if lots)
