// Mixed CJK / Latin line wrapping.
// ASCII runs (BTC, $800.23, +32.4%) stay whole; each CJK character is its own token;
// closing punctuation never starts a line.

const TOKEN = /[\x21-\x7e\u00a0-\u024f\u2013\u2014\u2212\u00d7\u2192\u2191\u2193\u2026]+|\s+|[^\s]/gu;
const NO_LINE_START = /^[。，、；：！？）》」』】,.;:!?)\]…%]/;

export function tokenize(text: string): string[] {
  return text.match(TOKEN) ?? [];
}

/**
 * Greedy wrap. `width(s)` measures a string (canvas measureText, or a
 * character count for SVG). Returns at most `maxLines`; the last is ellipsized.
 */
export function wrapTokens(text: string, maxW: number, width: (s: string) => number, maxLines = Infinity): string[] {
  const tokens = tokenize(text);
  const lines: string[] = [];
  let cur = '';
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const next = cur + tok;
    if (cur.trim() && width(next.trimEnd()) > maxW && !/^\s+$/.test(tok) && !NO_LINE_START.test(tok)) {
      lines.push(cur.trimEnd());
      cur = tok.trimStart();
      if (lines.length >= maxLines) break;
    } else cur = next;
  }
  if (lines.length < maxLines && cur.trim()) lines.push(cur.trim());
  // No single-character CJK widow: pull one character down from the line above.
  const n = lines.length;
  if (n > 1 && Array.from(lines[n - 1]).length === 1 && /[\u3000-\u9fff]/.test(lines[n - 1])) {
    const prev = Array.from(lines[n - 2]);
    lines[n - 1] = prev.pop() + lines[n - 1];
    lines[n - 2] = prev.join('');
  }
  const used = lines.join('').replace(/\s/g, '').length;
  if (lines.length === maxLines && used < text.replace(/\s/g, '').length) {
    lines[maxLines - 1] = lines[maxLines - 1].replace(/.$/u, '…');
  }
  return lines;
}

/** Visual width in "half-width" units: CJK counts as 2. */
export function charWidth(s: string): number {
  let n = 0;
  for (const ch of s) n += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 2 : 1;
  return n;
}
