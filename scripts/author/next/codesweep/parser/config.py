"""INI-style configuration with includes, defaults and interpolation."""

from interp import ConfigError, expand
from lines import logical_lines, split_quoted, unquote

DEFAULT = "DEFAULT"
TRUE = {"1", "true", "yes", "on"}
FALSE = {"0", "false", "no", "off"}


class Config:
    def __init__(self, loader=None):
        self.loader = loader
        self.sections = {}
        self._cache = {}

    # ---- loading -------------------------------------------------------
    def read_string(self, text, name="<string>"):
        self._merge(self._parse(text, name, [name]))
        return self

    def _load(self, name, chain):
        if name in chain:
            raise ConfigError("include cycle: %s" % " -> ".join(chain + [name]))
        if name not in self._cache:
            if self.loader is None:
                raise ConfigError("no loader for include %r" % name)
            self._cache[name] = self._parse(self.loader(name), name, chain + [name])
        return self._cache[name]

    def _parse(self, text, name, chain):
        """Parse one file into {section: {key: raw}}, resolving its includes."""
        result = {}
        section = DEFAULT
        for no, line in logical_lines(text):
            if line.startswith("%include"):
                target = unquote(line[len("%include"):])
                if not target:
                    raise ConfigError("%include needs a name", no)
                self._merge_into(result, self._load(target, chain))
            elif line.startswith("[") and line.endswith("]"):
                section = line[1:-1].strip()
                if not section:
                    raise ConfigError("empty section name", no)
                result.setdefault(section, {})
            elif "=" in line:
                key, _, value = line.partition("=")
                key = key.strip().lower()
                if not key:
                    raise ConfigError("missing key", no)
                result.setdefault(section, {})[key] = value.strip()
            else:
                raise ConfigError("cannot parse %r" % line, no)
        return result

    @staticmethod
    def _merge_into(dest, parsed):
        for sec, kv in parsed.items():
            target = dest.setdefault(sec, {})
            target.update(kv)

    def _merge(self, parsed):
        self._merge_into(self.sections, parsed)

    # ---- reading -------------------------------------------------------
    def _lookup(self, ref, section):
        if "." in ref:
            sec, _, key = ref.partition(".")
        else:
            sec, key = section, ref
        key = key.lower()
        for candidate in (sec, DEFAULT):
            kv = self.sections.get(candidate, {})
            if key in kv:
                return candidate, key, kv[key]
        raise KeyError(ref)

    def has(self, section, key):
        try:
            self._lookup("%s.%s" % (section, key), section)
            return True
        except KeyError:
            return False

    def _raw(self, section, key):
        sec, k, raw = self._lookup("%s.%s" % (section, key), section)
        return expand(raw, self._lookup, sec, ["%s.%s" % (sec, k)])

    def get(self, section, key, default=None):
        if not self.has(section, key):
            return default
        return unquote(self._raw(section, key))

    def getint(self, section, key, default=None):
        value = self.get(section, key)
        if value is None:
            return default
        try:
            return int(value, 0)
        except ValueError:
            raise ConfigError("%s.%s is not an integer: %r" % (section, key, value))

    def getbool(self, section, key, default=None):
        value = self.get(section, key)
        if value is None:
            return default
        low = value.lower()
        if low in TRUE:
            return True
        if low in FALSE:
            return False
        raise ConfigError("%s.%s is not a boolean: %r" % (section, key, value))

    def getlist(self, section, key, default=None, sep=","):
        if not self.has(section, key):
            return [] if default is None else list(default)
        return split_quoted(self._raw(section, key), sep)

    def items(self, section):
        keys = set(self.sections.get(DEFAULT, {})) | set(self.sections.get(section, {}))
        return {k: self.get(section, k) for k in sorted(keys)}

    def section_names(self):
        return sorted(s for s in self.sections if s != DEFAULT)
