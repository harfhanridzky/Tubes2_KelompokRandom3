// CSS Selector Matcher
// Mencocokkan DOMNode terhadap parsed CSS selector

import type { DOMNode } from "../types/index.js";
import { tokenizeSelector, type SimpleSelector, type SelectorToken } from "./tokenizer.js";

/**
 * Cek apakah satu node cocok dengan SimpleSelector (tag/class/id check saja)
 */
function matchSimple(node: DOMNode, simple: SimpleSelector): boolean {
  // Universal selector: selalu cocok
  if (simple.tag === "*" && !simple.id && simple.classes.length === 0) {
    return true;
  }

  // Tag check
  if (simple.tag && simple.tag !== "*") {
    if (node.tag.toLowerCase() !== simple.tag.toLowerCase()) return false;
  }

  // ID check
  if (simple.id) {
    if (node.attributes["id"] !== simple.id) return false;
  }

  // Class check: semua class harus ada
  if (simple.classes.length > 0) {
    const nodeClasses = (node.attributes["class"] || "")
      .split(/\s+/)
      .filter(Boolean);
    for (const cls of simple.classes) {
      if (!nodeClasses.includes(cls)) return false;
    }
  }

  return true;
}

/**
 * Dapatkan parent node dari nodeMap menggunakan parentId
 */
function getParent(node: DOMNode, nodeMap: Map<string, DOMNode>): DOMNode | null {
  if (!node.parentId) return null;
  return nodeMap.get(node.parentId) ?? null;
}

/**
 * Dapatkan semua sibling sebelum node (dalam parent yang sama)
 */
function getPreviousSiblings(node: DOMNode, nodeMap: Map<string, DOMNode>): DOMNode[] {
  const parent = getParent(node, nodeMap);
  if (!parent) return [];

  const idx = parent.children.findIndex((c) => c.id === node.id);
  if (idx <= 0) return [];
  return parent.children.slice(0, idx);
}

/**
 * Dapatkan sibling tepat sebelum node (adjacent)
 */
function getPreviousSibling(node: DOMNode, nodeMap: Map<string, DOMNode>): DOMNode | null {
  const parent = getParent(node, nodeMap);
  if (!parent) return null;

  const idx = parent.children.findIndex((c) => c.id === node.id);
  if (idx <= 0) return null;
  return parent.children[idx - 1];
}

/**
 * Core matching: apakah `node` memenuhi `tokens` (array SelectorToken)?
 * Matching dilakukan dari kanan ke kiri.
 * `tokenIdx` adalah index token yang sedang dicocokkan (mulai dari yang terakhir).
 */
function matchTokens(
  node: DOMNode,
  tokens: SelectorToken[],
  tokenIdx: number,
  nodeMap: Map<string, DOMNode>
): boolean {
  // Base case: semua token sudah terpenuhi
  if (tokenIdx < 0) return true;

  const token = tokens[tokenIdx];

  // Cek apakah node ini cocok dengan simple selector
  if (!matchSimple(node, token.simple)) return false;

  // Token pertama (tokenIdx === 0) tidak punya combinator, cukup match simple
  if (tokenIdx === 0) return true;

  // Ada token sebelumnya → harus cek combinator
  const prevToken = tokens[tokenIdx - 1];
  const combinator = token.combinator;

  if (combinator === "child") {
    // `>`: parent langsung harus match token sebelumnya
    const parent = getParent(node, nodeMap);
    if (!parent) return false;
    return matchTokens(parent, tokens, tokenIdx - 1, nodeMap);
  }

  if (combinator === "descendant") {
    // ` `: salah satu ancestor harus match token sebelumnya
    let ancestor = getParent(node, nodeMap);
    while (ancestor) {
      if (matchTokens(ancestor, tokens, tokenIdx - 1, nodeMap)) return true;
      ancestor = getParent(ancestor, nodeMap);
    }
    return false;
  }

  if (combinator === "adjacent") {
    // `+`: saudara tepat sebelumnya harus match token sebelumnya
    const prevSibling = getPreviousSibling(node, nodeMap);
    if (!prevSibling) return false;
    return matchTokens(prevSibling, tokens, tokenIdx - 1, nodeMap);
  }

  if (combinator === "sibling") {
    // `~`: salah satu saudara sebelumnya harus match token sebelumnya
    const siblings = getPreviousSiblings(node, nodeMap);
    for (const sib of siblings) {
      if (matchTokens(sib, tokens, tokenIdx - 1, nodeMap)) return true;
    }
    return false;
  }

  return false;
}

/**
 * Fungsi utama: cek apakah node cocok dengan CSS selector string
 */
export function matchesSelector(
  node: DOMNode,
  selector: string,
  nodeMap: Map<string, DOMNode>
): boolean {
  // Selector kosong atau node adalah root virtual
  if (!selector.trim() || node.tag === "#document") return false;

  const tokens = tokenizeSelector(selector);
  if (tokens.length === 0) return false;

  return matchTokens(node, tokens, tokens.length - 1, nodeMap);
}
