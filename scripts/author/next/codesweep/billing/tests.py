def plan(name="p", cents=10000, included=0, tiers=()):
    return plans.Plan(name, cents, included, tiers)


def test_usage_within_allowance_is_free():
    assert plans.usage_charge(plans.get_plan("starter"), 100) == 0
    assert plans.usage_charge(plans.get_plan("starter"), 0) == 0


def test_graduated_tiers_count_billable_units():
    s = plans.get_plan("starter")
    assert plans.usage_charge(s, 150) == 50 * 12
    assert plans.usage_charge(s, 500) == 400 * 12
    assert plans.usage_charge(s, 600) == 400 * 12 + 100 * 9
    assert plans.tier_breakdown(s, 600) == [(400, 12, 4800), (100, 9, 900)]


def test_team_plan_three_tier_sizes():
    t = plans.get_plan("team")
    assert plans.usage_charge(t, 1000 + 2000) == 2000 * 8
    assert plans.usage_charge(t, 1000 + 2500) == 2000 * 8 + 500 * 5


def test_bounded_tiers_run_out():
    p = plan(included=10, tiers=[(5, 3)])
    assert plans.usage_charge(p, 15) == 15
    try:
        plans.usage_charge(p, 16)
        raise AssertionError("expected ValueError")
    except ValueError:
        pass


def test_cheapest_plan_and_tie_goes_to_first():
    f, s = plans.get_plan("free"), plans.get_plan("starter")
    assert plans.cheapest([f, s], 10) is f
    assert plans.cheapest([f, s], 300) is s
    a, b = plan("a", 100), plan("b", 100)
    assert plans.cheapest([a, b], 0) is a


def test_prorate_rounds_half_up():
    assert proration.prorate(250, 1, 4) == 63
    assert proration.prorate(10, 1, 4) == 3
    assert proration.prorate(1, 1, 2) == 1
    assert proration.prorate(5, 1, 2) == 3
    assert proration.prorate(1000, 10, 30) == 333
    assert proration.prorate(1000, 20, 30) == 667


def test_period_remaining_is_clamped():
    p = proration.Period(10, 40)
    assert (p.days, p.remaining(5), p.remaining(10), p.remaining(25), p.remaining(40), p.remaining(99)) == (30, 30, 30, 15, 0, 0)
    assert p.contains(10) and not p.contains(40)
    assert (p.next().start, p.next().end) == (40, 70)


def test_change_adjustment_credit_and_charge():
    p = proration.Period(0, 30)
    assert proration.change_adjustment(3000, 9000, p, 10) == (2000, 6000)
    assert proration.change_adjustment(3000, 9000, p, 0) == (3000, 9000)
    assert proration.change_adjustment(3000, 9000, p, 30) == (0, 0)
    assert proration.cancel_refund(3001, p, 15) == 1501


def test_invoice_lines_for_plan_change():
    old, new = plans.get_plan("starter"), plans.get_plan("team")
    inv = invoice.build_invoice(old, 0, proration.Period(0, 30), change=(new, 15))
    assert [(l.description, l.cents) for l in inv.lines] == [
        ("starter subscription", 1500),
        ("credit: unused starter", -750),
        ("team from day 15", 4500),
    ]
    assert inv.subtotal == 5250 and inv.total == 5250


def test_usage_is_billed_on_final_plan():
    old, new = plans.get_plan("starter"), plans.get_plan("team")
    inv = invoice.build_invoice(old, 1100, proration.Period(0, 30), change=(new, 15))
    assert inv.lines[-1].cents == 100 * 8
    inv2 = invoice.build_invoice(old, 1100, proration.Period(0, 30))
    assert inv2.lines[-1].cents == 400 * 12 + 600 * 9


def test_tax_rounds_half_up_and_exempt_is_zero():
    assert invoice.tax_for(1050, 1000) == 105
    assert invoice.tax_for(1005, 1000) == 101
    assert invoice.tax_for(995, 1000) == 100
    assert invoice.tax_for(1005, 1000, exempt=True) == 0
    inv = invoice.build_invoice(plan(cents=1005), 0, proration.Period(0, 30), tax_bps=1000)
    assert (inv.tax, inv.total) == (101, 1106)


def test_credit_applies_after_tax_and_carries_over():
    inv = invoice.build_invoice(plan(), 0, proration.Period(0, 30), credit_cents=2000, tax_bps=1000)
    assert (inv.subtotal, inv.tax, inv.credit_applied, inv.total, inv.credit_left) == (10000, 1000, 2000, 9000, 0)
    big = invoice.build_invoice(plan(), 0, proration.Period(0, 30), credit_cents=20000, tax_bps=1000)
    assert (big.tax, big.credit_applied, big.total, big.credit_left) == (1000, 11000, 0, 9000)


def test_negative_subtotal_is_floored_and_rolls_up():
    free = plans.get_plan("free")
    p = proration.Period(0, 30)
    pricey = plan("pricey", 3000)
    inv = invoice.build_invoice(pricey, 0, p, change=(free, 0))
    assert inv.subtotal == 0 and inv.total == 0
    a = invoice.build_invoice(plan(), 0, p, tax_bps=1000)
    b = invoice.build_invoice(plan(cents=500), 0, p, tax_bps=1000, credit_cents=100)
    assert invoice.rollup([a, b]) == {"subtotal": 10500, "tax": 1050, "credit_applied": 100, "total": 11450}
    assert invoice.statement(b).splitlines()[-1].endswith("4.50")
