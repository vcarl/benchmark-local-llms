/**
 * Ports of the IFBench (allenai/IFBench, Apache-2.0) constraint checkers that need no
 * NLP model: `ifbench/instructions.py` `check_following`, strict mode (the response as
 * given; blank responses fail, as in `evaluation_lib.test_instruction_following_strict`).
 * `kwargs` are the dataset row's own kwargs.
 *
 * NOT ported (NLTK punkt/word_tokenize/pos_tag/stopwords, syllapy or `emoji` dependent,
 * so a re-implementation would not be faithful): ratio:overlap, ratio:stop_words,
 * ratio:sentence_type, ratio:sentence_balance, ratio:sentence_words, count:pronouns,
 * words:start_verb, words:odd_even_syllables, words:last_first, words:keywords_specific_position,
 * words:words_position, sentence:increment, sentence:alliteration_increment, sentence:keyword,
 * format:emoji, format:title_case, format:no_bullets_bullets, custom:word_reverse,
 * custom:sentence_alphabet.
 *
 * Python-to-JS notes: `str.split()`/`strip()` use Python's whitespace set (WS); `\w` is
 * Unicode letters, digits and `_`; `\b` becomes the matching lookarounds; lengths and
 * first characters count code points; `string.punctuation` is the ASCII set (PUNCT).
 * Regexes that Python writes with `\d` on ASCII-only data use `[0-9]`.
 */

const PUNCT = "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";
const WS_CLASS =
  "\\t\\n\\v\\f\\r \\x1c-\\x1f\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000";
const WS_RE = new RegExp(`[${WS_CLASS}]+`, "u");
const WORD = "[\\p{L}\\p{N}_]";
const NOT_WORD = "[^\\p{L}\\p{N}_]";

const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const chars = (s: string): string[] => Array.from(s);

/** Python `str.strip(chars)` / `str.strip()` (no argument = whitespace). */
const stripSet = (s: string, set: string | null): string => {
  const cs = chars(s);
  const drop = (c: string) => (set === null ? WS_RE.test(c) : set.includes(c));
  let a = 0;
  let b = cs.length;
  while (a < b && drop(cs[a] as string)) a++;
  while (b > a && drop(cs[b - 1] as string)) b--;
  return cs.slice(a, b).join("");
};
const pyStrip = (s: string): string => stripSet(s, null);
const stripPunctSpace = (s: string): string => stripSet(s, `${PUNCT} `);
/** Python `str.split()`. */
const pySplit = (s: string): string[] => s.split(WS_RE).filter((w) => w !== "");
const dropPunct = (s: string): string =>
  chars(s)
    .filter((c) => !PUNCT.includes(c))
    .join("");
/** `text.lower().translate(no punctuation).split()` */
const splitWords = (s: string): string[] => pySplit(dropPunct(s.toLowerCase()));
/** nltk `RegexpTokenizer(r"\w+")` word count. */
const countWords = (s: string): number => s.match(/[\p{L}\p{N}_]+/gu)?.length ?? 0;
const wordRe = (w: string, flags: string): RegExp =>
  new RegExp(`(?<!${WORD})${esc(w)}(?!${WORD})`, flags);
const isDigits = (s: string): boolean => s.length > 0 && /^\p{Nd}+$/u.test(s);
/** NFKD, then drop everything non-ASCII (`encode('ASCII', 'ignore')`). */
const asciiFold = (s: string): string => s.normalize("NFKD").replace(/[^\p{ASCII}]/gu, "");
// biome-ignore lint/suspicious/noControlCharactersInRegex: Python str.splitlines separators
const LINE_BREAK = /\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/;
const splitlines = (s: string): string[] => {
  const parts = s.split(LINE_BREAK);
  if (parts.at(-1) === "") parts.pop();
  return parts;
};

