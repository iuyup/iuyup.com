interface HeadingNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HeadingNode[];
}

function textContent(node: HeadingNode): string {
  return node.type === "text" ? node.value || "" : (node.children || []).map(textContent).join("");
}

/** Shared by Markdown and MDX so section URLs exist before hydration. */
export function rehypeHeadingIds() {
  return (tree: HeadingNode) => {
    const used = new Set<string>();
    const visit = (node: HeadingNode, callback: (node: HeadingNode) => void) => {
      callback(node);
      node.children?.forEach((child) => visit(child, callback));
    };
    visit(tree, (node) => {
      if (node.properties?.id) used.add(String(node.properties.id));
    });
    visit(tree, (node) => {
      if (!/^h[1-3]$/.test(node.tagName || "") || node.properties?.id) return;
      const slug = textContent(node).trim().toLowerCase()
        .replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s+/g, "-") || "section";
      const base = `section-${slug}`;
      let id = base;
      let suffix = 2;
      while (used.has(id)) id = `${base}-${suffix++}`;
      used.add(id);
      node.properties = { ...node.properties, id };
    });
  };
}
