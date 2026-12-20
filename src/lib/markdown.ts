/**
 * A small, safe Markdown parser for blog posts. It never produces HTML strings: it returns a
 * tree that src/components/blog/Markdown.tsx turns into React elements, so every piece of text
 * is escaped by React and raw HTML in the source is shown as text, never run.
 *
 * Supported: ATX headings (# … ####), paragraphs, unordered and ordered lists (one level, with
 * inline content), fenced code (```lang), indented-free blockquotes (> …, nested blocks inside),
 * horizontal rules, inline code, **bold**, *italic* / _italic_, [links](url "title"), <autolinks>,
 * ![images](url "title") and hard line breaks (two trailing spaces or a backslash).
 *
 * URLs are allowed only for http(s), mailto, tel, same-site paths (/…) and #anchors.
 */

export type Inline =
  | { t: "text"; v: string }
  | { t: "code"; v: string }
  | { t: "strong"; c: Inline[] }
  | { t: "em"; c: Inline[] }
  | { t: "link"; href: string; title?: string; c: Inline[] }
  | { t: "img"; src: string; alt: string; title?: string }
  | { t: "br" };

export type Block =
  | { t: "h"; level: 1 | 2 | 3 | 4 | 5 | 6; c: Inline[]; id: string }
  | { t: "p"; c: Inline[] }
  | { t: "ul"; items: Inline[][] }
  | { t: "ol"; start: number; items: Inline[][] }
  | { t: "code"; lang: string; v: string }
  | { t: "quote"; c: Block[] }
  | { t: "hr" }
  | { t: "img"; src: string; alt: string; title?: string };

/* ------------------------------------------------------------------ urls */

/** A URL we are willing to put in href/src, or null. */
export function safeUrl(raw: string, kind: "link" | "image" = "link"): string | null {
  const url = raw.trim().replace(/^<|>$/g, "");
  if (!url) return null;
  // strip control chars and whitespace that browsers ignore inside schemes ("java\nscript:")
  const probe = [...url].filter((ch) => ch.charCodeAt(0) > 32 && ch.charCodeAt(0) !== 127).join("").toLowerCase();
  if (probe.startsWith("/") && !probe.startsWith("//")) return url;
  if (kind === "link" && probe.startsWith("#")) return url;
  if (/^https?:\/\//.test(probe)) return url;
  if (kind === "link" && /^(mailto|tel):/.test(probe)) return url;
  return null;
}

/** Plain text of inline nodes (for alt text, ids, reading time). */
export function plainText(nodes: Inline[]): string {
  return nodes
    .map((n) => (n.t === "text" || n.t === "code" ? n.v : n.t === "img" ? n.alt : n.t === "br" ? " " : "c" in n ? plainText(n.c) : ""))
    .join("");
}

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

/* ---------------------------------------------------------------- inline */

const ESCAPABLE = "\\`*_{}[]()#+-.!<>|~\"'";

/** Index of the `]` that closes the `[` at `open`, honouring nesting and escapes. */
function closeBracket(s: string, open: number) {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    const ch = s[i];
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === "`") {
      const end = s.indexOf("`", i + 1);
      if (end > 0) i = end;
      continue;
    }
    if (ch === "[") depth++;
    else if (ch === "]" && --depth === 0) return i;
  }
  return -1;
}

