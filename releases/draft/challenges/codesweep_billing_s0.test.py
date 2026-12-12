import importlib, os, re, sys, tempfile
files = {"invoice.py":"\"\"\"Invoice assembly: lines, tax and account credit.\"\"\"\n\nfrom plans import usage_charge, overage_units\nfrom proration import change_adjustment, div_round\n\n\nclass Line:\n    def __init__(self, description, cents):\n        self.description = description\n        self.cents = cents\n\n    def __repr__(self):\n        return \"Line(%r, %d)\" % (self.description, self.cents)\n\n\nclass Invoice:\n    def __init__(self, lines, subtotal, tax, credit_applied, total, credit_left):\n        self.lines = lines\n        self.subtotal = subtotal\n        self.tax = tax\n        self.credit_applied = credit_applied\n        self.total = total\n        self.credit_left = credit_left\n\n    def as_dict(self):\n        return {\n            \"lines\": [(l.description, l.cents) for l in self.lines],\n            \"subtotal\": self.subtotal,\n            \"tax\": self.tax,\n            \"credit_applied\": self.credit_applied,\n            \"total\": self.total,\n            \"credit_left\": self.credit_left,\n        }\n\n\ndef tax_for(cents, tax_bps, exempt=False):\n    \"\"\"Tax on `cents` at `tax_bps` basis points, half up; zero when exempt or not positive.\"\"\"\n    if exempt or cents <= 0:\n        return 0\n    return div_round(cents * tax_bps, 10000)\n\n\ndef build_invoice(plan, units, period, change=None, credit_cents=0, tax_bps=0, exempt=False):\n    \"\"\"Bill `plan` for `period` with `units` of usage.\n\n    `change` is an optional (new_plan, day) mid-period switch: the old plan's\n    unused days are credited and the new plan is charged for them. Usage is\n    billed on the plan the account ends the period on.\n    \"\"\"\n    if credit_cents < 0:\n        raise ValueError(\"credit must not be negative\")\n    lines = [Line(\"%s subscription\" % plan.name, plan.monthly_cents)]\n    final = plan\n    if change is not None:\n        new_plan, day = change\n        credit, charge = change_adjustment(plan.monthly_cents, new_plan.monthly_cents, period, day)\n        lines.append(Line(\"credit: unused %s\" % plan.name, -credit))\n        lines.append(Line(\"%s from day %d\" % (new_plan.name, day), charge))\n        final = new_plan\n    if overage_units(final, units) > 0:\n        lines.append(Line(\"%s usage (%d units)\" % (final.name, units), usage_charge(final, units)))\n    subtotal = sum(l.cents for l in lines)\n    applied = min(credit_cents, max(0, subtotal))\n    tax = tax_for(subtotal - applied, tax_bps, exempt)\n    total = max(0, subtotal) - applied + tax\n    return Invoice(lines, subtotal, tax, applied, total, credit_cents - applied)\n\n\ndef rollup(invoices):\n    \"\"\"Totals across invoices: dict with subtotal, tax, credit_applied and total.\"\"\"\n    keys = (\"subtotal\", \"tax\", \"credit_applied\", \"total\")\n    return {k: sum(getattr(i, k) for i in invoices) for k in keys}\n\n\ndef statement(invoice):\n    \"\"\"Plain-text rendering, one line per invoice line and the summary.\"\"\"\n    rows = [\"%-34s %9.2f\" % (l.description, l.cents / 100) for l in invoice.lines]\n    rows.append(\"%-34s %9.2f\" % (\"tax\", invoice.tax / 100))\n    if invoice.credit_applied:\n        rows.append(\"%-34s %9.2f\" % (\"account credit\", -invoice.credit_applied / 100))\n    rows.append(\"%-34s %9.2f\" % (\"total\", invoice.total / 100))\n    return \"\\n\".join(rows)","plans.py":"\"\"\"Plans and graduated usage pricing.\"\"\"\n\n\nclass Plan:\n    \"\"\"A subscription plan.\n\n    `tiers` is a list of (limit, cents_per_unit) in ascending order; the limit\n    counts billable units (units beyond `included`) and the last tier has no\n    limit (None).\n    \"\"\"\n\n    def __init__(self, name, monthly_cents, included=0, tiers=()):\n        if monthly_cents < 0 or included < 0:\n            raise ValueError(\"price and allowance must not be negative\")\n        tiers = list(tiers)\n        previous = 0\n        for index, (limit, cents) in enumerate(tiers):\n            if cents < 0:\n                raise ValueError(\"tier price must not be negative\")\n            last = index == len(tiers) - 1\n            if limit is None:\n                if not last:\n                    raise ValueError(\"only the last tier may be unbounded\")\n            elif limit <= previous:\n                raise ValueError(\"tier limits must increase\")\n            else:\n                previous = limit\n        self.name = name\n        self.monthly_cents = monthly_cents\n        self.included = included\n        self.tiers = tiers\n\n    def __repr__(self):\n        return \"Plan(%r, %d)\" % (self.name, self.monthly_cents)\n\n\ndef overage_units(plan, units):\n    \"\"\"Units beyond the plan's allowance (never negative).\"\"\"\n    if units < 0:\n        raise ValueError(\"units must not be negative\")\n    return max(0, units - plan.included)\n\n\ndef usage_charge(plan, units):\n    \"\"\"Cents charged for `units` of usage under the plan's graduated tiers.\"\"\"\n    billable = overage_units(plan, units)\n    total = 0\n    done = 0\n    for limit, cents in plan.tiers:\n        top = billable if limit is None else min(billable, limit - plan.included)\n        if top > done:\n            total += (top - done) * cents\n            done = top\n    if done < billable:\n        raise ValueError(\"plan has no tier for %d billable units\" % billable)\n    return total\n\n\ndef tier_breakdown(plan, units):\n    \"\"\"[(units_in_tier, cents_per_unit, cents)] for each tier that was used.\"\"\"\n    billable = overage_units(plan, units)\n    rows = []\n    done = 0\n    for limit, cents in plan.tiers:\n        top = billable if limit is None else min(billable, limit)\n        if top > done:\n            rows.append((top - done, cents, (top - done) * cents))\n            done = top\n    return rows\n\n\ndef cheapest(plans, units):\n    \"\"\"The plan with the lowest monthly price plus usage for `units`; ties go to the earlier plan.\"\"\"\n    best = None\n    best_cost = None\n    for plan in plans:\n        cost = plan.monthly_cents + usage_charge(plan, units)\n        if best is None or cost < best_cost:\n            best, best_cost = plan, cost\n    return best\n\n\nSTARTER = Plan(\"starter\", 1500, included=100, tiers=[(400, 12), (None, 9)])\nTEAM = Plan(\"team\", 9000, included=1000, tiers=[(2000, 8), (None, 5)])\nFREE = Plan(\"free\", 0, included=20, tiers=[(None, 20)])\n\nPLANS = {p.name: p for p in (FREE, STARTER, TEAM)}\n\n\ndef get_plan(name):\n    try:\n        return PLANS[name]\n    except KeyError:\n        raise KeyError(\"unknown plan %r\" % name) from None","proration.py":"\"\"\"Whole-day periods and proration, in integer cents.\"\"\"\n\n\ndef div_round(numerator, denominator):\n    \"\"\"numerator / denominator rounded half up (away from zero for negatives).\"\"\"\n    if denominator <= 0:\n        raise ValueError(\"denominator must be positive\")\n    if numerator < 0:\n        return -div_round(-numerator, denominator)\n    return (numerator * 2 + denominator) // (denominator * 2)\n\n\nclass Period:\n    \"\"\"Days `start` up to but not including `end`.\"\"\"\n\n    def __init__(self, start, end):\n        if end <= start:\n            raise ValueError(\"period must contain at least one day\")\n        self.start = start\n        self.end = end\n\n    @property\n    def days(self):\n        return self.end - self.start\n\n    def contains(self, day):\n        return self.start <= day < self.end\n\n    def remaining(self, day):\n        \"\"\"Days from `day` to the end of the period, clamped to the period.\"\"\"\n        if day <= self.start:\n            return self.days\n        if day >= self.end:\n            return 0\n        return self.end - day\n\n    def next(self):\n        return Period(self.end, self.end + self.days)\n\n    def __repr__(self):\n        return \"Period(%d, %d)\" % (self.start, self.end)\n\n\ndef prorate(cents, used, total):\n    \"\"\"`cents` for `used` days out of `total`, rounded half up.\"\"\"\n    if total <= 0:\n        raise ValueError(\"total days must be positive\")\n    if used < 0 or used > total:\n        raise ValueError(\"used days out of range\")\n    return round(cents * used / total)\n\n\ndef change_adjustment(old_cents, new_cents, period, change_day):\n    \"\"\"(credit, charge) for switching plans on `change_day`.\n\n    The credit is for the unused remainder of the old plan, the charge is the\n    new plan for the same remainder. Both are non-negative cents.\n    \"\"\"\n    left = period.remaining(change_day)\n    credit = prorate(old_cents, left, period.days)\n    charge = prorate(new_cents, left, period.days)\n    return credit, charge\n\n\ndef cancel_refund(cents, period, cancel_day):\n    \"\"\"Cents refunded for cancelling on `cancel_day` (that day is not used).\"\"\"\n    return prorate(cents, period.remaining(cancel_day), period.days)\n\n\ndef daily_rate(cents, period):\n    \"\"\"Cents per day, as a float, for display only.\"\"\"\n    return cents / period.days\n\n\ndef split(period, day):\n    \"\"\"Split a period at `day` into (before, after); a day outside the period raises.\"\"\"\n    if not (period.start < day < period.end):\n        raise ValueError(\"split day must be strictly inside the period\")\n    return Period(period.start, day), Period(day, period.end)"}
parts = re.split(r"(?m)^# file: (\S+\.py)[ \t]*$", SUBMISSION)
reply = dict(zip(parts[1::2], parts[2::2]))
assert set(reply) <= set(files), sorted(set(reply) - set(files))
files.update(reply)
tmp = tempfile.mkdtemp()
for name, body in files.items():
    with open(os.path.join(tmp, name), "w") as fh:
        fh.write(body)
sys.path.insert(0, tmp)
invoice = importlib.import_module("invoice")
plans = importlib.import_module("plans")
proration = importlib.import_module("proration")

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

_failed = []
for _name, _fn in list(globals().items()):
    if _name.startswith("test_") and callable(_fn):
        try:
            _fn()
        except BaseException as _e:
            _failed.append("%s: %r" % (_name, _e))
assert not _failed, _failed
