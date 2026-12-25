// Lightweight progressive enhancement for the ViLok website.
// Zero analytics, zero external requests, zero unsafe HTML rendering.

(() => {
  const THEME_KEY = "vilok-site-theme";

  // Theme toggle
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") {
    document.documentElement.dataset.theme = saved;
  }
  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem(THEME_KEY, next);
    });
  }

  // Mobile menu
  const menuBtn = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  // Copy buttons for code blocks and prompts
  document.addEventListener("click", async (event) => {
    const btn = event.target.closest("[data-copy]");
    if (!btn) return;
    let text = btn.dataset.copyText || "";
    if (!text) {
      const block = btn.closest(".code-block");
      const code = block ? block.querySelector("code") : null;
      text = code ? code.textContent || "" : "";
    }
    try {
      await navigator.clipboard.writeText(text);
      const prev = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(() => { btn.textContent = prev; }, 1400);
    } catch {
      btn.textContent = "Copy manually";
    }
  });

  // Download .vilok buttons
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-download-code]");
    if (!btn) return;
    const filename = btn.dataset.filename || "program.vilok";
    const block = btn.closest(".card")?.querySelector("code");
    const content = btn.dataset.downloadCode || (block ? block.textContent || "" : "");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  // Static search modal
  const searchBtn = document.getElementById("searchToggle");
  const backdrop = document.getElementById("searchBackdrop");
  const closeBtn = document.getElementById("searchClose");
  const input = document.getElementById("searchInput");
  const resultsEl = document.getElementById("searchResults");
  let indexCache = null;

  async function loadIndex() {
    if (!indexCache) {
      const res = await fetch("/search-index.json");
      indexCache = res.ok ? await res.json() : [];
    }
    return indexCache;
  }

  function renderResults(items) {
    resultsEl.replaceChildren();
    if (items.length === 0) {
      const p = document.createElement("p");
      p.className = "search-item-meta";
      p.style.padding = "10px 12px";
      p.textContent = "No matching pages found.";
      resultsEl.appendChild(p);
      return;
    }
    for (const item of items.slice(0, 12)) {
      const a = document.createElement("a");
      a.className = "search-item";
      a.href = item.url;
      const t = document.createElement("div");
      t.className = "search-item-title";
      t.textContent = item.title;
      const m = document.createElement("div");
      m.className = "search-item-meta";
      m.textContent = `${item.category} — ${item.summary}`;
      a.append(t, m);
      resultsEl.appendChild(a);
    }
  }

  async function openSearch() {
    if (!backdrop) return;
    backdrop.hidden = false;
    input.focus();
    const index = await loadIndex();
    renderResults(index);
  }

  function closeSearch() {
    if (!backdrop) return;
    backdrop.hidden = true;
    if (searchBtn) searchBtn.focus();
  }

  if (searchBtn) searchBtn.addEventListener("click", openSearch);
  if (closeBtn) closeBtn.addEventListener("click", closeSearch);
  if (backdrop) {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeSearch();
    });
  }
  if (input) {
    input.addEventListener("input", async () => {
      const q = input.value.trim().toLowerCase();
      const index = await loadIndex();
      if (!q) {
        renderResults(index);
        return;
      }
      const matched = index.filter((item) =>
        `${item.title} ${item.summary} ${item.keywords || ""}`.toLowerCase().includes(q)
      );
      renderResults(matched);
    });
  }
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    } else if (e.key === "Escape" && backdrop && !backdrop.hidden) {
      closeSearch();
    }
  });

  // Example gallery search & category filter
  const exSearch = document.getElementById("exampleSearch");
  const exCategory = document.getElementById("exampleCategory");
  const exCards = document.querySelectorAll("[data-example-card]");
  function filterExamples() {
    const q = (exSearch?.value || "").trim().toLowerCase();
    const cat = exCategory?.value || "all";
    for (const card of exCards) {
      const matchQ = !q || (card.dataset.searchText || "").toLowerCase().includes(q);
      const matchC = cat === "all" || card.dataset.category === cat;
      card.hidden = !(matchQ && matchC);
    }
  }
  if (exSearch) exSearch.addEventListener("input", filterExamples);
  if (exCategory) exCategory.addEventListener("change", filterExamples);

  // Load the playground iframe once with any safe static example/lesson IDs (never raw code).
  const pgFrame = document.querySelector(".playground-frame");
  if (pgFrame) {
    const baseSrc = pgFrame.dataset.src || "/playground-app/index.html";
    const params = new URLSearchParams(window.location.search);
    const forward = new URLSearchParams();
    const ex = params.get("example");
    const lesson = params.get("lesson");
    if (ex && /^[a-z0-9-]+$/.test(ex)) forward.set("example", ex);
    if (lesson && /^\d+$/.test(lesson)) forward.set("lesson", lesson);
    const qs = forward.toString();
    pgFrame.src = qs ? `${baseSrc}?${qs}` : baseSrc;
  }

  // Local OS detection hint on /download/
  const osHint = document.getElementById("detectedOs");
  if (osHint) {
    const ua = navigator.userAgent.toLowerCase();
    let label = "your operating system";
    if (ua.includes("win")) label = "Windows";
    else if (ua.includes("mac")) label = "macOS";
    else if (ua.includes("linux")) label = "Linux";
    osHint.textContent = `Detected locally: ${label}. You can choose any platform below.`;
  }
})();
