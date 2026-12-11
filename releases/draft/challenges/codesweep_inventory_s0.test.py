import importlib, os, re, sys, tempfile
files = {"lots.py":"\"\"\"Stock lots: what was received, when, and at what unit cost.\"\"\"\n\nimport bisect\n\n\nclass ShortageError(Exception):\n    \"\"\"Raised when a take asks for more than is on hand.\"\"\"\n\n\nclass Lot:\n    __slots__ = (\"lot_id\", \"sku\", \"qty\", \"cost\", \"received\")\n\n    def __init__(self, lot_id, sku, qty, cost, received):\n        self.lot_id = lot_id\n        self.sku = sku\n        self.qty = qty\n        self.cost = cost\n        self.received = received\n\n    def key(self):\n        return (self.received, self.lot_id)\n\n    def __repr__(self):\n        return \"Lot(%d, %s, qty=%s, cost=%s, received=%s)\" % (\n            self.lot_id,\n            self.sku,\n            self.qty,\n            self.cost,\n            self.received,\n        )\n\n\nclass LotBook:\n    \"\"\"Lots per SKU, kept in first-in-first-out order.\"\"\"\n\n    def __init__(self):\n        self._lots = {}  # sku -> [Lot] with qty > 0, sorted by Lot.key()\n        self._by_id = {}  # every lot ever received, depleted or not\n        self._next_id = 1\n\n    def receive(self, sku, qty, cost, now):\n        \"\"\"Add a lot received at `now`; return its id.\"\"\"\n        if qty <= 0:\n            raise ValueError(\"qty must be positive\")\n        lot = Lot(self._next_id, sku, qty, cost, now)\n        self._next_id += 1\n        self._by_id[lot.lot_id] = lot\n        self._insert(lot)\n        return lot.lot_id\n\n    def _insert(self, lot):\n        lots = self._lots.setdefault(lot.sku, [])\n        lots.append(lot)\n\n    def on_hand(self, sku):\n        return sum(lot.qty for lot in self._lots.get(sku, ()))\n\n    def value(self, sku):\n        \"\"\"Total cost of the stock on hand for `sku`.\"\"\"\n        return sum(lot.qty * lot.cost for lot in self._lots.get(sku, ()))\n\n    def take(self, sku, qty):\n        \"\"\"Remove `qty` units oldest first; return [(lot_id, qty, unit_cost)].\n\n        Nothing is removed when the stock cannot cover the request.\n        \"\"\"\n        if qty <= 0:\n            raise ValueError(\"qty must be positive\")\n        if self.on_hand(sku) < qty:\n            raise ShortageError(\"%s: want %s, have %s\" % (sku, qty, self.on_hand(sku)))\n        taken = []\n        need = qty\n        lots = self._lots[sku]\n        while need > 0:\n            lot = lots[0]\n            used = min(lot.qty, need)\n            lot.qty -= used\n            need -= used\n            taken.append((lot.lot_id, used, lot.cost))\n            if lot.qty == 0:\n                lots.pop(0)\n        return taken\n\n    def put_back(self, allocations):\n        \"\"\"Return units to the lots named in `allocations` (as `take` reported them).\"\"\"\n        for lot_id, qty, _cost in allocations:\n            lot = self._by_id[lot_id]\n            if lot.qty == 0:\n                self._insert(lot)\n            lot.qty += qty\n\n    def expire(self, now, shelf_life):\n        \"\"\"Discard lots that are `shelf_life` old or older; return {sku: units discarded}.\"\"\"\n        dropped = {}\n        for sku, lots in self._lots.items():\n            keep = []\n            for lot in lots:\n                if lot.received + shelf_life <= now:\n                    dropped[sku] = dropped.get(sku, 0) + lot.qty\n                    lot.qty = 0\n                else:\n                    keep.append(lot)\n            lots[:] = keep\n        return dropped\n\n    def lots(self, sku):\n        \"\"\"Copies of the live lots for `sku`, oldest first.\"\"\"\n        return [Lot(l.lot_id, l.sku, l.qty, l.cost, l.received) for l in self._lots.get(sku, ())]\n\n    def skus(self):\n        return sorted(s for s, lots in self._lots.items() if lots)","reservations.py":"\"\"\"Short-lived holds that keep stock aside for an order.\"\"\"\n\n\nclass Hold:\n    __slots__ = (\"order_id\", \"sku\", \"qty\", \"expires_at\")\n\n    def __init__(self, order_id, sku, qty, expires_at):\n        self.order_id = order_id\n        self.sku = sku\n        self.qty = qty\n        self.expires_at = expires_at\n\n\nclass Reservations:\n    def __init__(self, ttl=60.0):\n        if ttl <= 0:\n            raise ValueError(\"ttl must be positive\")\n        self.ttl = ttl\n        self._holds = {}  # (order_id, sku) -> Hold\n\n    def _live(self, now):\n        \"\"\"Drop holds that have reached their expiry time.\"\"\"\n        for key in [k for k, h in self._holds.items() if h.expires_at <= now]:\n            del self._holds[key]\n\n    def hold(self, order_id, sku, qty, now):\n        \"\"\"Hold `qty` of `sku` for `order_id` until now + ttl.\"\"\"\n        if qty <= 0:\n            raise ValueError(\"qty must be positive\")\n        self._live(now)\n        key = (order_id, sku)\n        prev = self._holds.get(key)\n        total = qty + (prev.qty if prev else 0)\n        self._holds[key] = Hold(order_id, sku, total, now + self.ttl)\n\n    def held(self, sku, now):\n        \"\"\"Units of `sku` currently held across all orders.\"\"\"\n        self._live(now)\n        return sum(h.qty for h in self._holds.values() if h.sku == sku)\n\n    def holds_for(self, order_id, now):\n        \"\"\"[(sku, qty)] held for the order, in SKU order.\"\"\"\n        self._live(now)\n        return sorted((h.sku, h.qty) for h in self._holds.values() if h.order_id == order_id)\n\n    def release(self, order_id, sku=None):\n        \"\"\"Drop the order's holds (one SKU, or all); return the units released.\"\"\"\n        freed = 0\n        for key in [k for k in self._holds if k[0] == order_id and (sku is None or k[1] == sku)]:\n            freed += self._holds.pop(key).qty\n        return freed\n\n    def expires_at(self, order_id, sku):\n        hold = self._holds.get((order_id, sku))\n        return None if hold is None else hold.expires_at\n\n    def orders(self, now):\n        self._live(now)\n        return sorted({h.order_id for h in self._holds.values()})","warehouse.py":"\"\"\"Warehouse: lots + holds + backorders behind one interface.\"\"\"\n\nfrom lots import LotBook, ShortageError\nfrom reservations import Reservations\n\n\nclass Backorder:\n    def __init__(self, order_id, sku, qty):\n        self.order_id = order_id\n        self.sku = sku\n        self.qty = qty\n\n\nclass Warehouse:\n    def __init__(self, hold_ttl=60.0):\n        self.book = LotBook()\n        self.holds = Reservations(hold_ttl)\n        self.backorders = []  # arrival order\n        self._shipped = {}  # (order_id, sku) -> [[lot_id, qty, unit_cost]], in consumption order\n\n    def available(self, sku, now):\n        \"\"\"On-hand units not spoken for by a live hold.\"\"\"\n        return self.book.on_hand(sku) - self.holds.held(sku, now)\n\n    def receive(self, sku, qty, cost, now):\n        \"\"\"Book a delivery; return the order ids whose backorders it released.\"\"\"\n        self.book.receive(sku, qty, cost, now)\n        return self._fulfil(now)\n\n    def reserve(self, order_id, sku, qty, now):\n        \"\"\"Hold stock for the order, or queue it. Returns \"reserved\" or \"backordered\".\"\"\"\n        queued = any(b.sku == sku for b in self.backorders)\n        if queued or self._shortfall(order_id, sku, qty, now) > 0:\n            self.backorders.append(Backorder(order_id, sku, qty))\n            return \"backordered\"\n        self.holds.hold(order_id, sku, qty, now)\n        return \"reserved\"\n\n    def _shortfall(self, order_id, sku, qty, now):\n        \"\"\"How many units short a hold of `qty` would be (an existing hold of the order is replaced).\"\"\"\n        mine = dict(self.holds.holds_for(order_id, now)).get(sku, 0)\n        return max(0, qty - (self.available(sku, now) + mine))\n\n    def _fulfil(self, now):\n        \"\"\"Serve backorders in arrival order; a SKU's queue stops at its first one that cannot be filled.\"\"\"\n        released = []\n        waiting = []\n        blocked = set()\n        for bo in self.backorders:\n            if bo.sku not in blocked and self._shortfall(bo.order_id, bo.sku, bo.qty, now) == 0:\n                self.holds.hold(bo.order_id, bo.sku, bo.qty, now)\n                released.append(bo.order_id)\n            else:\n                waiting.append(bo)\n        self.backorders = waiting\n        return released\n\n    def cancel(self, order_id, now):\n        \"\"\"Drop the order's holds and backorders; stock freed may release other backorders.\"\"\"\n        self.holds.release(order_id)\n        self.backorders = [b for b in self.backorders if b.order_id != order_id]\n        return self._fulfil(now)\n\n    def ship(self, order_id, now):\n        \"\"\"Consume the order's live holds; return {sku: total cost taken}.\"\"\"\n        lines = self.holds.holds_for(order_id, now)\n        if not lines:\n            raise KeyError(order_id)\n        for sku, qty in lines:\n            if self.book.on_hand(sku) < qty:\n                raise ShortageError(sku)\n        costs = {}\n        for sku, qty in lines:\n            allocs = self.book.take(sku, qty)\n            self._shipped[(order_id, sku)] = [list(a) for a in allocs]\n            costs[sku] = sum(q * c for _, q, c in allocs)\n        self.holds.release(order_id)\n        return costs\n\n    def return_units(self, order_id, sku, qty, now):\n        \"\"\"Take back `qty` shipped units; return the cost refunded. Late returns are fine.\"\"\"\n        shipped = self._shipped.get((order_id, sku))\n        if shipped is None or qty <= 0 or qty > sum(a[1] for a in shipped):\n            raise ValueError(\"cannot return %s of %s from %s\" % (qty, sku, order_id))\n        back = []\n        need = qty\n        for alloc in reversed(shipped):\n            used = min(alloc[1], need)\n            if used:\n                alloc[1] -= used\n                need -= used\n                back.append((alloc[0], used, alloc[2]))\n        self.book.put_back(back)\n        self._fulfil(now)\n        return sum(q * c for _, q, c in back)\n\n    def on_hand(self, sku):\n        return self.book.on_hand(sku)\n\n    def stock_value(self, sku):\n        return self.book.value(sku)\n\n    def queue(self, sku=None):\n        \"\"\"[(order_id, sku, qty)] of waiting backorders.\"\"\"\n        return [(b.order_id, b.sku, b.qty) for b in self.backorders if sku in (None, b.sku)]"}
parts = re.split(r"(?m)^# file: (\S+\.py)[ \t]*$", SUBMISSION)
reply = dict(zip(parts[1::2], parts[2::2]))
assert set(reply) <= set(files), sorted(set(reply) - set(files))
files.update(reply)
tmp = tempfile.mkdtemp()
for name, body in files.items():
    with open(os.path.join(tmp, name), "w") as fh:
        fh.write(body)