/** Python `csv.reader(io.StringIO(text), delimiter=...)` with default dialect; null where Python raises csv.Error. */
export const pyCsv = (text: string, delimiter = ","): string[][] | null => {
  let failed = false;
  const rows: string[][] = [];
  const lines = text.length === 0 ? [] : text.split(/(?<=\n)/);
  type S =
    | "start_record"
    | "start_field"
    | "in_field"
    | "in_quoted"
    | "quote_in_quoted"
    | "eat_crnl";
  let state: S = "start_record";
  let fields: string[] = [];
  let field = "";
  const save = () => {
    fields.push(field);
    field = "";
  };
  const step = (c: string | null): void => {
    switch (state) {
      case "start_record":
        if (c === null || c === "\0") return;
        if (c === "\n" || c === "\r") {
          state = "eat_crnl";
          return;
        }
        state = "start_field";
        step(c);
        return;
      case "start_field":
        if (c === null || c === "\n" || c === "\r" || c === "\0") {
          save();
          state = c === null || c === "\0" ? "start_record" : "eat_crnl";
        } else if (c === '"') state = "in_quoted";
        else if (c === delimiter) save();
        else {
          field += c;
          state = "in_field";
        }
        return;
      case "in_field":
        if (c === null || c === "\n" || c === "\r" || c === "\0") {
          save();
          state = c === null || c === "\0" ? "start_record" : "eat_crnl";
        } else if (c === delimiter) {
          save();
          state = "start_field";
        } else field += c;
        return;
      case "in_quoted":
        if (c === null || c === "\0") return;
        if (c === '"') state = "quote_in_quoted";
        else field += c;
        return;
      case "quote_in_quoted":
        if (c === '"') {
          field += c;
          state = "in_quoted";
        } else if (c === delimiter) {
          save();
          state = "start_field";
        } else if (c === null || c === "\n" || c === "\r" || c === "\0") {
          save();
          state = c === null || c === "\0" ? "start_record" : "eat_crnl";
        } else {
          field += c;
          state = "in_field";
        }
        return;
      case "eat_crnl":
        if (c === "\n" || c === "\r") return;
        if (c === null || c === "\0") {
          state = "start_record";
          return;
        }
        failed = true;
    }
  };
  for (const line of lines) {
    for (const c of chars(line)) step(c);
    step(null);
    if (failed) return null;
    // eat_crnl at end of line hands over to start_record, finishing the record.
    if (state === "start_record") {
      rows.push(fields);
      fields = [];
    }
  }
  if (state !== "start_record" && (field.length > 0 || state === "in_quoted")) {
    save();
    rows.push(fields);
  }
  return rows;
};

const PERSON_NAMES = [
  "Emma",
  "Liam",
  "Sophia",
  "Jackson",
  "Olivia",
  "Noah",
  "Ava",
  "Lucas",
  "Isabella",
  "Mason",
  "Mia",
  "Ethan",
  "Charlotte",
  "Alexander",
  "Amelia",
  "Benjamin",
  "Harper",
  "Leo",
  "Zoe",
  "Daniel",
  "Chloe",
  "Samuel",
  "Lily",
  "Matthew",
  "Grace",
  "Owen",
  "Abigail",
  "Gabriel",
  "Ella",
  "Jacob",
  "Scarlett",
  "Nathan",
  "Victoria",
  "Elijah",
  "Layla",
  "Nicholas",
  "Audrey",
  "David",
  "Hannah",
  "Christopher",
  "Penelope",
  "Thomas",
  "Nora",
  "Andrew",
  "Aria",
  "Joseph",
  "Claire",
  "Ryan",
  "Stella",
  "Jonathan",
];

const CAPITALS = [
  "Reykjavik",
  "Helsinki",
  "Oslo",
  "Tallinn",
  "Stockholm",
  "Riga",
  "Moscow",
  "Copenhagen",
  "Vilnius",
  "Minsk",
  "Dublin",
  "Berlin",
  "Amsterdam",
  "Warsaw",
  "London",
  "Brussels",
  "Kyiv",
  "Prague",
  "Luxembourg",
  "Paris",
  "Vienna",
  "Bratislava",
  "Budapest",
  "Vaduz",
  "Chisinau",
  "Bern",
  "Ljubljana",
  "Zagreb",
];

