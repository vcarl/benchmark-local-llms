"""Invoice assembly: lines, tax and account credit."""

from plans import usage_charge, overage_units
from proration import change_adjustment, div_round


class Line:
    def __init__(self, description, cents):
        self.description = description
        self.cents = cents

    def __repr__(self):
        return "Line(%r, %d)" % (self.description, self.cents)


class Invoice:
    def __init__(self, lines, subtotal, tax, credit_applied, total, credit_left):
        self.lines = lines
        self.subtotal = subtotal
        self.tax = tax
        self.credit_applied = credit_applied
        self.total = total
        self.credit_left = credit_left

    def as_dict(self):
        return {
            "lines": [(l.description, l.cents) for l in self.lines],
            "subtotal": self.subtotal,
            "tax": self.tax,
            "credit_applied": self.credit_applied,
            "total": self.total,
            "credit_left": self.credit_left,
        }


def tax_for(cents, tax_bps, exempt=False):
    """Tax on `cents` at `tax_bps` basis points, half up; zero when exempt or not positive."""
    if exempt or cents <= 0:
        return 0
    return div_round(cents * tax_bps, 10000)


def build_invoice(plan, units, period, change=None, credit_cents=0, tax_bps=0, exempt=False):
    """Bill `plan` for `period` with `units` of usage.

    `change` is an optional (new_plan, day) mid-period switch: the old plan's
    unused days are credited and the new plan is charged for them. Usage is
    billed on the plan the account ends the period on.
    """
    if credit_cents < 0:
        raise ValueError("credit must not be negative")
    lines = [Line("%s subscription" % plan.name, plan.monthly_cents)]
    final = plan
    if change is not None:
        new_plan, day = change
        credit, charge = change_adjustment(plan.monthly_cents, new_plan.monthly_cents, period, day)
        lines.append(Line("credit: unused %s" % plan.name, -credit))
        lines.append(Line("%s from day %d" % (new_plan.name, day), charge))
        final = new_plan
    if overage_units(final, units) > 0:
        lines.append(Line("%s usage (%d units)" % (final.name, units), usage_charge(final, units)))
    subtotal = sum(l.cents for l in lines)
    tax = tax_for(subtotal, tax_bps, exempt)
    gross = max(0, subtotal) + tax
    applied = min(credit_cents, gross)
    return Invoice(lines, subtotal, tax, applied, gross - applied, credit_cents - applied)


def rollup(invoices):
    """Totals across invoices: dict with subtotal, tax, credit_applied and total."""
    keys = ("subtotal", "tax", "credit_applied", "total")
    return {k: sum(getattr(i, k) for i in invoices) for k in keys}


def statement(invoice):
    """Plain-text rendering, one line per invoice line and the summary."""
    rows = ["%-34s %9.2f" % (l.description, l.cents / 100) for l in invoice.lines]
    rows.append("%-34s %9.2f" % ("tax", invoice.tax / 100))
    if invoice.credit_applied:
        rows.append("%-34s %9.2f" % ("account credit", -invoice.credit_applied / 100))
    rows.append("%-34s %9.2f" % ("total", invoice.total / 100))
    return "\n".join(rows)