/** Parses "(url "title")" starting at `at` (which must be "("). */
function linkTarget(s: string, at: number): { url: string; title?: string; end: number } | null {
  if (s[at] !== "(") return null;
  let depth = 0;
  for (let i = at; i < s.length; i++) {
    if (s[i] === "\\") {
      i++;
      continue;
    }
    if (s[i] === "(") depth++;
    else if (s[i] === ")" && --depth === 0) {
      const inner = s.slice(at + 1, i).trim();
      const m = /^(\S+?)(?:\s+["'](.*)["'])?$/.exec(inner);
      if (!m) return null;
      return { url: m[1], title: m[2], end: i + 1 };
    }
  }
  return null;
}

/** Finds the closing run for an emphasis delimiter, skipping code spans and escapes. */
function findClose(s: string, from: number, delim: string) {
  for (let i = from; i < s.length; i++) {
    const ch = s[i];
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === "`") {
      const end = s.indexOf("`", i + 1);
      if (end > 0) {
        i = end;
        continue;
      }
    }
    if (s.startsWith(delim, i)) {
      // for single * or _, don't stop on half of a double run
      if (delim.length === 1 && s[i + 1] === delim[0]) {
        const after = findClose(s, i + 2, delim + delim);
        if (after > 0) {
          i = after + 1;
          continue;
        }
      }
      if (i > from && s[i - 1] !== " ") {
        if (delim[0] === "_" && /[\p{L}\p{N}]/u.test(s[i + delim.length] ?? "")) continue;
        return i;
      }
    }
  }
  return -1;
}

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  let buf = "";
  const flush = () => {
    if (buf) out.push({ t: "text", v: buf });
    buf = "";
  };
  for (let i = 0; i < src.length; ) {
    const ch = src[i];
    // escapes
    if (ch === "\\" && i + 1 < src.length) {
      if (src[i + 1] === "\n") {
        flush();
        out.push({ t: "br" });
        i += 2;
        continue;
      }
      if (ESCAPABLE.includes(src[i + 1])) {
        buf += src[i + 1];
        i += 2;
        continue;
      }
    }
    // hard break: two spaces before a newline
    if (ch === "\n") {
      if (buf.endsWith("  ")) {
        buf = buf.replace(/ +$/, "");
        flush();
        out.push({ t: "br" });
      } else buf = buf.replace(/ +$/, "") + " ";
      i++;
      while (src[i] === " ") i++;
      continue;
    }
    // code span
    if (ch === "`") {
      let ticks = 1;
      while (src[i + ticks] === "`") ticks++;
      const fence = "`".repeat(ticks);
      const end = src.indexOf(fence, i + ticks);
      if (end > 0) {
        flush();
        let code = src.slice(i + ticks, end).replace(/\n/g, " ");
        if (/^ .* $/.test(code)) code = code.slice(1, -1);
        out.push({ t: "code", v: code });
        i = end + ticks;
        continue;
      }
      buf += fence;
      i += ticks;
      continue;
    }
    // image
    if (ch === "!" && src[i + 1] === "[") {
      const close = closeBracket(src, i + 1);
      const target = close > 0 ? linkTarget(src, close + 1) : null;
      if (target) {
        const url = safeUrl(target.url, "image");
        flush();
        const alt = plainText(parseInline(src.slice(i + 2, close)));
        if (url) out.push({ t: "img", src: url, alt, title: target.title });
        else out.push({ t: "text", v: alt });
        i = target.end;
        continue;
      }
    }
    // link
    if (ch === "[") {
      const close = closeBracket(src, i);
      const target = close > 0 ? linkTarget(src, close + 1) : null;
      if (target) {
        flush();
        const children = parseInline(src.slice(i + 1, close));
        const url = safeUrl(target.url, "link");
        if (url) out.push({ t: "link", href: url, title: target.title, c: children });
        else out.push(...children);
        i = target.end;
        continue;
      }
    }
    // autolink <https://…>
    if (ch === "<") {
      const m = /^<((?:https?:\/\/|mailto:)[^\s<>]+)>/i.exec(src.slice(i));
      if (m) {
        const url = safeUrl(m[1]);
        if (url) {
          flush();
          out.push({ t: "link", href: url, c: [{ t: "text", v: m[1].replace(/^mailto:/i, "") }] });
          i += m[0].length;
          continue;
        }
      }
    }
    // strong / em
    if (ch === "*" || ch === "_") {
      const dbl = src[i + 1] === ch;
      const delim = dbl ? ch + ch : ch;
      const opensWord = /\S/.test(src[i + delim.length] ?? "");
      const leftOk = ch === "*" || i === 0 || !/[\p{L}\p{N}]/u.test(src[i - 1]);
      if (opensWord && leftOk) {
        const end = findClose(src, i + delim.length, delim);
        if (end > 0) {
          flush();
          const inner = parseInline(src.slice(i + delim.length, end));
          out.push(dbl ? { t: "strong", c: inner } : { t: "em", c: inner });
          i = end + delim.length;
          continue;
        }
      }
    }
    buf += ch;
    i++;
  }
  flush();
  return out;
}

