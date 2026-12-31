/**
 * MathML -> OMML (Office Math Markup Language) converter.
 *
 * Turns the MathML that MathLive / KaTeX produce into the <m:oMath> XML that
 * Microsoft Word stores natively, so a .docx built from it opens in Word as
 * a real, editable equation — not an image.
 *
 * Pure string -> string, no DOM dependency, so it runs in the browser and in
 * Node (testable). Only a small subset of MathML is needed for student
 * equations; unknown elements degrade gracefully to their children.
 *
 * Covered: mrow, mi/mn/mo/mtext/ms, mfrac (incl. no-bar for binom), msqrt,
 * mroot, msup, msub, msubsup, munder, mover, munderover (incl. n-ary
 * operators ∫ ∑ ∏), mfenced, mtable/mtr/mtd, mspace. Fence pairs written as
 * <mo>(</mo> ... <mo>)</mo> are grouped into <m:d> delimiters.
 */

type XmlNode = {
  tag: string;
  attrs: Record<string, string>;
  children: (XmlNode | string)[];
};

const VOID_ELEMENTS = new Set(["mspace"]);

function decodeEntities(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&amp;/g, "&");
}

/** Minimal XML parser: elements, attributes, text, self-closing tags. */
export function parseXml(xml: string): XmlNode {
  const root: XmlNode = { tag: "#root", attrs: {}, children: [] };
  const stack: XmlNode[] = [root];
  let i = 0;
  const n = xml.length;
  while (i < n) {
    if (xml[i] === "<") {
      if (xml.startsWith("<!--", i)) {
        const end = xml.indexOf("-->", i + 4);
        i = end === -1 ? n : end + 3;
        continue;
      }
      if (xml.startsWith("<![CDATA[", i)) {
        const end = xml.indexOf("]]>", i + 9);
        const text = end === -1 ? "" : xml.slice(i + 9, end);
        stack[stack.length - 1].children.push(text);
        i = end === -1 ? n : end + 3;
        continue;
      }
      if (xml.startsWith("<?", i)) {
        const end = xml.indexOf("?>", i + 2);
        i = end === -1 ? n : end + 2;
        continue;
      }
      if (xml.startsWith("</", i)) {
        const end = xml.indexOf(">", i + 2);
        const tag = xml.slice(i + 2, end === -1 ? n : end).trim();
        if (stack.length > 1 && stack[stack.length - 1].tag === tag) stack.pop();
        i = end === -1 ? n : end + 1;
        continue;
      }
      const end = xml.indexOf(">", i + 1);
      if (end === -1) break;
      let inner = xml.slice(i + 1, end);
      const selfClosing = inner.endsWith("/");
      if (selfClosing) inner = inner.slice(0, -1);
      const m = inner.match(/^\s*([^\s/>]+)([\s\S]*)$/);
      if (!m) {
        i = end + 1;
        continue;
      }
      const tag = m[1];
      const attrs: Record<string, string> = {};
      const attrRe = /([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
      let am: RegExpExecArray | null;
      while ((am = attrRe.exec(m[2]))) {
        attrs[am[1]] = decodeEntities(am[2] ?? am[3] ?? "");
      }
      const node: XmlNode = { tag, attrs, children: [] };
      stack[stack.length - 1].children.push(node);
      if (!selfClosing && !VOID_ELEMENTS.has(tag)) stack.push(node);
      i = end + 1;
    } else {
      const next = xml.indexOf("<", i);
      const text = xml.slice(i, next === -1 ? n : next);
      if (text) stack[stack.length - 1].children.push(decodeEntities(text));
      i = next === -1 ? n : next;
    }
  }
  return root;
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function textOf(node: XmlNode): string {
  let out = "";
  for (const c of node.children) {
    if (typeof c === "string") out += c;
    else out += textOf(c);
  }
  return out;
}

function isElement(c: XmlNode | string): c is XmlNode {
  return typeof c !== "string";
}

function elementChildren(node: XmlNode): XmlNode[] {
  return node.children.filter(isElement);
}

/** <m:r><m:t>…</m:t></m:r> for a run of text. Invisible MathML operators
 * (function application U+2061 etc.) carry no meaning in OMML: drop them. */
function run(text: string): string {
  const clean = text.replace(/[\u2061-\u2064]/g, "");
  if (clean === "") return "";
  const preserve = /^\s|\s$/.test(clean) ? ' xml:space="preserve"' : "";
  return `<m:r><m:t${preserve}>${esc(clean)}</m:t></m:r>`;
}

const OPEN_FENCE: Record<string, string> = { "(": ")", "[": "]", "{": "}", "|": "|", "‖": "‖" };
const CLOSE_FENCE: Record<string, string> = { ")": "(", "]": "[", "}": "{", "|": "|", "‖": "‖" };

function fenceText(node: XmlNode): string | null {
  if (node.tag !== "mo") return null;
  const t = textOf(node).trim();
  return t.length === 1 ? t : null;
}

/**
 * Convert a sequence of MathML children to OMML, grouping fence pairs
 * ( … ), [ … ], { … }, | … | into <m:d> delimiters.
 */
function convertChildren(children: (XmlNode | string)[]): string {
  let out = "";
  let i = 0;
  while (i < children.length) {
    const c = children[i];
    if (typeof c === "string") {
      if (c.trim() !== "") out += run(c);
      i += 1;
      continue;
    }
    const open = fenceText(c);
    if (open && OPEN_FENCE[open]) {
      // Find the matching close fence at this depth.
      let depth = 1;
      let j = i + 1;
      let closeIdx = -1;
      while (j < children.length) {
        const d = children[j];
        if (isElement(d)) {
          const t = fenceText(d);
          if (t === open && open !== "|" && open !== "‖") depth += 1;
          else if (t === OPEN_FENCE[open]) {
            depth -= 1;
            if (depth === 0) {
              closeIdx = j;
              break;
            }
          }
        }
        j += 1;
      }
      if (closeIdx !== -1) {
        const inner = convertChildren(children.slice(i + 1, closeIdx));
        out += `<m:d><m:dPr><m:begChr m:val="${esc(open)}"/><m:endChr m:val="${esc(OPEN_FENCE[open])}"/></m:dPr><m:e>${inner}</m:e></m:d>`;
        i = closeIdx + 1;
        continue;
      }
      out += run(open);
      i += 1;
      continue;
    }
    if (open && CLOSE_FENCE[open]) {
      // Unmatched close fence: render as plain text.
      out += run(open);
      i += 1;
      continue;
    }
    out += convertNode(c);
    i += 1;
  }
  return out;
}

const NARY_CHARS = new Set(["∫", "∬", "∭", "∮", "∑", "∏", "⋃", "⋂"]);

function isNaryBase(node: XmlNode): boolean {
  if (node.tag === "mo") return NARY_CHARS.has(textOf(node).trim());
  if (node.tag === "mrow") {
    const kids = elementChildren(node);
    return kids.length === 1 && isNaryBase(kids[0]);
  }
  return false;
}

function naryChar(node: XmlNode): string {
  if (node.tag === "mo") return textOf(node).trim();
  const kids = elementChildren(node);
  return kids.length === 1 ? naryChar(kids[0]) : "∫";
}

function baseText(node: XmlNode): string {
  const t = textOf(node).replace(/[\u2061-\u2064]/g, "").trim();
  return t;
}

/** <m:nary> for ∫ ∑ ∏ … with limits (KaTeX writes these as msub/msubsup). */
function naryOmml(chr: string, sub: string, sup: string): string {
  const subEl = sub ? `<m:sub>${sub}</m:sub>` : "";
  const supEl = sup ? `<m:sup>${sup}</m:sup>` : "";
  return `<m:nary><m:naryPr><m:chr m:val="${esc(chr)}"/><m:limLoc m:val="undOvr"/></m:naryPr>${subEl}${supEl}<m:e></m:e></m:nary>`;
}

function convertNode(node: XmlNode): string {
  const kids = elementChildren(node);
  switch (node.tag) {
    case "math":
    case "mrow":
    case "mstyle":
    case "mpadded":
    case "merror":
      return convertChildren(node.children);
    case "semantics":
      // KaTeX wraps its MathML in <semantics>: convert only the real maths
      // (first element child), never the <annotation> with the raw LaTeX.
      return kids.length > 0 ? convertNode(kids[0]) : "";
    case "annotation":
      return "";
    case "mi":
    case "mn":
    case "mo":
    case "mtext":
    case "ms":
      return run(textOf(node));
    case "mspace":
      return run(" ");
    case "mfrac": {
      if (kids.length < 2) return convertChildren(node.children);
      const noBar = node.attrs.linethickness === "0";
      const frac = noBar
        ? `<m:f><m:fPr><m:type m:val="noBar"/></m:fPr><m:num>${convertNode(kids[0])}</m:num><m:den>${convertNode(kids[1])}</m:den></m:f>`
        : `<m:f><m:num>${convertNode(kids[0])}</m:num><m:den>${convertNode(kids[1])}</m:den></m:f>`;
      return noBar
        ? `<m:d><m:dPr><m:begChr m:val="("/><m:endChr m:val=")"/></m:dPr><m:e>${frac}</m:e></m:d>`
        : frac;
    }
    case "msqrt":
      return `<m:rad><m:e>${convertChildren(node.children)}</m:e></m:rad>`;
    case "mroot": {
      if (kids.length < 2) return convertChildren(node.children);
      return `<m:rad><m:deg>${convertNode(kids[1])}</m:deg><m:e>${convertNode(kids[0])}</m:e></m:rad>`;
    }
    case "msup": {
      if (kids.length < 2) return convertChildren(node.children);
      if (isNaryBase(kids[0])) {
        return naryOmml(naryChar(kids[0]), "", convertNode(kids[1]));
      }
      return `<m:sSup><m:e>${convertNode(kids[0])}</m:e><m:sup>${convertNode(kids[1])}</m:sup></m:sSup>`;
    }
    case "msub": {
      if (kids.length < 2) return convertChildren(node.children);
      if (isNaryBase(kids[0])) {
        return naryOmml(naryChar(kids[0]), convertNode(kids[1]), "");
      }
      if (baseText(kids[0]) === "lim") {
        return `<m:limLow><m:e>${convertNode(kids[0])}</m:e><m:lim>${convertNode(kids[1])}</m:lim></m:limLow>`;
      }
      return `<m:sSub><m:e>${convertNode(kids[0])}</m:e><m:sub>${convertNode(kids[1])}</m:sub></m:sSub>`;
    }
    case "msubsup": {
      if (kids.length < 3) return convertChildren(node.children);
      if (isNaryBase(kids[0])) {
        return naryOmml(naryChar(kids[0]), convertNode(kids[1]), convertNode(kids[2]));
      }
      return `<m:sSubSup><m:e>${convertNode(kids[0])}</m:e><m:sub>${convertNode(kids[1])}</m:sub><m:sup>${convertNode(kids[2])}</m:sup></m:sSubSup>`;
    }
    case "munder": {
      if (kids.length < 2) return convertChildren(node.children);
      if (isNaryBase(kids[0])) {
        return `<m:nary><m:naryPr><m:chr m:val="${esc(naryChar(kids[0]))}"/><m:limLoc m:val="undOvr"/></m:naryPr><m:sub>${convertNode(kids[1])}</m:sub><m:e></m:e></m:nary>`;
      }
      return `<m:limLow><m:e>${convertNode(kids[0])}</m:e><m:lim>${convertNode(kids[1])}</m:lim></m:limLow>`;
    }
    case "mover": {
      if (kids.length < 2) return convertChildren(node.children);
      return `<m:limUpp><m:e>${convertNode(kids[0])}</m:e><m:lim>${convertNode(kids[1])}</m:lim></m:limUpp>`;
    }
    case "munderover": {
      if (kids.length < 3) return convertChildren(node.children);
      if (isNaryBase(kids[0])) {
        return `<m:nary><m:naryPr><m:chr m:val="${esc(naryChar(kids[0]))}"/><m:limLoc m:val="undOvr"/></m:naryPr><m:sub>${convertNode(kids[1])}</m:sub><m:sup>${convertNode(kids[2])}</m:sup><m:e></m:e></m:nary>`;
      }
      return `<m:limUpp><m:e><m:limLow><m:e>${convertNode(kids[0])}</m:e><m:lim>${convertNode(kids[1])}</m:lim></m:limLow></m:e><m:lim>${convertNode(kids[2])}</m:lim></m:limUpp>`;
    }
    case "mfenced": {
      const open = node.attrs.open ?? "(";
      const close = node.attrs.close ?? ")";
      return `<m:d><m:dPr><m:begChr m:val="${esc(open)}"/><m:endChr m:val="${esc(close)}"/></m:dPr><m:e>${convertChildren(node.children)}</m:e></m:d>`;
    }
    case "mtable": {
      const rows = kids
        .filter((k) => k.tag === "mtr")
        .map((r) => {
          const cells = elementChildren(r)
            .filter((c) => c.tag === "mtd")
            .map((c) => `<m:td>${convertChildren(c.children)}</m:td>`)
            .join("");
          return `<m:mtr>${cells}</m:mtr>`;
        })
        .join("");
      return `<m:m>${rows}</m:m>`;
    }
    default:
      return convertChildren(node.children);
  }
}

function findMath(node: XmlNode): XmlNode | undefined {
  if (node.tag === "math") return node;
  for (const c of node.children) {
    if (isElement(c)) {
      const found = findMath(c);
      if (found) return found;
    }
  }
  return undefined;
}

/**
 * Convert a MathML string (one <math> element) to the inner XML of one
 * <m:oMath> element. Returns "" when the input has no maths in it.
 */
export function mathmlToOmml(mathml: string): string {
  const root = parseXml(mathml);
  const math = findMath(root);
  if (!math) return "";
  return convertNode(math);
}

/** Wrap converted OMML in a full <m:oMath> element. */
export function mathmlToOMath(mathml: string): string {
  const inner = mathmlToOmml(mathml);
  if (!inner) return "";
  return `<m:oMath xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">${inner}</m:oMath>`;
}
