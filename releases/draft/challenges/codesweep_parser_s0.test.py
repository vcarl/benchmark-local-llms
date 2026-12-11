import importlib, os, re, sys, tempfile
files = {"config.py":"\"\"\"INI-style configuration with includes, defaults and interpolation.\"\"\"\n\nfrom interp import ConfigError, expand\nfrom lines import logical_lines, split_quoted, unquote\n\nDEFAULT = \"DEFAULT\"\nTRUE = {\"1\", \"true\", \"yes\", \"on\"}\nFALSE = {\"0\", \"false\", \"no\", \"off\"}\n\n\nclass Config:\n    def __init__(self, loader=None):\n        self.loader = loader\n        self.sections = {}\n        self._cache = {}\n\n    # ---- loading -------------------------------------------------------\n    def read_string(self, text, name=\"<string>\"):\n        self._merge(self._parse(text, name, [name]))\n        return self\n\n    def _load(self, name, chain):\n        if name in chain:\n            raise ConfigError(\"include cycle: %s\" % \" -> \".join(chain + [name]))\n        if name not in self._cache:\n            if self.loader is None:\n                raise ConfigError(\"no loader for include %r\" % name)\n            self._cache[name] = self._parse(self.loader(name), name, chain + [name])\n        return self._cache[name]\n\n    def _parse(self, text, name, chain):\n        \"\"\"Parse one file into {section: {key: raw}}, resolving its includes.\"\"\"\n        result = {}\n        section = DEFAULT\n        for no, line in logical_lines(text):\n            if line.startswith(\"%include\"):\n                target = unquote(line[len(\"%include\"):])\n                if not target:\n                    raise ConfigError(\"%include needs a name\", no)\n                self._merge_into(result, self._load(target, chain))\n            elif line.startswith(\"[\") and line.endswith(\"]\"):\n                section = line[1:-1].strip()\n                if not section:\n                    raise ConfigError(\"empty section name\", no)\n                result.setdefault(section, {})\n            elif \"=\" in line:\n                key, _, value = line.partition(\"=\")\n                key = key.strip().lower()\n                if not key:\n                    raise ConfigError(\"missing key\", no)\n                result.setdefault(section, {})[key] = value.strip()\n            else:\n                raise ConfigError(\"cannot parse %r\" % line, no)\n        return result\n\n    @staticmethod\n    def _merge_into(dest, parsed):\n        for sec, kv in parsed.items():\n            target = dest.setdefault(sec, kv)\n            target.update(kv)\n\n    def _merge(self, parsed):\n        self._merge_into(self.sections, parsed)\n\n    # ---- reading -------------------------------------------------------\n    def _lookup(self, ref, section):\n        if \".\" in ref:\n            sec, _, key = ref.partition(\".\")\n        else:\n            sec, key = section, ref\n        key = key.lower()\n        for candidate in (sec, DEFAULT):\n            kv = self.sections.get(candidate, {})\n            if key in kv:\n                return candidate, key, kv[key]\n        raise KeyError(ref)\n\n    def has(self, section, key):\n        try:\n            self._lookup(\"%s.%s\" % (section, key), section)\n            return True\n        except KeyError:\n            return False\n\n    def _raw(self, section, key):\n        sec, k, raw = self._lookup(\"%s.%s\" % (section, key), section)\n        return expand(raw, self._lookup, sec, [\"%s.%s\" % (sec, k)])\n\n    def get(self, section, key, default=None):\n        if not self.has(section, key):\n            return default\n        return unquote(self._raw(section, key))\n\n    def getint(self, section, key, default=None):\n        value = self.get(section, key)\n        if value is None:\n            return default\n        try:\n            return int(value, 0)\n        except ValueError:\n            raise ConfigError(\"%s.%s is not an integer: %r\" % (section, key, value))\n\n    def getbool(self, section, key, default=None):\n        value = self.get(section, key)\n        if value is None:\n            return default\n        low = value.lower()\n        if low in TRUE:\n            return True\n        if low in FALSE:\n            return False\n        raise ConfigError(\"%s.%s is not a boolean: %r\" % (section, key, value))\n\n    def getlist(self, section, key, default=None, sep=\",\"):\n        if not self.has(section, key):\n            return [] if default is None else list(default)\n        return split_quoted(self._raw(section, key), sep)\n\n    def items(self, section):\n        keys = set(self.sections.get(DEFAULT, {})) | set(self.sections.get(section, {}))\n        return {k: self.get(section, k) for k in sorted(keys)}\n\n    def section_names(self):\n        return sorted(s for s in self.sections if s != DEFAULT)","interp.py":"\"\"\"`${name}` interpolation with cycle detection.\"\"\"\n\n\nclass ConfigError(Exception):\n    def __init__(self, message, lineno=None):\n        super().__init__(message if lineno is None else \"line %d: %s\" % (lineno, message))\n        self.lineno = lineno\n\n\ndef expand(value, lookup, section, stack=None):\n    \"\"\"Expand `${ref}` and `$$` in `value`.\n\n    `lookup(ref, section)` returns `(section, key, raw)` for a reference seen while\n    reading `section`, or raises KeyError. `stack` holds the \"section.key\" names\n    currently being expanded.\n    \"\"\"\n    if stack is None:\n        stack = []\n    out = []\n    i = 0\n    while i < len(value):\n        ch = value[i]\n        if ch != \"$\":\n            out.append(ch)\n            i += 1\n        elif value.startswith(\"$$\", i):\n            out.append(\"$\")\n            i += 2\n        elif value.startswith(\"${\", i):\n            end = value.find(\"}\", i)\n            if end < 0:\n                raise ConfigError(\"unterminated ${ in %r\" % value)\n            ref = value[i + 2:end].strip()\n            try:\n                sec, key, raw = lookup(ref, section)\n            except KeyError:\n                raise ConfigError(\"unknown reference ${%s}\" % ref)\n            name = \"%s.%s\" % (sec, key)\n            if name in stack:\n                raise ConfigError(\"circular reference: %s\" % \" -> \".join(stack + [name]))\n            stack.append(name)\n            out.append(expand(raw, lookup, sec, stack))\n            i = end + 1\n        else:\n            out.append(ch)\n            i += 1\n    return \"\".join(out)","lines.py":"\"\"\"Line-level helpers: comments, continuations, quoting.\"\"\"\n\nCOMMENT_CHARS = \"#;\"\n\n\ndef strip_comment(line):\n    \"\"\"Cut a trailing comment off `line` (see the design note for what starts one).\"\"\"\n    quote = None\n    escaped = False\n    for i, ch in enumerate(line):\n        if escaped:\n            escaped = False\n            continue\n        if quote:\n            if ch == \"\\\\\" and quote == '\"':\n                escaped = True\n            elif ch == quote:\n                quote = None\n            continue\n        if ch in \"\\\"'\":\n            quote = ch\n        elif ch in COMMENT_CHARS and (i == 0 or line[i - 1].isspace()):\n            return line[:i].rstrip()\n    return line.rstrip()\n\n\ndef _continues(line):\n    \"\"\"True when `line` ends in an odd number of backslashes.\"\"\"\n    n = len(line) - len(line.rstrip(\"\\\\\"))\n    return n % 2 == 1\n\n\ndef logical_lines(text):\n    \"\"\"Return [(lineno, text)] with comments removed and continuations joined.\n\n    `lineno` is the 1-based number of the first physical line of the logical line.\n    \"\"\"\n    out = []\n    buf = None\n    start = 0\n    for no, raw in enumerate(text.splitlines(), 1):\n        line = strip_comment(raw)\n        if buf is None:\n            if not line.strip():\n                continue\n            start = no\n            buf = \"\"\n        else:\n            line = line.lstrip()\n        if _continues(line):\n            buf += line[:-1].rstrip() + \" \"\n            continue\n        out.append((start, (buf + line).strip()))\n        buf = None\n    if buf is not None:\n        out.append((start, buf.strip()))\n    return out\n\n\ndef unquote(value):\n    \"\"\"Remove one pair of surrounding quotes; double quotes also process \\\\n, \\\\t and \\\\\\\\ escapes.\"\"\"\n    value = value.strip()\n    if len(value) >= 2 and value[0] == value[-1] and value[0] in \"\\\"'\":\n        inner = value[1:-1]\n        if value[0] == \"'\":\n            return inner\n        out = []\n        i = 0\n        while i < len(inner):\n            ch = inner[i]\n            if ch == \"\\\\\" and i + 1 < len(inner):\n                nxt = inner[i + 1]\n                out.append({\"n\": \"\\n\", \"t\": \"\\t\"}.get(nxt, nxt))\n                i += 2\n            else:\n                out.append(ch)\n                i += 1\n        return \"\".join(out)\n    return value\n\n\ndef split_quoted(text, sep=\",\"):\n    \"\"\"Split `text` on `sep` outside quotes; return the unquoted items.\"\"\"\n    items = []\n    cur = []  # (char, was_quoted)\n    quote = None\n    escaped = False\n    for ch in text:\n        if escaped:\n            cur.append((ch, True))\n            escaped = False\n        elif quote:\n            if ch == \"\\\\\" and quote == '\"':\n                escaped = True\n            elif ch == quote:\n                quote = None\n            else:\n                cur.append((ch, True))\n        elif ch in \"\\\"'\":\n            quote = ch\n            cur.append((\"\", True))  # marks the item as quoted even if empty\n        elif ch == sep:\n            items.append(cur)\n            cur = []\n        else:\n            cur.append((ch, False))\n    items.append(cur)\n    result = []\n    for item in items:\n        lo, hi = 0, len(item)\n        while lo < hi and item[lo][0].isspace() and not item[lo][1]:\n            lo += 1\n        while hi > lo and item[hi - 1][0].isspace() and not item[hi - 1][1]:\n            hi -= 1\n        result.append((\"\".join(c for c, _ in item[lo:hi]), any(q for _, q in item[lo:hi])))\n    if result and result[-1] == (\"\", False):\n        result.pop()\n    return [s for s, _ in result]"}
parts = re.split(r"(?m)^# file: (\S+\.py)[ \t]*$", SUBMISSION)
reply = dict(zip(parts[1::2], parts[2::2]))
assert set(reply) <= set(files), sorted(set(reply) - set(files))
files.update(reply)
tmp = tempfile.mkdtemp()
for name, body in files.items():
    with open(os.path.join(tmp, name), "w") as fh:
        fh.write(body)
