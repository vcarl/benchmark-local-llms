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