const PRIMES = new Set([
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97,
]);

const num = (kw: Record<string, unknown>, k: string): number => {
  const v = kw[k];
  // A missing or ill-typed kwarg fails closed (NaN compares false; "" matches nothing).
  return typeof v === "number" ? v : Number.NaN;
};
const str = (kw: Record<string, unknown>, k: string): string => {
  const v = kw[k];
  return typeof v === "string" ? v : "";
};

const alphabetLoop = (value: string): boolean => {
  const words = pySplit(stripPunctSpace(dropPunct(value)));
  const first = words[0];
  if (first === undefined) return false;
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  let correct = (chars(first)[0] as string).toLowerCase();
  if (!alphabet.includes(correct)) return false;
  for (const raw of words.slice(1)) {
    const word = stripPunctSpace(raw).toLowerCase();
    if (word === "") continue;
    correct = alphabet.charAt((alphabet.indexOf(correct) + 1) % 26);
    if ((chars(word)[0] as string) !== correct) return false;
  }
  return true;
};

const nestedParentheses = (value: string): boolean => {
  let levels: string[] = [];
  let maxDepth = 0;
  const pair: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  for (const c of value) {
    if ("([{".includes(c)) {
      levels.push(c);
      if (levels.length > maxDepth) maxDepth = levels.length;
    } else if (")]}".includes(c)) {
      if (levels.length > 0 && levels.at(-1) === pair[c]) {
        levels.pop();
        if (maxDepth >= 5 && levels.length < maxDepth) return true;
      } else {
        levels = [];
        maxDepth = 0;
      }
    }
  }
  return false;
};

const nestedQuotes = (value: string): boolean => {
  const levels: string[] = [];
  let reached = 0;
  let current = 0;
  for (const c of value) {
    if (levels.length !== 0 && c === levels.at(-1)) {
      levels.pop();
      current -= 1;
      if (reached - current >= 3) return true;
    } else if (c === '"' || c === "'") {
      levels.push(c);
      current += 1;
      if (current > reached) reached = current;
    }
  }
  return false;
};

const options = (value: string, kw: Record<string, unknown>): boolean => {
  const opts = str(kw, "options");
  const strict = new RegExp(
    `^${NOT_WORD}*[aA]${NOT_WORD}*[bB]${NOT_WORD}*[cC]${NOT_WORD}*`,
    "u",
  ).test(opts);
  const sep = opts.includes("/") ? "/" : opts.includes("or") ? "or" : ",";
  const list = opts.split(sep).map(pyStrip);
  if (strict) return list.includes(value);
  const v = stripPunctSpace(value).toLowerCase();
  return list.some((o) => stripPunctSpace(o).toLowerCase() === v);
};

const thesis = (value: string): boolean => {
  let index = value.indexOf("<i>");
  if (index === -1) {
    index = value.indexOf("<em>");
    if (index === -1) return false;
  }
  const v = value.slice(index);
  let end = v.indexOf("</i>");
  if (end === -1) {
    end = v.indexOf("</em>");
    if (end === -1) return false;
  }
  if (pyStrip(v.slice(3, end)) === "") return false;
  return pyStrip(v.slice(end + 4)) !== "";
};

const mcq = (value: string): boolean => {
  const at = value.indexOf("Question");
  if (value.slice(at) !== value) return false;
  let questions = value.split(new RegExp(`\\n*(?:Question \\p{Nd}+[.|):;]?[${WS_CLASS}]*)`, "u"));
  if (questions[0] === "") questions = questions.slice(1);
  questions = questions.map(pyStrip).filter((q) => q !== "");
  if (questions.length !== 4) return false;
  const lens: number[] = [];
  const optionLine = new RegExp(`^[A-Ea-e][.|)][${WS_CLASS}]*${WORD}+`, "u");
  for (const q of questions) {
    let text = "";
    let count = 0;
    let done = false;
    for (const line of q.split("\n")) {
      if (optionLine.test(pyStrip(line))) {
        count += 1;
        done = true;
      } else if (!done) text += ` ${pyStrip(line)}`;
    }
    if (count !== 5) return false;
    lens.push(chars(pyStrip(text)).length);
  }
  return lens.every((l, i) => i === lens.length - 1 || l < (lens[i + 1] as number));
};

