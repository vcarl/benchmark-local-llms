"""Line-level helpers: comments, continuations, quoting."""

COMMENT_CHARS = "#;"


def strip_comment(line):
    """Cut a trailing comment off `line` (see the design note for what starts one)."""
    quote = None
    escaped = False
    for i, ch in enumerate(line):
        if escaped:
            escaped = False
            continue
        if quote:
            if ch == "\\" and quote == '"':
                escaped = True
            elif ch == quote:
                quote = None
            continue
        if ch in "\"'":
            quote = ch
        elif ch in COMMENT_CHARS and (i == 0 or line[i - 1].isspace()):
            return line[:i].rstrip()
    return line.rstrip()


def _continues(line):
    """True when `line` ends in an odd number of backslashes."""
    n = len(line) - len(line.rstrip("\\"))
    return n % 2 == 1


def logical_lines(text):
    """Return [(lineno, text)] with comments removed and continuations joined.

    `lineno` is the 1-based number of the first physical line of the logical line.
    """
    out = []
    buf = None
    start = 0
    for no, raw in enumerate(text.splitlines(), 1):
        line = strip_comment(raw)
        if buf is not None and not line.strip():
            continue
        if buf is None:
            if not line.strip():
                continue
            start = no
            buf = ""
        else:
            line = line.lstrip()
        if _continues(line):
            buf += line[:-1].rstrip() + " "
            continue
        out.append((start, (buf + line).strip()))
        buf = None
    if buf is not None:
        out.append((start, buf.strip()))
    return out


def unquote(value):
    """Remove one pair of surrounding quotes; double quotes also process \\n, \\t and \\\\ escapes."""
    value = value.strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
        inner = value[1:-1]
        if value[0] == "'":
            return inner
        out = []
        i = 0
        while i < len(inner):
            ch = inner[i]
            if ch == "\\" and i + 1 < len(inner):
                nxt = inner[i + 1]
                out.append({"n": "\n", "t": "\t"}.get(nxt, nxt))
                i += 2
            else:
                out.append(ch)
                i += 1
        return "".join(out)
    return value


def split_quoted(text, sep=","):
    """Split `text` on `sep` outside quotes; return the unquoted items."""
    items = []
    cur = []  # (char, was_quoted)
    quote = None
    escaped = False
    for ch in text:
        if escaped:
            cur.append((ch, True))
            escaped = False
        elif quote:
            if ch == "\\" and quote == '"':
                escaped = True
            elif ch == quote:
                quote = None
            else:
                cur.append((ch, True))
        elif ch in "\"'":
            quote = ch
            cur.append(("", True))  # marks the item as quoted even if empty
        elif ch == sep:
            items.append(cur)
            cur = []
        else:
            cur.append((ch, False))
    items.append(cur)
    result = []
    for item in items:
        lo, hi = 0, len(item)
        while lo < hi and item[lo][0].isspace() and not item[lo][1]:
            lo += 1
        while hi > lo and item[hi - 1][0].isspace() and not item[hi - 1][1]:
            hi -= 1
        result.append(("".join(c for c, _ in item[lo:hi]), any(q for _, q in item[lo:hi])))
    if result and result[-1] == ("", False):
        result.pop()
    return [s for s, _ in result]