sys.path.insert(0, tmp)
lots = importlib.import_module("lots")
reservations = importlib.import_module("reservations")
warehouse = importlib.import_module("warehouse")

def wh(ttl=60.0):
    return warehouse.Warehouse(ttl)


def test_fifo_by_receipt_time_not_entry_order():
    w = wh()
    w.receive("X", 2, 5.0, 10)
    w.receive("X", 2, 3.0, 5)
    w.receive("X", 2, 4.0, 5)
    w.reserve("o1", "X", 5, 11)
    assert w.ship("o1", 11) == {"X": 3.0 * 2 + 4.0 * 2 + 5.0}
    assert [(l.lot_id, l.qty) for l in w.book.lots("X")] == [(1, 1)]


def test_late_dated_delivery_does_not_jump_a_depleted_lot():
    w = wh()
    w.receive("X", 1, 9.0, 20)
    w.reserve("o1", "X", 1, 21)
    w.ship("o1", 21)
    w.receive("X", 1, 2.0, 10)
    w.receive("X", 1, 6.0, 30)
    w.reserve("o2", "X", 1, 31)
    assert w.ship("o2", 31) == {"X": 2.0}


def test_repeat_reservation_replaces_the_hold():
    w = wh()
    w.receive("X", 10, 1.0, 0)
    assert w.reserve("o1", "X", 3, 0) == "reserved"
    assert w.reserve("o1", "X", 3, 5) == "reserved"
    assert w.available("X", 6) == 7
    assert w.reserve("o1", "X", 8, 6) == "reserved"
    assert w.available("X", 6) == 2
    assert w.holds.holds_for("o1", 6) == [("X", 8)]