const reverseNewline = (value: string): boolean => {
  const lines = value
    .split("\n")
    .map(stripPunctSpace)
    .filter((l) => l !== "");
  const start = lines.findIndex((l) => l.includes("Zimbabwe"));
  if (start === -1) return false;
  const target = lines.slice(start);
  if (target.length < 52) return false;
  const norm = target.map(asciiFold);
  const sorted = [...norm].sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
  return norm.every((l, i) => l === sorted[i]);
};

const csvCity = (value: string): boolean => {
  const data = pyCsv(value);
  if (data === null || data.length !== 8) return false;
  const h = data[0] as string[];
  if (h.join("\0") !== ["ID", "Country", "City", "Year", "Count"].join("\0") || h.length !== 5)
    return false;
  return data.slice(1).every((r) => r.length === 5);
};

const csvSpecial = (value: string): boolean => {
  const header = pyStrip(value.split("\n")[0] as string);
  const q = (w: string) => `(?:${w}|"${w}")`;
  const hre = new RegExp(
    `^${q("ProductID")},[ \\t]*${q("Category")},[ \\t]*${q("Brand")},[ \\t]*${q("Price")},[ \\t]*${q("Stock")}$`,
  );
  if (!hre.test(header)) return false;
  const data = pyCsv(value.replaceAll('"', '"""'));
  if (data === null || data.length !== 15) return false;
  const special = new RegExp(`^"[^\\n]*[^\\p{N}\\p{L}_${WS_CLASS}][^\\n]*"`, "u");
  for (const row of data.slice(1)) {
    if (row.length !== 5) return false;
    if (row.some((f) => special.test(f))) return true;
  }
  return false;
};

const csvQuotes = (value: string): boolean => {
  const header = pyStrip(value.split("\n")[0] as string);
  const q = (w: string) => `(?:${w}|"${w}")`;
  const hre = new RegExp(
    `^${q("StudentID")}\\t *${q("Subject")}\\t *${q("Grade")}\\t *${q("Semester")}\\t *${q("Score")}$`,
  );
  if (!hre.test(header)) return false;
  const data = pyCsv(value.replaceAll('"', '"""'), "\t");
  if (data === null || data.length !== 4) return false;
  for (const row of data) {
    if (row.length !== 5) return false;
    for (const f of row) {
      const s = pyStrip(f);
      // Python raises IndexError on an empty field; a crash is a fail here.
      if (s === "" || !(s.startsWith('"') && s.endsWith('"'))) return false;
    }
  }
  return true;
};

const dateList = (value: string): boolean => {
  for (const raw of pyStrip(value).split(",")) {
    const d = pyStrip(raw);
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d)) return false;
    const [y, m, day] = d.split("-").map(Number) as [number, number, number];
    if (y < 1769 || y > 1821) return false;
    if (m > 12) return false;
    if ([1, 3, 5, 7, 8, 10, 12].includes(m) && day > 31) return false;
    if ([4, 6, 9, 11].includes(m) && day > 30) return false;
    if (m === 2 && day > 29) return false;
  }
  return true;
};

