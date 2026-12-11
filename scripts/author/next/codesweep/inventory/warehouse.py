"""Warehouse: lots + holds + backorders behind one interface."""

from lots import LotBook, ShortageError
from reservations import Reservations


class Backorder:
    def __init__(self, order_id, sku, qty):
        self.order_id = order_id
        self.sku = sku
        self.qty = qty


class Warehouse:
    def __init__(self, hold_ttl=60.0):
        self.book = LotBook()
        self.holds = Reservations(hold_ttl)
        self.backorders = []  # arrival order
        self._shipped = {}  # (order_id, sku) -> [[lot_id, qty, unit_cost]], in consumption order

    def available(self, sku, now):
        """On-hand units not spoken for by a live hold."""
        return self.book.on_hand(sku) - self.holds.held(sku, now)

    def receive(self, sku, qty, cost, now):
        """Book a delivery; return the order ids whose backorders it released."""
        self.book.receive(sku, qty, cost, now)
        return self._fulfil(now)

    def reserve(self, order_id, sku, qty, now):
        """Hold stock for the order, or queue it. Returns "reserved" or "backordered"."""
        queued = any(b.sku == sku for b in self.backorders)
        if queued or self._shortfall(order_id, sku, qty, now) > 0:
            self.backorders.append(Backorder(order_id, sku, qty))
            return "backordered"
        self.holds.hold(order_id, sku, qty, now)
        return "reserved"

    def _shortfall(self, order_id, sku, qty, now):
        """How many units short a hold of `qty` would be (an existing hold of the order is replaced)."""
        mine = dict(self.holds.holds_for(order_id, now)).get(sku, 0)
        return max(0, qty - (self.available(sku, now) + mine))

    def _fulfil(self, now):
        """Serve backorders in arrival order; a SKU's queue stops at its first one that cannot be filled."""
        released = []
        waiting = []
        blocked = set()
        for bo in self.backorders:
            if bo.sku not in blocked and self._shortfall(bo.order_id, bo.sku, bo.qty, now) == 0:
                self.holds.hold(bo.order_id, bo.sku, bo.qty, now)
                released.append(bo.order_id)
            else:
                blocked.add(bo.sku)
                waiting.append(bo)
        self.backorders = waiting
        return released

    def cancel(self, order_id, now):
        """Drop the order's holds and backorders; stock freed may release other backorders."""
        self.holds.release(order_id)
        self.backorders = [b for b in self.backorders if b.order_id != order_id]
        return self._fulfil(now)

    def ship(self, order_id, now):
        """Consume the order's live holds; return {sku: total cost taken}."""
        lines = self.holds.holds_for(order_id, now)
        if not lines:
            raise KeyError(order_id)
        for sku, qty in lines:
            if self.book.on_hand(sku) < qty:
                raise ShortageError(sku)
        costs = {}
        for sku, qty in lines:
            allocs = self.book.take(sku, qty)
            self._shipped[(order_id, sku)] = [list(a) for a in allocs]
            costs[sku] = sum(q * c for _, q, c in allocs)
        self.holds.release(order_id)
        return costs

    def return_units(self, order_id, sku, qty, now):
        """Take back `qty` shipped units; return the cost refunded. Late returns are fine."""
        shipped = self._shipped.get((order_id, sku))
        if shipped is None or qty <= 0 or qty > sum(a[1] for a in shipped):
            raise ValueError("cannot return %s of %s from %s" % (qty, sku, order_id))
        back = []
        need = qty
        for alloc in reversed(shipped):
            used = min(alloc[1], need)
            if used:
                alloc[1] -= used
                need -= used
                back.append((alloc[0], used, alloc[2]))
        self.book.put_back(back)
        self._fulfil(now)
        return sum(q * c for _, q, c in back)

    def on_hand(self, sku):
        return self.book.on_hand(sku)

    def stock_value(self, sku):
        return self.book.value(sku)

    def queue(self, sku=None):
        """[(order_id, sku, qty)] of waiting backorders."""
        return [(b.order_id, b.sku, b.qty) for b in self.backorders if sku in (None, b.sku)]