def test_hold_expiry_frees_stock_exactly_at_ttl():
    w = wh(ttl=10)
    w.receive("X", 4, 1.0, 0)
    w.reserve("o1", "X", 4, 0)
    assert w.available("X", 9.99) == 0
    assert w.available("X", 10) == 4
    try:
        w.ship("o1", 10)
        raise AssertionError("expired hold shipped")
    except KeyError:
        pass


def test_rearming_a_hold_extends_its_life():
    w = wh(ttl=10)
    w.receive("X", 4, 1.0, 0)
    w.reserve("o1", "X", 2, 0)
    w.reserve("o1", "X", 2, 8)
    assert w.available("X", 15) == 2
    assert w.ship("o1", 15) == {"X": 2.0}


def test_backorders_are_served_in_arrival_order():
    w = wh()
    assert w.reserve("o1", "X", 5, 0) == "backordered"
    assert w.reserve("o2", "X", 2, 0) == "backordered"
    assert w.receive("X", 3, 1.0, 1) == []
    assert w.queue("X") == [("o1", "X", 5), ("o2", "X", 2)]
    assert w.receive("X", 4, 1.0, 2) == ["o1", "o2"]
    assert w.available("X", 2) == 0


def test_queues_are_per_sku():
    w = wh()
    w.receive("Y", 5, 1.0, 0)
    assert w.reserve("o1", "X", 5, 0) == "backordered"
    assert w.reserve("o2", "Y", 2, 0) == "reserved"
    assert w.reserve("o3", "X", 1, 0) == "backordered"
    assert w.receive("Y", 1, 1.0, 1) == []
    assert w.queue() == [("o1", "X", 5), ("o3", "X", 1)]


