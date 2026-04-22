import { Parser } from "htmlparser2";
import type { DOMNode, ParseResult } from "../types/index.js";

// Tags yang diabaikan saat building tree (tidak relevan untuk CSS traversal)
const SKIP_TAGS = new Set(["script", "style", "noscript", "#comment"]);

let nodeCounter = 0;

function generateId(): string {
  nodeCounter++;
  return `node-${nodeCounter}`;
}

function resetCounter(): void {
  nodeCounter = 0;
}

export function parseHTML(html: string): ParseResult {
  resetCounter();

  const nodeMap = new Map<string, DOMNode>();

  // Root virtual node
  const root: DOMNode = {
    id: generateId(),
    tag: "#document",
    attributes: {},
    children: [],
    depth: 0,
  };
  nodeMap.set(root.id, root);

  const stack: DOMNode[] = [root];
  let maxDepth = 0;

  const parser = new Parser(
    {
      onopentag(name: string, attribs: Record<string, string>) {
        if (SKIP_TAGS.has(name)) return;

        const parent = stack[stack.length - 1];
        if (!parent) return;

        const currentDepth = stack.length - 1;
        if (currentDepth > maxDepth) maxDepth = currentDepth;

        const node: DOMNode = {
          id: generateId(),
          tag: name,
          attributes: { ...attribs },
          children: [],
          depth: currentDepth,
          parentId: parent.id,
        };

        parent.children.push(node);
        nodeMap.set(node.id, node);
        stack.push(node);
      },

      ontext(text: string) {
        const trimmed = text.trim();
        if (!trimmed) return;

        const parent = stack[stack.length - 1];
        if (!parent || SKIP_TAGS.has(parent.tag)) return;

        // Gabungkan text content jika sudah ada
        if (parent.textContent) {
          parent.textContent += " " + trimmed;
        } else {
          parent.textContent = trimmed;
        }
      },

      onclosetag(name: string) {
        if (SKIP_TAGS.has(name)) return;

        // Pop stack sampai ketemu tag yang sesuai
        const idx = stack.findLastIndex((n) => n.tag === name);
        if (idx > 0) {
          stack.splice(idx);
        }
      },
    },
    {
      decodeEntities: true,
      lowerCaseTags: true,
      lowerCaseAttributeNames: true,
    }
  );

  parser.write(html);
  parser.end();

  // Jika root tidak punya children (parsing gagal / html kosong),
  // kembalikan root apa adanya
  const actualRoot = root.children.length === 1 ? root.children[0] : root;

  // Rebuild nodeMap dengan parent references yang benar
  function rebuildMap(node: DOMNode, map: Map<string, DOMNode>): void {
    map.set(node.id, node);
    for (const child of node.children) {
      rebuildMap(child, map);
    }
  }
  const finalMap = new Map<string, DOMNode>();
  rebuildMap(root, finalMap);

  return {
    tree: root,
    maxDepth,
    nodeMap: finalMap,
  };
}
