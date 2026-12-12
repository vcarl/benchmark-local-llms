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
