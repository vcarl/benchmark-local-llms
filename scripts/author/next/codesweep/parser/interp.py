"""`${name}` interpolation with cycle detection."""


class ConfigError(Exception):
    def __init__(self, message, lineno=None):
        super().__init__(message if lineno is None else "line %d: %s" % (lineno, message))
        self.lineno = lineno


def expand(value, lookup, section, stack=None):
    """Expand `${ref}` and `$$` in `value`.

    `lookup(ref, section)` returns `(section, key, raw)` for a reference seen while
    reading `section`, or raises KeyError. `stack` holds the "section.key" names
    currently being expanded.
    """
    if stack is None:
        stack = []
    out = []
    i = 0
    while i < len(value):
        ch = value[i]
        if ch != "$":
            out.append(ch)
            i += 1
        elif value.startswith("$$", i):
            out.append("$")
            i += 2
        elif value.startswith("${", i):
            end = value.find("}", i)
            if end < 0:
                raise ConfigError("unterminated ${ in %r" % value)
            ref = value[i + 2:end].strip()
            try:
                sec, key, raw = lookup(ref, section)
            except KeyError:
                raise ConfigError("unknown reference ${%s}" % ref)
            name = "%s.%s" % (sec, key)
            if name in stack:
                raise ConfigError("circular reference: %s" % " -> ".join(stack + [name]))
            stack.append(name)
            try:
                out.append(expand(raw, lookup, sec, stack))
            finally:
                stack.pop()
            i = end + 1
        else:
            out.append(ch)
            i += 1
    return "".join(out)