sys.path.insert(0, tmp)
config = importlib.import_module("config")
interp = importlib.import_module("interp")
lines = importlib.import_module("lines")

def cfg(text, files=None):
    return config.Config((files or {}).__getitem__).read_string(text)


def test_basic_sections_defaults_and_case():
    c = cfg("[DEFAULT]\nColor = red\n[a]\nName = x\n[b]\ncolor = blue\n")
    assert c.get("a", "NAME") == "x" and c.get("a", "color") == "red" and c.get("b", "color") == "blue"
    assert c.get("a", "missing") is None and c.get("a", "missing", "d") == "d"
    assert c.items("a") == {"color": "red", "name": "x"}
    assert c.section_names() == ["a", "b"]


def test_comments_respect_quotes_and_whitespace():
    c = cfg('[s]\nurl = http://x/#frag\nmsg = "a # b"  # trailing\nq = \'x ; y\' ; more\n; whole line\n')
    assert c.get("s", "url") == "http://x/#frag"
    assert c.get("s", "msg") == "a # b"
    assert c.get("s", "q") == "x ; y"


def test_continuation_joins_with_one_space():
    c = cfg("[s]\nv = one \\\n      two \\\n  three\nw = z\n")
    assert c.get("s", "v") == "one two three" and c.get("s", "w") == "z"


