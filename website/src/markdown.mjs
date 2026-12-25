// Lightweight, safe Markdown-to-HTML renderer for repository docs.
// Escapes all raw HTML to prevent XSS. Extracts heading anchors and TOC.

export function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-") || "section";
}

function inlineFormat(raw) {
  // Handle inline code first so markdown symbols inside backticks stay literal.
  const parts = String(raw).split(/(`[^`]+`)/g);
  return parts
    .map((part) => {
      if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
        return `<code>${escapeHtml(part.slice(1, -1))}</code>`;
      }
      let s = escapeHtml(part);
      // Links [text](url)
      s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
        const safeHref = rewriteDocLink(href);
        const external = /^https?:\/\//.test(safeHref);
        const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${escapeHtml(safeHref)}"${attrs}>${label}</a>`;
      });
      // Bold and italic
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
      return s;
    })
    .join("");
}

function rewriteDocLink(href) {
  if (/^https?:\/\//.test(href) || href.startsWith("#") || href.startsWith("/")) {
    return href;
  }
  const clean = href.replace(/^\.\//, "");
  const docMap = {
    "guide.md": "/docs/guide/",
    "installation.md": "/docs/installation/",
    "troubleshooting.md": "/docs/troubleshooting/",
    "decisions.md": "/docs/decisions/",
    "state.md": "/docs/state/",
    "beginner-review.md": "/docs/beginner-review/",
    "developer-experience-audit.md": "/docs/developer-experience-audit/",
    "language-proposals.md": "/docs/language-proposals/",
    "release-checklist.md": "/docs/release-checklist/",
    "README.md": "/docs/",
    "../CONTRIBUTING.md": "/contribute/",
    "../AGENTS.md": "https://github.com/sazid63/ViLok/blob/main/AGENTS.md",
    "../editors/vscode/README.md": "https://github.com/sazid63/ViLok/blob/main/editors/vscode/README.md",
    "../examples/quiz.vilok": "/examples/#quiz",
    "../examples/price.vilok": "/examples/#price",
    "../examples/shopping.vilok": "/examples/#shopping"
  };
  return docMap[clean] || `https://github.com/sazid63/ViLok/blob/main/docs/${clean}`;
}

export function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  const toc = [];
  let inCode = false;
  let codeLang = "";
  let codeLines = [];
  let listType = null;
  let tableRows = [];

  const closeList = () => {
    if (listType) {
      out.push(`</${listType}>`);
      listType = null;
    }
  };

  const flushTable = () => {
    if (tableRows.length === 0) return;
    const [head, ...body] = tableRows;
    const headHtml = head.map((c) => `<th>${inlineFormat(c)}</th>`).join("");
    const bodyHtml = body
      .filter((row) => !row.every((c) => /^:?-+:?$/.test(c.trim())))
      .map((row) => `<tr>${row.map((c) => `<td>${inlineFormat(c)}</td>`).join("")}</tr>`)
      .join("");
    out.push(`<div class="table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`);
    tableRows = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith("```")) {
      closeList();
      flushTable();
      if (!inCode) {
        inCode = true;
        codeLang = line.slice(3).trim();
        codeLines = [];
      } else {
        const raw = codeLines.join("\n");
        const encoded = escapeHtml(raw);
        out.push(
          `<div class="code-block" data-lang="${escapeHtml(codeLang || "text")}">` +
            `<button class="copy-code-btn" type="button" data-copy>Copy</button>` +
            `<pre><code>${encoded}</code></pre>` +
          `</div>`
        );
        inCode = false;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    if (!line.trim()) {
      closeList();
      flushTable();
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      closeList();
      flushTable();
      out.push("<hr>");
      continue;
    }

    // Headings
    const hm = line.match(/^(#{1,4})\s+(.+)$/);
    if (hm) {
      closeList();
      flushTable();
      const level = hm[1].length;
      const text = hm[2].trim();
      const id = slugify(text);
      if (level === 2 || level === 3) {
        toc.push({ level, text, id });
      }
      out.push(`<h${level} id="${escapeHtml(id)}">${inlineFormat(text)} <a class="anchor" href="#${escapeHtml(id)}" aria-label="Link to section">#</a></h${level}>`);
      continue;
    }

    // Tables
    if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
      closeList();
      const cells = line.trim().slice(1, -1).split("|").map((c) => c.trim());
      tableRows.push(cells);
      continue;
    } else {
      flushTable();
    }

    // Blockquotes
    if (line.startsWith("> ")) {
      closeList();
      out.push(`<blockquote>${inlineFormat(line.slice(2))}</blockquote>`);
      continue;
    }

    // Unordered list
    const ulm = line.match(/^\s*[-*]\s+(.+)$/);
    if (ulm) {
      if (listType !== "ul") {
        closeList();
        listType = "ul";
        out.push("<ul>");
      }
      out.push(`<li>${inlineFormat(ulm[1])}</li>`);
      continue;
    }

    // Ordered list
    const olm = line.match(/^\s*\d+\.\s+(.+)$/);
    if (olm) {
      if (listType !== "ol") {
        closeList();
        listType = "ol";
        out.push("<ol>");
      }
      out.push(`<li>${inlineFormat(olm[1])}</li>`);
      continue;
    }

    closeList();
    out.push(`<p>${inlineFormat(line)}</p>`);
  }

  closeList();
  flushTable();
  return { html: out.join("\n"), toc };
}