def test_new_orders_queue_behind_a_waiting_backorder():
    w = wh()
    w.receive("X", 2, 1.0, 0)
    assert w.reserve("o1", "X", 5, 0) == "backordered"
    assert w.reserve("o2", "X", 1, 0) == "backordered"
    assert w.receive("X", 4, 1.0, 1) == ["o1", "o2"]


def test_cancel_releases_holds_and_unblocks_the_queue():
    w = wh()
    w.receive("X", 3, 1.0, 0)
    w.reserve("o1", "X", 3, 0)
    assert w.reserve("o2", "X", 2, 1) == "backordered"
    assert w.cancel("o1", 2) == ["o2"]
    assert w.available("X", 2) == 1


def test_return_goes_back_to_most_recently_consumed_lots():
    w = wh()
    w.receive("X", 3, 2.0, 0)
    w.receive("X", 3, 4.0, 1)
    w.reserve("o1", "X", 5, 2)
    assert w.ship("o1", 2) == {"X": 3 * 2.0 + 2 * 4.0}
    assert w.return_units("o1", "X", 3, 3) == 2 * 4.0 + 1 * 2.0
    assert [(l.lot_id, l.qty) for l in w.book.lots("X")] == [(1, 1), (2, 3)]
    assert w.on_hand("X") == 4
    assert w.return_units("o1", "X", 2, 4) == 2 * 2.0
    try:
        w.return_units("o1", "X", 1, 5)
        raise AssertionError("over-return accepted")
    except ValueError:
        pass


def test_return_restores_fifo_position_and_value():
    w = wh()
    w.receive("X", 2, 1.0, 0)
    w.receive("X", 2, 9.0, 5)
    w.reserve("o1", "X", 2, 6)
    w.ship("o1", 6)
    w.return_units("o1", "X", 1, 7)
    w.reserve("o2", "X", 2, 8)
    assert w.ship("o2", 8) == {"X": 1.0 + 9.0}
    assert w.stock_value("X") == 9.0


def test_return_can_release_a_waiting_backorder():
    w = wh()
    w.receive("X", 2, 1.0, 0)
    w.reserve("o1", "X", 2, 0)
    w.ship("o1", 1)
    assert w.reserve("o2", "X", 1, 2) == "backordered"
    assert w.return_units("o1", "X", 1, 3) == 1.0
    assert w.queue() == []
    assert w.holds.holds_for("o2", 3) == [("X", 1)]


def test_expire_discards_old_lots_by_shelf_life():
    w = wh()
    w.receive("X", 2, 1.0, 0)
    w.receive("X", 3, 1.0, 10)
    assert w.book.expire(30, 30) == {"X": 2}
    assert w.on_hand("X") == 3
    assert w.book.expire(30, 30) == {}


def test_shortage_leaves_stock_untouched():
    w = wh()
    w.receive("X", 2, 1.0, 0)
    try:
        w.book.take("X", 3)
        raise AssertionError("short take accepted")
    except Exception as e:
        assert type(e).__name__ == "ShortageError"
    assert w.on_hand("X") == 2

_failed = []
for _name, _fn in list(globals().items()):
    if _name.startswith("test_") and callable(_fn):
        try:
            _fn()
        except BaseException as _e:
            _failed.append("%s: %r" % (_name, _e))
assert not _failed, _failed
