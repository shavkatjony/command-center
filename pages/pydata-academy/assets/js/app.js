/* Shared chrome: sidebar, topbar, dark mode, search, progress, notes. */
(function () {
  const D = window.PYDATA;
  if (!D) { console.error("PYDATA data not loaded"); return; }

  // --- Theme ---
  const root = document.documentElement;
  const stored = localStorage.getItem("pda-theme");
  if (stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    root.classList.add("dark");
  }
  function toggleTheme() {
    root.classList.toggle("dark");
    localStorage.setItem("pda-theme", root.classList.contains("dark") ? "dark" : "light");
  }

  // --- Progress (per-page completion checkmarks) ---
  function getProgress() { try { return JSON.parse(localStorage.getItem("pda-progress")||"{}"); } catch { return {}; } }
  function setProgress(p) { localStorage.setItem("pda-progress", JSON.stringify(p)); }
  window.PDA = window.PDA || {};
  window.PDA.markDone = function (id) {
    const p = getProgress(); p[id] = true; setProgress(p); refreshProgress();
  };
  window.PDA.toggleDone = function (id) {
    const p = getProgress(); p[id] = !p[id]; setProgress(p); refreshProgress();
  };
  function refreshProgress() {
    const p = getProgress();
    document.querySelectorAll("[data-prog-id]").forEach(el => {
      const id = el.dataset.progId;
      el.classList.toggle("done", !!p[id]);
      const cb = el.querySelector("[data-prog-cb]");
      if (cb) cb.checked = !!p[id];
    });
    const pct = computeOverallPct();
    document.querySelectorAll("[data-overall-pct]").forEach(el => el.textContent = pct + "%");
    document.querySelectorAll("[data-overall-bar]").forEach(el => el.style.width = pct + "%");
  }
  function computeOverallPct() {
    // Count library entries marked done out of total libraries+1 (foundations).
    const p = getProgress();
    const ids = ["foundations", ...D.libraries.map(l => l.id)];
    const done = ids.filter(id => p[id]).length;
    return Math.round(done / ids.length * 100);
  }

  // --- Sidebar build ---
  function buildSidebar(activeId) {
    const groups = [
      { title: "Start here", links: [
        { id: "home", label: "Home", href: rel("index.html") },
        { id: "curriculum", label: "Curriculum", href: rel("curriculum.html") },
        { id: "foundations", label: "Foundations", href: rel("foundations.html") },
      ]},
      { title: "Tier 1 — Core", links: D.libraries.filter(l => l.tier === "tier-1").map(l => ({
        id: l.id, label: l.name, depth: l.depth, href: rel(`libraries/${l.id}.html`),
      }))},
      { title: "Tier 2 — Critical Support", links: D.libraries.filter(l => l.tier === "tier-2").map(l => ({
        id: l.id, label: l.name, depth: l.depth, href: rel(`libraries/${l.id}.html`),
      }))},
      { title: "Tier 3 — Specialization", links: [
        { id: "specialization", label: "Specialization paths", href: rel("libraries/specialization.html") },
      ]},
      { title: "Practice & study", links: [
        { id: "lab", label: "Practice lab", href: rel("pages/lab.html") },
        { id: "quizzes", label: "Quizzes & tests", href: rel("pages/quizzes.html") },
        { id: "projects", label: "Capstone projects", href: rel("pages/projects.html") },
        { id: "notes", label: "Smart notes", href: rel("pages/notes.html") },
        { id: "resources", label: "Resources", href: rel("pages/resources.html") },
      ]},
    ];
    const overall = computeOverallPct();
    const html = `
      <a href="${rel('index.html')}" class="block px-2 mb-2">
        <div class="flex items-center gap-2">
          <div class="w-7 h-7 rounded-lg" style="background:linear-gradient(135deg,#6366f1,#22d3ee)"></div>
          <div>
            <div class="font-semibold leading-tight">${D.brand.name}</div>
            <div class="text-xs" style="color:var(--muted)">Python data science, taught seriously.</div>
          </div>
        </div>
      </a>
      <div class="card card-tight mb-3">
        <div class="flex items-center justify-between text-xs mb-1.5">
          <span style="color:var(--muted)">Your progress</span>
          <span data-overall-pct>${overall}%</span>
        </div>
        <div class="progress"><div data-overall-bar style="width:${overall}%"></div></div>
      </div>
      ${groups.map(g => `
        <div class="nav-group-title">${g.title}</div>
        <nav class="flex flex-col gap-0.5">
          ${g.links.map(l => `
            <a class="nav-link ${l.id===activeId?'active':''}" href="${l.href}">
              <span>${l.label}</span>
              ${l.depth ? `<span class="pill ${depthPillClass(l.depth)}">${l.depth.replace(' → ',' › ')}</span>` : ''}
            </a>`).join("")}
        </nav>
      `).join("")}
      <div class="mt-4 px-2 text-xs" style="color:var(--muted)">
        Press <span class="kbd">⌘K</span> / <span class="kbd">Ctrl K</span> to search.
      </div>
    `;
    const el = document.querySelector(".sidebar"); if (el) el.innerHTML = html;
  }

  function depthPillClass(d) {
    if (!d) return "";
    if (d.startsWith("Deep")) return "pill-deep";
    if (d.startsWith("Mid"))  return "pill-mid";
    return "pill-pass";
  }

  // --- Topbar ---
  function buildTopbar(crumbs) {
    const el = document.querySelector(".topbar"); if (!el) return;
    const crumbsHtml = (crumbs||[]).map((c,i)=> `${i?'<span style="color:var(--muted)">/</span>':''}
      ${c.href ? `<a class="link" href="${c.href}">${c.label}</a>` : `<span>${c.label}</span>`}`).join(" ");
    el.innerHTML = `
      <button id="pda-menu" class="lg:hidden px-2 py-1 rounded-md border" style="border-color:var(--border)" aria-label="Menu">☰</button>
      <div class="flex items-center gap-2 text-sm" style="color:var(--text)">${crumbsHtml}</div>
      <div class="ml-auto flex items-center gap-2">
        <button id="pda-search" class="flex items-center gap-2 px-3 py-1.5 rounded-md border text-sm" style="border-color:var(--border); color:var(--muted)">
          <span>🔎</span><span class="hidden md:inline">Search lessons, functions, glossary…</span>
          <span class="kbd ml-2">⌘K</span>
        </button>
        <button id="pda-theme" class="px-2 py-1.5 rounded-md border text-sm" style="border-color:var(--border)" aria-label="Toggle theme">🌓</button>
        <button id="pda-focus" class="px-2 py-1.5 rounded-md border text-sm" style="border-color:var(--border)" aria-label="Focus mode" title="Focus mode (hide sidebar)">📖</button>
      </div>
    `;
    document.getElementById("pda-theme").addEventListener("click", toggleTheme);
    document.getElementById("pda-focus").addEventListener("click", () => document.body.classList.toggle("focus"));
    document.getElementById("pda-menu").addEventListener("click", () => {
      const sb = document.querySelector(".sidebar"); if (!sb) return;
      sb.style.display = sb.style.display === "block" ? "none" : "block";
    });
    document.getElementById("pda-search").addEventListener("click", openSearch);
  }

  // --- Search palette ---
  function buildSearchIndex() {
    const idx = [];
    D.libraries.forEach(l => idx.push({
      kind: "Library", title: l.name, sub: l.role, href: rel(`libraries/${l.id}.html`)
    }));
    [
      ["Foundations", "How the stack fits together", rel("foundations.html")],
      ["Curriculum", "Full structured syllabus", rel("curriculum.html")],
      ["Practice lab", "Code editor + datasets", rel("pages/lab.html")],
      ["Quizzes", "Section tests and final exam", rel("pages/quizzes.html")],
      ["Capstone projects", "End-to-end projects", rel("pages/projects.html")],
      ["Smart notes", "Notes with tags and export", rel("pages/notes.html")],
      ["Resources", "Docs, cheat sheets, guides", rel("pages/resources.html")],
      ["Specialization paths", "DL, big data, NLP, CV, scraping", rel("libraries/specialization.html")],
    ].forEach(([t,s,h]) => idx.push({ kind: "Page", title: t, sub: s, href: h }));

    // Glossary-ish entries
    [
      ["Broadcasting", "How NumPy aligns shapes for elementwise ops", rel("libraries/numpy.html")],
      ["GroupBy", "Split-apply-combine in pandas", rel("libraries/pandas.html")],
      ["Cross-validation", "Estimate generalization error", rel("libraries/sklearn.html")],
      ["Pipelines", "Chain preprocessing + model safely", rel("libraries/sklearn.html")],
      ["Hypothesis tests", "p-values, t-tests, chi-square", rel("libraries/scipy.html")],
      ["OLS regression", "Inference-focused linear models", rel("libraries/statsmodels.html")],
      ["Heatmap", "Visualize correlations and matrices", rel("libraries/seaborn.html")],
      ["Subplots", "Multiple axes on one figure", rel("libraries/matplotlib.html")],
    ].forEach(([t,s,h]) => idx.push({ kind: "Glossary", title: t, sub: s, href: h }));
    return idx;
  }

  function openSearch() {
    let modal = document.getElementById("pda-search-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "pda-search-modal"; modal.className = "search-modal";
      modal.innerHTML = `
        <div class="search-box">
          <input class="search-input" placeholder="Search lessons, libraries, functions…" />
          <div class="search-results"></div>
        </div>`;
      document.body.appendChild(modal);
      modal.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("open"); });
    }
    const input = modal.querySelector(".search-input");
    const list  = modal.querySelector(".search-results");
    const idx = buildSearchIndex();
    function render(q) {
      const Q = q.trim().toLowerCase();
      const hits = !Q ? idx.slice(0,10) : idx.filter(i =>
        (i.title+" "+i.sub+" "+i.kind).toLowerCase().includes(Q)).slice(0,12);
      list.innerHTML = hits.map(h => `
        <a class="search-result" href="${h.href}">
          <div class="flex items-center gap-2">
            <span class="pill pill-muted">${h.kind}</span>
            <span class="font-medium">${h.title}</span>
          </div>
          <small>${h.sub}</small>
        </a>`).join("") || `<div class="search-result"><small>No matches.</small></div>`;
    }
    render("");
    modal.classList.add("open");
    setTimeout(()=>input.focus(), 30);
    input.oninput = () => render(input.value);
    input.onkeydown = (e) => { if (e.key === "Escape") modal.classList.remove("open"); };
  }

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==="k") { e.preventDefault(); openSearch(); }
  });

  // --- Path helper so pages in /libraries and /pages still link correctly ---
  function rel(target) {
    const here = location.pathname.replace(/\\/g,"/");
    const depth = (here.match(/\/(libraries|pages)\//) ? 1 : 0);
    return (depth ? "../" : "") + target;
  }

  // --- Lesson template helper for dynamic rendering ---
  window.PDA.renderLesson = function (l) {
    return `
      <article class="card mb-4" data-prog-id="lesson-${l.id}">
        <div class="flex items-start justify-between gap-3 mb-2">
          <div>
            <div class="text-xs uppercase tracking-wide" style="color:var(--muted)">${l.section||'Lesson'}</div>
            <h3 class="text-lg font-semibold">${l.title}</h3>
          </div>
          <div class="flex flex-wrap gap-1.5 text-right">
            ${l.depth ? `<span class="pill ${depthPillClass(l.depth)}">${l.depth}</span>`:''}
            ${l.time  ? `<span class="pill pill-muted">${l.time}</span>` : ''}
          </div>
        </div>
        ${l.bigIdea ? `<div class="lesson-block"><b>Big idea.</b> ${l.bigIdea}</div>` : ''}
        ${l.why     ? `<p class="mt-2"><b>Why it matters.</b> ${l.why}</p>` : ''}
        ${l.body    ? `<div class="mt-2">${l.body}</div>` : ''}
        ${l.code    ? `<pre><code class="language-python">${escapeHtml(l.code)}</code></pre>` : ''}
        ${l.bad ? `<div class="lesson-block bad"><b>Common mistake.</b> ${l.bad}</div>`:''}
        ${l.good? `<div class="lesson-block good"><b>Best practice.</b> ${l.good}</div>`:''}
        ${l.quiz? `<details class="collapsible mt-2"><summary>Mini quiz</summary><div class="mt-2">${l.quiz}</div></details>`:''}
        ${l.task? `<details class="collapsible mt-2"><summary>Practice task</summary><div class="mt-2">${l.task}</div></details>`:''}
      </article>`;
  };

  function escapeHtml(s) {
    return (s||"").replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
  }

  // --- Boot ---
  window.PDA.boot = function ({ activeId, crumbs }) {
    buildSidebar(activeId);
    buildTopbar(crumbs || []);
    refreshProgress();
    if (window.Prism) Prism.highlightAll();
  };

})();
