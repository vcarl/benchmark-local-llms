"""Plans and graduated usage pricing."""


class Plan:
    """A subscription plan.

    `tiers` is a list of (limit, cents_per_unit) in ascending order; the limit
    counts billable units (units beyond `included`) and the last tier has no
    limit (None).
    """

    def __init__(self, name, monthly_cents, included=0, tiers=()):
        if monthly_cents < 0 or included < 0:
            raise ValueError("price and allowance must not be negative")
        tiers = list(tiers)
        previous = 0
        for index, (limit, cents) in enumerate(tiers):
            if cents < 0:
                raise ValueError("tier price must not be negative")
            last = index == len(tiers) - 1
            if limit is None:
                if not last:
                    raise ValueError("only the last tier may be unbounded")
            elif limit <= previous:
                raise ValueError("tier limits must increase")
            else:
                previous = limit
        self.name = name
        self.monthly_cents = monthly_cents
        self.included = included
        self.tiers = tiers

    def __repr__(self):
        return "Plan(%r, %d)" % (self.name, self.monthly_cents)


def overage_units(plan, units):
    """Units beyond the plan's allowance (never negative)."""
    if units < 0:
        raise ValueError("units must not be negative")
    return max(0, units - plan.included)


def usage_charge(plan, units):
    """Cents charged for `units` of usage under the plan's graduated tiers."""
    billable = overage_units(plan, units)
    total = 0
    done = 0
    for limit, cents in plan.tiers:
        top = billable if limit is None else min(billable, limit)
        if top > done:
            total += (top - done) * cents
            done = top
    if done < billable:
        raise ValueError("plan has no tier for %d billable units" % billable)
    return total


def tier_breakdown(plan, units):
    """[(units_in_tier, cents_per_unit, cents)] for each tier that was used."""
    billable = overage_units(plan, units)
    rows = []
    done = 0
    for limit, cents in plan.tiers:
        top = billable if limit is None else min(billable, limit)
        if top > done:
            rows.append((top - done, cents, (top - done) * cents))
            done = top
    return rows


def cheapest(plans, units):
    """The plan with the lowest monthly price plus usage for `units`; ties go to the earlier plan."""
    best = None
    best_cost = None
    for plan in plans:
        cost = plan.monthly_cents + usage_charge(plan, units)
        if best is None or cost < best_cost:
            best, best_cost = plan, cost
    return best


STARTER = Plan("starter", 1500, included=100, tiers=[(400, 12), (None, 9)])
TEAM = Plan("team", 9000, included=1000, tiers=[(2000, 8), (None, 5)])
FREE = Plan("free", 0, included=20, tiers=[(None, 20)])

PLANS = {p.name: p for p in (FREE, STARTER, TEAM)}


def get_plan(name):
    try:
        return PLANS[name]
    except KeyError:
        raise KeyError("unknown plan %r" % name) from None