/* ----------------------------------------------------------------- blocks */

const RE = {
  heading: /^(#{1,6})[ \t]+(.*?)[ \t]*#*[ \t]*$/,
  fence: /^(\s{0,3})(`{3,}|~{3,})\s*([\w+-]*)/,
  hr: /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/,
  ul: /^\s{0,3}[-*+][ \t]+(.*)$/,
  ol: /^\s{0,3}(\d{1,9})[.)][ \t]+(.*)$/,
  quote: /^\s{0,3}>[ \t]?(.*)$/,
  image: /^\s*!\[[^\]]*\]\([^)]*\)\s*$/,
};

export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n");
  const blocks: Block[] = [];
  const used = new Map<string, number>();
  const idFor = (text: string) => {
    const base = slugify(text) || "sekce";
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    return n ? `${base}-${n}` : base;
  };

  let i = 0;
  const blank = (l: string | undefined) => l === undefined || l.trim() === "";
  const startsBlock = (l: string) =>
    RE.heading.test(l) || RE.fence.test(l) || RE.hr.test(l) || RE.ul.test(l) || RE.ol.test(l) || RE.quote.test(l);

  while (i < lines.length) {
    const line = lines[i];
    if (blank(line)) {
      i++;
      continue;
    }

    const fence = RE.fence.exec(line);
    if (fence) {
      const mark = fence[2];
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith(mark)) code.push(lines[i++]);
      i++; // closing fence (or end)
      blocks.push({ t: "code", lang: fence[3] ?? "", v: code.join("\n") });
      continue;
    }

    const h = RE.heading.exec(line);
    if (h) {
      const c = parseInline(h[2]);
      blocks.push({ t: "h", level: h[1].length as 1 | 2 | 3 | 4 | 5 | 6, c, id: idFor(plainText(c)) });
      i++;
      continue;
    }

    if (RE.hr.test(line)) {
      blocks.push({ t: "hr" });
      i++;
      continue;
    }

    if (RE.quote.test(line)) {
      const inner: string[] = [];
      while (i < lines.length && !blank(lines[i])) {
        const m = RE.quote.exec(lines[i]);
        inner.push(m ? m[1] : lines[i]);
        i++;
      }
      blocks.push({ t: "quote", c: parseMarkdown(inner.join("\n")) });
      continue;
    }

    const ul = RE.ul.exec(line);
    const ol = RE.ol.exec(line);
    if (ul || ol) {
      const ordered = !!ol;
      const re = ordered ? RE.ol : RE.ul;
      const items: string[] = [];
      while (i < lines.length) {
        const l = lines[i];
        const m = re.exec(l);
        if (m) {
          items.push(ordered ? m[2] : m[1]);
          i++;
        } else if (!blank(l) && /^\s{2,}\S/.test(l) && items.length) {
          // continuation (or a nested item, flattened into the text)
          items[items.length - 1] += "\n" + l.trim().replace(/^[-*+][ \t]+/, "– ");
          i++;
        } else if (blank(l) && i + 1 < lines.length && re.test(lines[i + 1])) {
          i++; // loose list: blank line between items
        } else break;
      }
      const parsed = items.map((it) => parseInline(it));
      blocks.push(ordered ? { t: "ol", start: Number(ol![1]) || 1, items: parsed } : { t: "ul", items: parsed });
      continue;
    }

    // a paragraph that is only an image becomes a figure
    if (RE.image.test(line) && (blank(lines[i + 1]) || i + 1 >= lines.length)) {
      const nodes = parseInline(line.trim());
      const img = nodes.length === 1 && nodes[0].t === "img" ? nodes[0] : null;
      if (img) {
        blocks.push({ t: "img", src: img.src, alt: img.alt, title: img.title });
        i++;
        continue;
      }
    }

    const para: string[] = [];
    while (i < lines.length && !blank(lines[i]) && (para.length === 0 || !startsBlock(lines[i]))) para.push(lines[i++]);
    blocks.push({ t: "p", c: parseInline(para.join("\n")) });
  }
  return blocks;
}

/** Words per minute for a reading-time estimate when the API sends none. */
export function readingMinutes(src: string) {
  const words = src.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