def test_even_backslashes_do_not_continue():
    c = cfg("[s]\np = C:\\\\\nq = 2\n")
    assert c.get("s", "p") == "C:\\\\" and c.get("s", "q") == "2"


def test_comment_and_blank_lines_inside_continuation():
    c = cfg("[s]\nhosts = a, b, \\\n# spare\n\n    c, d\nafter = 1\n")
    assert c.getlist("s", "hosts") == ["a", "b", "c", "d"]
    assert c.getint("s", "after") == 1


def test_error_line_numbers_point_at_first_physical_line():
    try:
        cfg("[s]\na = 1 \\\n  2\nnonsense\n")
    except config.ConfigError as e:
        assert e.lineno == 4
    else:
        raise AssertionError("no error")
    try:
        cfg("[s]\n\n\n= v\n")
    except config.ConfigError as e:
        assert e.lineno == 4
    else:
        raise AssertionError("no error")


def test_split_quoted_rules():
    sq = lines.split_quoted
    assert sq("a, b ,c") == ["a", "b", "c"]
    assert sq('a, "b, c", d') == ["a", "b, c", "d"]
    assert sq('a,,b') == ["a", "", "b"]
    assert sq("a, b,") == ["a", "b"]
    assert sq('"", x') == ["", "x"]
    assert sq('" pad ", y') == [" pad ", "y"]
    assert sq("") == [] and sq("x;y;;z", ";") == ["x", "y", "", "z"]