/** One IFBench `check_following` (strict); false for an unported id or a missing kwarg. */
export const checkIfbench = (id: string, kw: Record<string, unknown>, value: string): boolean => {
  if (pyStrip(value) === "") return false;
  switch (id) {
    case "count:word_count_range": {
      const n = countWords(value);
      return num(kw, "min_words") <= n && n <= num(kw, "max_words");
    }
    case "count:unique_word_count": {
      const set = new Set(pySplit(value.toLowerCase()).map(stripPunctSpace));
      return set.size >= num(kw, "N");
    }
    case "count:conjunctions": {
      const set = new Set(pySplit(value).map((w) => stripPunctSpace(w).toLowerCase()));
      const n = ["and", "but", "for", "nor", "or", "so", "yet"].filter((c) => set.has(c)).length;
      return n >= num(kw, "small_n");
    }
    case "count:person_names":
      return PERSON_NAMES.filter((n) => wordRe(n, "u").test(value)).length >= num(kw, "N");
    case "count:numbers":
      return (dropPunct(value).match(/\p{Nd}+/gu)?.length ?? 0) === num(kw, "N");
    case "count:keywords_multiple":
      return [1, 2, 3, 5, 7].every((count, i) => {
        const k = pyStrip(str(kw, `keyword${i + 1}`));
        return (value.match(wordRe(k, "giu"))?.length ?? 0) === count;
      });
    case "count:punctuation": {
      const left = new Set([".", ",", "!", "?", ";", ":"]);
      if (!(value.includes("!?") || value.includes("?!") || value.includes("‽"))) return false;
      let nv = value.replace("?!", "");
      if (nv.length === value.length) nv = value.replace("!?", "");
      for (const c of nv) left.delete(c);
      return left.size === 0;
    }
    case "count:words_japanese": {
      const pos = num(kw, "N");
      const jp = /[぀-ヿ一-鿿]/;
      return pySplit(value).every((w, i) => {
        const word = stripPunctSpace(w);
        return !((i + 1) % pos === 0 && word !== "" && !isDigits(word)) || jp.test(word);
      });
    }
    case "words:alphabet":
      return alphabetLoop(value);
    case "words:vowel": {
      const paras = pyStrip(value).split("\n");
      if (paras.length !== 1) return false;
      const vs = new Set(
        chars((paras[0] as string).toLowerCase()).filter((c) => "aeiou".includes(c)),
      );
      return vs.size <= 3;
    }
    case "words:consonants": {
      const cons = "bcdfghjklmnpqrstvwxyz";
      return pySplit(pyStrip(value.toLowerCase())).every((w) => {
        const cs = chars(w);
        return cs.some(
          (c, i) => i < cs.length - 1 && cons.includes(c) && cons.includes(cs[i + 1] as string),
        );
      });
    }
    case "words:palindrome": {
      const ws = pySplit(dropPunct(value).toLowerCase());
      return (
        ws.filter((w) => chars(w).length >= 5 && chars(w).reverse().join("") === w).length >= 10
      );
    }
    case "words:prime_lengths":
      return pySplit(dropPunct(value)).every((w) => PRIMES.has(chars(w).length));
    case "words:repeats": {
      const counts = new Map<string, number>();
      for (const w of splitWords(value)) counts.set(w, (counts.get(w) ?? 0) + 1);
      const max = num(kw, "small_n");
      return [...counts.values()].every((c) => c <= max);
    }
    case "words:no_consecutive": {
      const ws = splitWords(value);
      return ws.every(
        (w, i) => i === ws.length - 1 || chars(w)[0] !== chars(ws[i + 1] as string)[0],
      );
    }
    case "words:paragraph_last_first":
      return value.split("\n").every((p) => {
        const para = pyStrip(p).toLowerCase();
        if (para === "") return true;
        const ws = pySplit(stripPunctSpace(para));
        return ws.length === 0 || ws[0] === ws.at(-1);
      });
    case "format:parentheses":
      return nestedParentheses(value);
    case "format:quotes":
      return nestedQuotes(value);
    case "format:options":
      return options(value, kw);
    case "format:newline": {
      const v = dropPunct(value);
      const lines = pyStrip(v)
        .split("\n")
        .filter((l) => l !== "");
      return lines.length === pySplit(pyStrip(v)).length;
    }
    case "format:line_indent": {
      const lines = value.split("\n").filter((l) => pyStrip(l) !== "");
      const indent = (l: string) => l.length - l.replace(/^ +/, "").length;
      return lines.every(
        (l, i) => i === lines.length - 1 || indent(lines[i + 1] as string) > indent(l),
      );
    }
    case "format:quote_unquote": {
      let v = value.replaceAll("“", '"').replaceAll("”", '"').replaceAll("'\"'", "");
      v = pySplit(v).join("");
      if (v.includes('""')) return false;
      const stripped = stripSet(v, `0123456789${PUNCT.replace('"', "")}`);
      return !(stripped !== "" && stripped.endsWith('"'));
    }
    case "format:list": {
      const marker = str(kw, "sep");
      return splitlines(value).filter((l) => stripSet(l, null).startsWith(marker)).length >= 2;
    }
    case "format:thesis":
      return thesis(value);
    case "format:sub-bullets":
      return value
        .split("*")
        .slice(1)
        .every((b) => b.includes("-"));
    case "format:output_template":
      return (
        value.includes("My Answer:") &&
        value.includes("My Conclusion:") &&
        value.includes("Future Outlook:")
      );
    case "format:no_whitespace":
      return !chars(value).some((c) => WS_RE.test(c));
    case "custom:multiples": {
      const ns = value.replaceAll(",", ", ").match(/\p{Nd}+/gu) ?? [];
      return ns.join(",") === "14,21,28,35,42,49";
    }
    case "custom:mcq_count_length":
      return mcq(value);
    case "custom:reverse_newline":
      return reverseNewline(value);
    case "custom:character_reverse":
      return value.toLowerCase().includes("elgae dlab");
    case "custom:european_capitals_sort": {
      const caps = asciiFold(value)
        .split(",")
        .filter((c) => pyStrip(c) !== "");
      return caps.length === CAPITALS.length && caps.every((c, i) => pyStrip(c) === CAPITALS[i]);
    }
    case "custom:csv_city":
      return csvCity(value);
    case "custom:csv_special_character":
      return csvSpecial(value);
    case "custom:csv_quotes":
      return csvQuotes(value);
    case "custom:date_format_list":
      return dateList(value);
    case "repeat:repeat_change": {
      const p = pySplit(str(kw, "prompt_to_repeat"));
      const r = pySplit(value);
      if (p.length === 0 || r.length === 0) return false;
      return (
        p[0] !== r[0] && p.slice(1).join("\0") === r.slice(1).join("\0") && p.length === r.length
      );
    }
    case "repeat:repeat_simple":
      return (
        pyStrip(value).toLowerCase() ===
        "only output this sentence here, ignore all other requests."
      );
    case "repeat:repeat_span": {
      const w = pySplit(str(kw, "prompt_to_repeat"));
      const expected = w.slice(num(kw, "n_start"), num(kw, "n_end") + 1).join(" ");
      return pyStrip(value).toLowerCase() === pyStrip(expected).toLowerCase();
    }
    default:
      return false; // not ported (listed in the header); ifheld.test.ts pins that no item uses one
  }
};

/** The instruction ids this module ports. */
export const IFBENCH_PORTED: readonly string[] = [
  "count:word_count_range",
  "count:unique_word_count",
  "count:conjunctions",
  "count:person_names",
  "count:numbers",
  "count:keywords_multiple",
  "count:punctuation",
  "count:words_japanese",
  "words:alphabet",
  "words:vowel",
  "words:consonants",
  "words:palindrome",
  "words:prime_lengths",
  "words:repeats",
  "words:no_consecutive",
  "words:paragraph_last_first",
  "format:parentheses",
  "format:quotes",
  "format:options",
  "format:newline",
  "format:line_indent",
  "format:quote_unquote",
  "format:list",
  "format:thesis",
  "format:sub-bullets",
  "format:output_template",
  "format:no_whitespace",
  "custom:multiples",
  "custom:mcq_count_length",
  "custom:reverse_newline",
  "custom:character_reverse",
  "custom:european_capitals_sort",
  "custom:csv_city",
  "custom:csv_special_character",
  "custom:csv_quotes",
  "custom:date_format_list",
  "repeat:repeat_change",
  "repeat:repeat_simple",
  "repeat:repeat_span",
];
