// CSS Selector Tokenizer
// Mengubah string selector menjadi list of (combinator, simpleSelector)

export type Combinator = "descendant" | "child" | "adjacent" | "sibling";

export interface SimpleSelector {
  tag?: string;        // 'div', 'p', '*' untuk universal
  id?: string;         // '#header' → 'header'
  classes: string[];   // '.box.active' → ['box', 'active']
}

export interface SelectorToken {
  combinator: Combinator | null; // null untuk token pertama
  simple: SimpleSelector;
}

/**
 * Parse simple selector string menjadi SimpleSelector
 * Contoh: 'div.box#header' → { tag: 'div', id: 'header', classes: ['box'] }
 */
function parseSimpleSelector(str: string): SimpleSelector {
  const result: SimpleSelector = { classes: [] };
  let remaining = str.trim();

  if (!remaining || remaining === "*") {
    result.tag = "*";
    return result;
  }

  // Tokenisasi karakter per karakter
  let current = "";
  let mode: "tag" | "class" | "id" = "tag";

  for (let i = 0; i <= remaining.length; i++) {
    const ch = i < remaining.length ? remaining[i] : null;

    if (ch === "." || ch === "#" || ch === null) {
      // Flush current token
      if (current) {
        if (mode === "tag") {
          result.tag = current.toLowerCase();
        } else if (mode === "class") {
          result.classes.push(current);
        } else if (mode === "id") {
          result.id = current;
        }
        current = "";
      }
      // Set next mode
      if (ch === ".") mode = "class";
      else if (ch === "#") mode = "id";
    } else {
      current += ch;
    }
  }

  // Jika tidak ada tag, set ke '*' (universal)
  if (!result.tag && !result.id && result.classes.length === 0) {
    result.tag = "*";
  }

  return result;
}

/**
 * Tokenize full CSS selector string menjadi array SelectorToken
 * Contoh: 'div.box > p + span' → [
 *   { combinator: null, simple: { tag: 'div', classes: ['box'] } },
 *   { combinator: 'child', simple: { tag: 'p', classes: [] } },
 *   { combinator: 'adjacent', simple: { tag: 'span', classes: [] } }
 * ]
 */
export function tokenizeSelector(selector: string): SelectorToken[] {
  const tokens: SelectorToken[] = [];
  let i = 0;
  const s = selector.trim();

  // Pisahkan selector berdasarkan combinator
  // Perhatikan urutan: '>', '+', '~', dan space (descendant)
  let currentSimple = "";
  let pendingCombinator: Combinator | null = null;
  let isFirst = true;

  while (i <= s.length) {
    const ch = i < s.length ? s[i] : null;

    if (ch === null || ch === ">" || ch === "+" || ch === "~" || (ch === " " && !isInsideSelector(currentSimple))) {
      // Flush current simple selector
      if (currentSimple.trim()) {
        tokens.push({
          combinator: isFirst ? null : pendingCombinator ?? "descendant",
          simple: parseSimpleSelector(currentSimple.trim()),
        });
        isFirst = false;
        currentSimple = "";
      }

      if (ch === ">") {
        pendingCombinator = "child";
      } else if (ch === "+") {
        pendingCombinator = "adjacent";
      } else if (ch === "~") {
        pendingCombinator = "sibling";
      } else if (ch === " ") {
        // Hanya set descendant jika belum ada explicit combinator
        if (pendingCombinator === null) {
          pendingCombinator = "descendant";
        }
      }
      // Skip whitespace setelah combinator
      while (i + 1 < s.length && s[i + 1] === " ") i++;
    } else {
      currentSimple += ch;
    }

    i++;
  }

  return tokens;
}

// Helper: cek apakah karakter ada di dalam bracket (attribute selector)
// Untuk sekarang kita tidak support attribute selector, return false
function isInsideSelector(_s: string): boolean {
  return false;
}