def test_typed_getters():
    c = cfg("[s]\nn = 0x10\nm = 7\nt = Yes\nf = off\nbad = maybe\n")
    assert c.getint("s", "n") == 16 and c.getint("s", "m") == 7 and c.getint("s", "zz", 3) == 3
    assert c.getbool("s", "t") is True and c.getbool("s", "f") is False
    for fn, k in ((c.getbool, "bad"), (c.getint, "bad")):
        try:
            fn("s", k)
        except config.ConfigError:
            pass
        else:
            raise AssertionError(k)


def test_interpolation_scopes_and_nesting():
    c = cfg("[DEFAULT]\nroot = /srv\n[a]\ndir = ${root}/a\nfull = ${dir}/x\ncost = $$5\n[b]\nref = ${a.dir}/b\nroot = /opt\nown = ${dir}\ndir = ${root}/b\n")
    assert c.get("a", "full") == "/srv/a/x" and c.get("a", "cost") == "$5"
    assert c.get("b", "ref") == "/srv/a/b"
    assert c.get("b", "own") == "/opt/b"


def test_interpolation_repeat_is_not_a_cycle_but_real_cycle_is():
    c = cfg("[s]\nbase = /srv\nboth = ${base}:${base}\nnest = ${both}|${both}\na = ${b}\nb = ${a}\nself = x${self}\n")
    assert c.get("s", "both") == "/srv:/srv" and c.get("s", "nest") == "/srv:/srv|/srv:/srv"
    for k in ("a", "self"):
        try:
            c.get("s", k)
        except config.ConfigError as e:
            assert "circular" in str(e)
        else:
            raise AssertionError(k)
    try:
        cfg("[s]\nx = ${nope}\n").get("s", "x")
    except config.ConfigError:
        pass
    else:
        raise AssertionError("unknown ref")


def test_include_order_and_override():
    files = {"base": "[db]\nhost = base\nport = 5432\n", "extra": "[db]\nhost = extra\n"}
    c = cfg("[db]\nport = 1\n%include base\n[db]\nuser = u\n%include extra\n", files)
    assert c.get("db", "port") == "5432" and c.get("db", "host") == "extra" and c.get("db", "user") == "u"
    c2 = cfg("%include base\n[db]\nport = 9\n", files)
    assert c2.getint("db", "port") == 9


def test_repeated_include_reapplies_and_cycles_fail():
    files = {"base": "[db]\nport = 5432\n", "mid": "%include base\n[db]\nhost = h\n", "a": "%include b\n", "b": "%include a\n"}
    c = cfg("%include base\n[db]\nport = 1\n%include mid\n", files)
    assert c.getint("db", "port") == 5432 and c.get("db", "host") == "h"
    assert cfg("%include base\n", files).getint("db", "port") == 5432
    try:
        cfg("%include a\n", files)
    except config.ConfigError as e:
        assert "cycle" in str(e)
    else:
        raise AssertionError("cycle")


def test_included_data_is_not_shared_between_sections():
    files = {"base": "[x]\nk = 1\n"}
    c = cfg("%include base\n[x]\nk = 2\n", files)
    d = cfg("%include base\n", files)
    assert c.get("x", "k") == "2" and d.get("x", "k") == "1"
    shared = config.Config(files.__getitem__)
    shared.read_string("%include base\n[x]\nk = 3\n")
    shared.read_string("%include base\n")
    assert shared.get("x", "k") == "1"

_failed = []
for _name, _fn in list(globals().items()):
    if _name.startswith("test_") and callable(_fn):
        try:
            _fn()
        except BaseException as _e:
            _failed.append("%s: %r" % (_name, _e))
assert not _failed, _failed
