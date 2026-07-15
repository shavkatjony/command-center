/* =====================================================================
   SQL Mastery Lab — Application
   Routing, rendering, state, SQL engine
   ===================================================================== */

(function () {
  'use strict';

  // ---------- Sections ----------
  const SECTIONS = [
    window.SECTION_FOUNDATIONS,
    window.SECTION_BEGINNER,
    window.SECTION_MANIPULATION,
    window.SECTION_JOINS,
    window.SECTION_AGGREGATION,
    window.SECTION_INTERMEDIATE,
    window.SECTION_ADVANCED,
    window.SECTION_DESIGN,
    window.SECTION_BACKEND,
    window.SECTION_MASTERY,
  ];

  // Flat lesson index: {id, sectionId, lesson, sectionIndex, lessonIndex}
  const LESSON_INDEX = [];
  SECTIONS.forEach((sec, si) => {
    sec.lessons.forEach((lesson, li) => {
      LESSON_INDEX.push({
        id: lesson.id,
        sectionId: sec.id,
        sectionIndex: si,
        lessonIndex: li,
        sectionTitle: sec.title,
        lesson: lesson,
      });
    });
  });

  const TOTAL_LESSONS = LESSON_INDEX.length;

  // ---------- State ----------
  const STATE = {
    progress: loadJSON("sql-lab-progress", {}),
    notes: loadJSON("sql-lab-notes", []),
    selfcheck: loadJSON("sql-lab-selfcheck", {}),
    bookmarks: loadJSON("sql-lab-bookmarks", []),
    theme: localStorage.getItem("sql-lab-theme") || "dark",
    currentDb: "university",
    db: null,
    SQL: null,
    focus: false,
  };

  function loadJSON(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } }
  function saveJSON(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

  // ---------- Theme ----------
  document.documentElement.setAttribute("data-theme", STATE.theme);
  document.getElementById("themeToggle").addEventListener("click", () => {
    STATE.theme = STATE.theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", STATE.theme);
    localStorage.setItem("sql-lab-theme", STATE.theme);
  });

  // ---------- Focus ----------
  document.getElementById("focusBtn").addEventListener("click", () => {
    STATE.focus = !STATE.focus;
    document.body.classList.toggle("focus-mode", STATE.focus);
    toast(STATE.focus ? "Focus mode on" : "Focus mode off");
  });

  // ---------- Sidebar toggle (mobile) ----------
  document.getElementById("sidebarToggle").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });

  // ---------- Router ----------
  window.addEventListener("hashchange", render);
  window.addEventListener("load", render);

  function currentRoute() {
    const hash = location.hash.replace(/^#/, "") || "/";
    const parts = hash.split("/").filter(Boolean);
    return { path: "/" + parts.join("/"), parts };
  }

  function navigate(path) { location.hash = "#" + path; }

  // ---------- Render ----------
  function render() {
    const { path, parts } = currentRoute();
    const main = document.getElementById("main");
    main.innerHTML = "";

    updateTopnavActive(path);

    if (path === "/" || path === "") return renderHome(main);
    if (parts[0] === "curriculum") return renderCurriculum(main);
    if (parts[0] === "lesson") return renderLesson(main, parts[1], parts[2]);
    if (parts[0] === "lab") return renderLab(main);
    if (parts[0] === "notes") return renderNotes(main);
    if (parts[0] === "quiz") return renderQuizHub(main, parts[1]);
    if (parts[0] === "capstones") return renderCapstones(main, parts[1]);
    if (parts[0] === "resources") return renderResources(main);

    renderNotFound(main);
  }

  function updateTopnavActive(path) {
    document.querySelectorAll(".topnav-link").forEach(a => {
      const route = a.getAttribute("data-route");
      const isActive = (route === "/" && path === "/") || (route !== "/" && path.startsWith(route));
      a.classList.toggle("active", isActive);
    });
    renderSidebar();
    updateProgressBar();
  }

  // =====================================================================
  // Sidebar — curriculum navigator
  // =====================================================================
  function renderSidebar() {
    const nav = document.getElementById("sidebarNav");
    const { parts } = currentRoute();
    const currentLessonId = parts[0] === "lesson" ? parts[2] : null;
    const currentSectionId = parts[0] === "lesson" ? parts[1] : null;

    nav.innerHTML = SECTIONS.map(sec => {
      const isOpen = sec.id === currentSectionId;
      const lessonsHtml = sec.lessons.map(l => {
        const done = STATE.progress[l.id] === "done";
        const active = currentLessonId === l.id;
        return `<a href="#/lesson/${sec.id}/${l.id}" class="lesson-link ${done ? "done" : ""} ${active ? "active" : ""}">${escapeHtml(l.title)}</a>`;
      }).join("");

      return `
        <div class="section-group ${isOpen ? "open" : ""}" data-section="${sec.id}">
          <button class="section-header ${isOpen ? "open" : ""}">
            <div class="section-header-inner">
              <span class="section-index">${sec.index}</span>
              <span class="section-title">${escapeHtml(sec.title)}</span>
            </div>
            <svg class="chev" viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>
          </button>
          <div class="section-lessons">${lessonsHtml}</div>
        </div>
      `;
    }).join("");

    nav.querySelectorAll(".section-header").forEach(h => {
      h.addEventListener("click", () => {
        const group = h.closest(".section-group");
        group.classList.toggle("open");
        h.classList.toggle("open");
      });
    });
  }

  function updateProgressBar() {
    const done = Object.values(STATE.progress).filter(v => v === "done").length;
    const pct = Math.round((done / TOTAL_LESSONS) * 100);
    document.getElementById("globalProgress").style.width = pct + "%";
    document.getElementById("progressText").textContent = pct + "% complete";
  }

  document.getElementById("resetProgress").addEventListener("click", () => {
    if (confirm("Reset all lesson progress? (Notes and bookmarks are preserved.)")) {
      STATE.progress = {};
      STATE.selfcheck = {};
      saveJSON("sql-lab-progress", STATE.progress);
      saveJSON("sql-lab-selfcheck", STATE.selfcheck);
      render();
      toast("Progress reset");
    }
  });

  // =====================================================================
  // HOME
  // =====================================================================
  function renderHome(main) {
    const doneCount = Object.values(STATE.progress).filter(v => v === "done").length;
    const pct = Math.round((doneCount / TOTAL_LESSONS) * 100);
    const nextLesson = LESSON_INDEX.find(l => STATE.progress[l.id] !== "done") || LESSON_INDEX[0];
    const totalTime = SECTIONS.reduce((acc, s) => acc + parseTimeRange(s.time), 0);

    main.innerHTML = `
      <section class="hero">
        <div class="hero-grid-deco"></div>
        <span class="badge badge-info">Complete curriculum · from zero to professional</span>
        <h1>Master SQL from first principles to <em>production</em> systems.</h1>
        <p class="lead">A rigorous, visual, and practical course. 60+ lessons, 5 sample databases, an in-browser SQL lab, 100+ quiz questions, and 8 capstone projects.</p>
        <div class="hero-actions">
          <a href="#/lesson/${nextLesson.sectionId}/${nextLesson.id}" class="btn btn-lg">Start learning →</a>
          <a href="#/curriculum" class="btn btn-ghost btn-lg">Full curriculum</a>
          <a href="#/lab" class="btn btn-outline btn-lg">Open Practice Lab</a>
        </div>
        <div class="hero-stats">
          <div><div class="hero-stat-label">Your progress</div><div class="hero-stat-value">${pct}% · ${doneCount} / ${TOTAL_LESSONS}</div></div>
          <div><div class="hero-stat-label">Lessons</div><div class="hero-stat-value">${TOTAL_LESSONS}</div></div>
          <div><div class="hero-stat-label">Sections</div><div class="hero-stat-value">${SECTIONS.length}</div></div>
          <div><div class="hero-stat-label">Total time</div><div class="hero-stat-value">~${totalTime} h</div></div>
          <div><div class="hero-stat-label">Capstones</div><div class="hero-stat-value">${window.CAPSTONES.length}</div></div>
        </div>
      </section>

      <section class="section">
        <div class="section-eyebrow">Skill tree</div>
        <h2>The roadmap</h2>
        <p class="section-sub">Click a node to open the section. The bar shows how much of each section you have completed.</p>
        <div class="roadmap">
          ${SECTIONS.map(sec => {
            const count = sec.lessons.length;
            const doneHere = sec.lessons.filter(l => STATE.progress[l.id] === "done").length;
            const pct = Math.round((doneHere / count) * 100);
            return `
              <a href="#/lesson/${sec.id}/${sec.lessons[0].id}" class="roadmap-node">
                <span class="roadmap-node-index">0${sec.index}</span>
                <span class="roadmap-node-title">${escapeHtml(sec.title)}</span>
                <span class="roadmap-node-meta">${count} lessons · ${sec.time}</span>
                <div class="roadmap-node-bar"><div class="roadmap-node-bar-fill" style="width:${pct}%"></div></div>
              </a>
            `;
          }).join("")}
        </div>
      </section>

      <section class="section">
        <div class="section-eyebrow">What you will learn</div>
        <h2>A complete system of thinking</h2>
        <div class="grid grid-3">
          ${homeFeatures().map(f => `
            <div class="card card-hover">
              <div class="card-title">${f.title}</div>
              <div class="card-sub">${f.body}</div>
            </div>
          `).join("")}
        </div>
      </section>

      <section class="section">
        <div class="section-eyebrow">Your path</div>
        <h2>Choose a learning path</h2>
        <div class="grid grid-3">
          ${pathCards().map(p => `
            <a href="#/lesson/${p.start}" class="card card-hover">
              <div class="badge ${p.badge}">${p.level}</div>
              <div class="card-title mt-2">${p.title}</div>
              <div class="card-sub">${p.body}</div>
              <div class="mt-4 text-xs text-muted">${p.time}</div>
            </a>
          `).join("")}
        </div>
      </section>

      <section class="section">
        <div class="section-eyebrow">Try the lab</div>
        <h2>Execute SQL in the browser</h2>
        <p class="section-sub">The Practice Lab ships with 5 pre-loaded sample databases. Queries run on real SQLite (compiled to WebAssembly) — no backend required.</p>
        <div class="card">
          <div class="grid grid-3">
            ${Object.values(window.SAMPLE_DATABASES).map(db => `
              <div>
                <div class="card-title">${escapeHtml(db.name)}</div>
                <div class="card-sub">${escapeHtml(db.description)}</div>
                <div class="mt-2 text-xs text-muted font-mono">${db.tables.join(", ")}</div>
              </div>
            `).join("")}
          </div>
          <div class="mt-6"><a href="#/lab" class="btn">Open Practice Lab</a></div>
        </div>
      </section>

      <section class="section">
        <div class="section-eyebrow">Guarantees</div>
        <h2>How this course teaches</h2>
        <div class="grid grid-2">
          ${philosophyCards().map(c => `<div class="card"><div class="card-title">${c.title}</div><div class="card-sub">${c.body}</div></div>`).join("")}
        </div>
      </section>
    `;
  }

  function homeFeatures() {
    return [
      { title: "SQL from first principles", body: "Start from what a database is, why relational won, and how SQL is evaluated. No cargo-culted syntax." },
      { title: "Every join, with diagrams", body: "Interactive Venns, relationship maps, and cardinality walkthroughs. Know INNER, LEFT, FULL, CROSS, SELF cold." },
      { title: "Window functions demystified", body: "ROW_NUMBER, RANK, LAG/LEAD, running totals, top-N-per-group. Used in every analyst interview." },
      { title: "Indexing and execution plans", body: "Read EXPLAIN. Understand seq vs index scans, hash vs merge joins. Speed up queries with intent." },
      { title: "Transactions and ACID", body: "Isolation levels, deadlocks, optimistic vs pessimistic concurrency. Write code that survives real traffic." },
      { title: "Production patterns", body: "Soft delete, audit, pagination, N+1, SQL injection, migrations — the checklist that ships safely." },
    ];
  }

  function pathCards() {
    return [
      { level: "Beginner", badge: "badge-beginner", title: "I've never written SQL", body: "Start with foundations. Build strong mental models before syntax.", time: "Weeks 1–3", start: "foundations/what-is-a-database" },
      { level: "Analyst", badge: "badge-intermediate", title: "I write SELECTs, want analytics depth", body: "Jump to joins, aggregation, and window functions. Interview-ready.", time: "Weeks 1–2", start: "joins/join-intuition" },
      { level: "Backend", badge: "badge-advanced", title: "I build APIs and need production SQL", body: "ORMs, N+1, pagination, transactions, security, migrations.", time: "Weeks 1–2", start: "backend/api-patterns" },
      { level: "Interview prep", badge: "badge-pro", title: "I have an interview soon", body: "Go straight to mastery: execution plans, anti-patterns, classic questions.", time: "3–5 days", start: "mastery/interviews" },
      { level: "DBA / platform", badge: "badge-pro", title: "I manage the DB", body: "Indexes, isolation, migrations, backups, concurrency.", time: "Variable", start: "advanced/indexes" },
      { level: "Design", badge: "badge-advanced", title: "I'm designing a schema", body: "ER modeling, normalization, denormalization, types, naming.", time: "Week", start: "design/er-modeling" },
    ];
  }

  function philosophyCards() {
    return [
      { title: "Start from the big picture", body: "Every topic begins with 'why does this exist?' before syntax." },
      { title: "Same example databases throughout", body: "Five realistic schemas repeat across lessons so you build consistent mental models." },
      { title: "Common mistakes called out", body: "Every lesson flags the errors junior SQL developers make — and how to spot them in review." },
      { title: "Interview traps and production rules", body: "Every advanced topic notes the interview gotchas and the production-readiness checklist." },
    ];
  }

  function parseTimeRange(str) {
    const m = str.match(/(\d+)/g);
    if (!m) return 2;
    const nums = m.map(Number);
    return nums.length === 1 ? nums[0] : (nums[0] + nums[1]) / 2;
  }

  // =====================================================================
  // CURRICULUM
  // =====================================================================
  function renderCurriculum(main) {
    main.innerHTML = `
      <header class="mb-6">
        <div class="section-eyebrow">Curriculum</div>
        <h1 class="font-serif" style="font-weight:500">The complete syllabus</h1>
        <p class="text-muted" style="max-width:720px">Ten sections, ${TOTAL_LESSONS} lessons, designed to take you from absolute beginner to production-ready professional. Expand a section to see lessons and estimated times.</p>
      </header>

      ${SECTIONS.map(sec => {
        const doneHere = sec.lessons.filter(l => STATE.progress[l.id] === "done").length;
        return `
          <details class="card card-hover mb-4" ${sec.index <= 2 ? "open" : ""}>
            <summary style="cursor:pointer; list-style:none; display:flex; gap:14px; align-items:center;">
              <span class="roadmap-node-index">0${sec.index}</span>
              <div style="flex:1">
                <div class="card-title">${escapeHtml(sec.title)} <span class="badge badge-${sec.difficulty}" style="margin-left:8px">${sec.difficulty}</span></div>
                <div class="card-sub">${escapeHtml(sec.subtitle)}</div>
              </div>
              <div class="text-sm text-muted" style="text-align:right">
                <div>${sec.lessons.length} lessons · ${sec.time}</div>
                <div class="text-xs">Completed ${doneHere} / ${sec.lessons.length}</div>
              </div>
            </summary>

            <div class="mt-4">
              <p>${escapeHtml(sec.blurb)}</p>
              <div class="mt-4"><strong class="text-sm text-muted">Key concepts:</strong> ${sec.keyConcepts.map(c => `<span class="badge" style="margin-right:4px">${escapeHtml(c)}</span>`).join("")}</div>
              ${sec.prerequisites.length ? `<div class="mt-2 text-sm text-muted">Prerequisites: ${sec.prerequisites.map(p => `<a href="#/curriculum#${p}" style="color:var(--brand-3)">${p}</a>`).join(", ")}</div>` : ""}

              <table class="sqltable mt-4" style="font-family:var(--font-sans)">
                <thead><tr><th>#</th><th>Lesson</th><th>Difficulty</th><th>Time</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  ${sec.lessons.map((l, i) => `
                    <tr>
                      <td>${sec.index}.${i+1}</td>
                      <td><a href="#/lesson/${sec.id}/${l.id}" style="color:var(--text); font-weight:500">${escapeHtml(l.title)}</a></td>
                      <td><span class="badge badge-${l.difficulty}">${l.difficulty}</span></td>
                      <td class="text-muted">${l.time}</td>
                      <td>${STATE.progress[l.id] === "done" ? '<span class="badge badge-beginner">Done</span>' : '<span class="badge">Pending</span>'}</td>
                      <td><a href="#/lesson/${sec.id}/${l.id}" class="btn btn-ghost btn-sm">Open</a></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </details>
        `;
      }).join("")}
    `;
  }

  // =====================================================================
  // LESSON
  // =====================================================================
  function renderLesson(main, sectionId, lessonId) {
    const sec = SECTIONS.find(s => s.id === sectionId);
    if (!sec) return renderNotFound(main);
    const li = sec.lessons.findIndex(l => l.id === lessonId);
    if (li < 0) return renderNotFound(main);
    const lesson = sec.lessons[li];

    const prevLesson = sec.lessons[li - 1] || null;
    const nextLesson = sec.lessons[li + 1] || null;

    let prevNav = null, nextNav = null;
    const flatIdx = LESSON_INDEX.findIndex(x => x.id === lessonId);
    if (flatIdx > 0) prevNav = LESSON_INDEX[flatIdx - 1];
    if (flatIdx < LESSON_INDEX.length - 1) nextNav = LESSON_INDEX[flatIdx + 1];

    const doneState = STATE.progress[lesson.id] || "pending";
    const selfCheck = STATE.selfcheck[lesson.id] || null;
    const bookmarked = STATE.bookmarks.includes(lesson.id);

    main.innerHTML = `
      <div class="breadcrumb">
        <a href="#/curriculum">Curriculum</a>
        <span class="sep">/</span>
        <a href="#/curriculum">Section ${sec.index}: ${escapeHtml(sec.title)}</a>
        <span class="sep">/</span>
        <span>${escapeHtml(lesson.title)}</span>
      </div>

      <header class="lesson-header">
        <div class="lesson-meta mb-2">
          <span class="badge badge-${lesson.difficulty}">${lesson.difficulty}</span>
          <span class="badge">⏱ ${lesson.time}</span>
          <button id="bookmarkBtn" class="badge" style="cursor:pointer">${bookmarked ? "★ Bookmarked" : "☆ Bookmark"}</button>
          <button id="noteBtn" class="badge" style="cursor:pointer">＋ Add note</button>
        </div>
        <h1 class="lesson-title">${escapeHtml(lesson.title)}</h1>
        <div class="lesson-objective">
          <div class="label">Learning objective</div>
          <div>${escapeHtml(lesson.objective)}</div>
        </div>
      </header>

      <div class="lesson-content">${renderBlocks(lesson.content)}</div>

      <div class="selfcheck mt-6">
        <div class="text-sm text-muted" style="margin-right:8px; align-self:center">Self-check:</div>
        <button class="selfcheck-btn sel-good ${selfCheck === 'good' ? 'selected' : ''}" data-check="good">✓ I understand</button>
        <button class="selfcheck-btn sel-meh ${selfCheck === 'meh' ? 'selected' : ''}" data-check="meh">~ Not yet</button>
        <button class="selfcheck-btn sel-review ${selfCheck === 'review' ? 'selected' : ''}" data-check="review">↺ Review later</button>
      </div>

      <div class="mt-6 flex gap-3">
        <button id="markDoneBtn" class="btn ${doneState === 'done' ? 'btn-success' : ''}">${doneState === 'done' ? "✓ Completed" : "Mark as done"}</button>
        ${nextLesson ? `<a href="#/lesson/${sec.id}/${nextLesson.id}" class="btn btn-outline">Next: ${escapeHtml(nextLesson.title)} →</a>` : ""}
      </div>

      <div class="lesson-nav">
        ${prevNav ? `
          <a href="#/lesson/${prevNav.sectionId}/${prevNav.id}" class="lesson-nav-card">
            <div class="lesson-nav-dir">← Previous</div>
            <div class="lesson-nav-title">${escapeHtml(prevNav.lesson.title)}</div>
          </a>` : `<div></div>`}
        ${nextNav ? `
          <a href="#/lesson/${nextNav.sectionId}/${nextNav.id}" class="lesson-nav-card" style="text-align:right">
            <div class="lesson-nav-dir">Next →</div>
            <div class="lesson-nav-title">${escapeHtml(nextNav.lesson.title)}</div>
          </a>` : `<div></div>`}
      </div>
    `;

    // Bind actions
    document.getElementById("markDoneBtn").addEventListener("click", () => {
      const isDone = STATE.progress[lesson.id] === "done";
      STATE.progress[lesson.id] = isDone ? null : "done";
      saveJSON("sql-lab-progress", STATE.progress);
      toast(isDone ? "Marked not done" : "Lesson marked complete");
      render();
    });

    document.querySelectorAll(".selfcheck-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const v = btn.getAttribute("data-check");
        STATE.selfcheck[lesson.id] = v;
        saveJSON("sql-lab-selfcheck", STATE.selfcheck);
        if (v === "good") {
          STATE.progress[lesson.id] = "done";
          saveJSON("sql-lab-progress", STATE.progress);
        }
        render();
      });
    });

    document.getElementById("bookmarkBtn").addEventListener("click", () => {
      const i = STATE.bookmarks.indexOf(lesson.id);
      if (i >= 0) STATE.bookmarks.splice(i, 1);
      else STATE.bookmarks.push(lesson.id);
      saveJSON("sql-lab-bookmarks", STATE.bookmarks);
      render();
    });

    document.getElementById("noteBtn").addEventListener("click", () => openNoteEditor({ lessonId: lesson.id, lessonTitle: lesson.title }));

    // Bind quiz buttons
    bindQuizInteractions();
    bindCodeCopyButtons();
    bindRunInLabButtons();
  }

  // =====================================================================
  // BLOCK RENDERERS (lesson content)
  // =====================================================================
  function renderBlocks(blocks) {
    return blocks.map(renderBlock).join("");
  }

  function renderBlock(b) {
    switch (b.type) {
      case "h3": return `<h3>${escapeHtml(b.text)}</h3>`;
      case "h4": return `<h4>${escapeHtml(b.text)}</h4>`;
      case "p":  return `<p>${renderInline(b.text)}</p>`;
      case "ul": return `<ul>${b.items.map(i => `<li>${renderInline(i)}</li>`).join("")}</ul>`;
      case "ol": return `<ol>${b.items.map(i => `<li>${renderInline(i)}</li>`).join("")}</ol>`;
      case "code": return renderCode(b.lang || "sql", b.code);
      case "callout": return renderCallout(b);
      case "sqltable": return renderResultTable(b.headers, b.rows);
      case "table": return renderSimpleTable(b.headers, b.rows);
      case "ba": return renderBeforeAfter(b);
      case "quiz": return renderQuizBlock(b.questions);
      case "diagram": return renderDiagram(b.kind);
      case "queryflow": return renderQueryFlow(b.steps);
      case "timeline": return renderTimeline(b.items);
      case "checklist": return renderChecklist(b.items);
      case "glossary": return renderGlossaryLinks(b.terms);
      default: return "";
    }
  }

  function renderInline(text) {
    // Support simple markdown-like **bold** and `code` and [link](url)
    if (!text) return "";
    let out = escapeHtml(text);
    out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color:var(--brand-3); text-decoration:underline">$1</a>');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    out = out.replace(/\n/g, "<br>");
    return out;
  }

  function renderCallout(b) {
    const title = escapeHtml(b.title);
    const body = renderInline(b.body);
    const iconMap = { tip: "✓", warn: "⚠", danger: "✖", info: "i", rule: "§" };
    return `<div class="callout callout-${b.kind}">
      <div style="font-size:1.25rem; font-weight:700; align-self:flex-start">${iconMap[b.kind] || "i"}</div>
      <div class="callout-body"><div class="callout-title">${title}</div><div>${body}</div></div>
    </div>`;
  }

  function renderCode(lang, code) {
    const highlighted = lang === "sql" ? highlightSQL(code) : escapeHtml(code);
    const codeB64 = btoa(unescape(encodeURIComponent(code)));
    return `<div class="codeblock" data-lang="${lang}">
      <div class="codeblock-head">
        <span class="lang">${lang}</span>
        <div class="codeblock-actions">
          ${lang === "sql" ? `<button class="codeblock-btn run-in-lab" data-code="${codeB64}">▶ Run in Lab</button>` : ""}
          <button class="codeblock-btn copy-code" data-code="${codeB64}">Copy</button>
        </div>
      </div>
      <pre><code>${highlighted}</code></pre>
    </div>`;
  }

  function highlightSQL(code) {
    const keywords = new Set([
      "SELECT","FROM","WHERE","ORDER","BY","ASC","DESC","LIMIT","OFFSET","JOIN","INNER","LEFT","RIGHT","FULL","OUTER","CROSS","ON","USING","AS","AND","OR","NOT","IN","BETWEEN","LIKE","ILIKE","IS","NULL","CASE","WHEN","THEN","ELSE","END","GROUP","HAVING","DISTINCT","UNION","ALL","INTERSECT","EXCEPT","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","ALTER","DROP","INDEX","VIEW","MATERIALIZED","WITH","RECURSIVE","RETURNING","CONFLICT","BEGIN","COMMIT","ROLLBACK","SAVEPOINT","PRIMARY","KEY","FOREIGN","REFERENCES","UNIQUE","CHECK","DEFAULT","ADD","COLUMN","CONSTRAINT","CASCADE","TRUNCATE","EXPLAIN","ANALYZE","IF","EXISTS","FETCH","FIRST","ROWS","ONLY","OVER","PARTITION","ROW_NUMBER","RANK","DENSE_RANK","LAG","LEAD","SUM","COUNT","AVG","MIN","MAX","COALESCE","SUBSTR","UPPER","LOWER","LENGTH","TRIM","REPLACE","CONCAT","POSITION","ABS","ROUND","CEIL","FLOOR","POWER","MOD","NOW","CURRENT_DATE","CURRENT_TIMESTAMP","DATE_TRUNC","EXTRACT","INTERVAL","CASCADE","RESTRICT","TRIGGER","PROCEDURE","FUNCTION","LANGUAGE","BEFORE","AFTER","INSTEAD","OF","GRANT","REVOKE","ROLE","USER","FILTER","MERGE","SERIAL","INTEGER","TEXT","BOOLEAN","NUMERIC","DATE","TIMESTAMP","TIMESTAMPTZ","ANY","IS_DISTINCT_FROM"
    ]);
    const functions = new Set(["SUM","COUNT","AVG","MIN","MAX","COALESCE","SUBSTR","UPPER","LOWER","LENGTH","TRIM","REPLACE","CONCAT","POSITION","ABS","ROUND","CEIL","FLOOR","POWER","MOD","NOW","DATE_TRUNC","EXTRACT","ROW_NUMBER","RANK","DENSE_RANK","LAG","LEAD","NTILE","PERCENTILE_CONT"]);

    // Tokenize
    let out = "";
    let i = 0;
    while (i < code.length) {
      const c = code[i];
      // Comment --
      if (c === "-" && code[i+1] === "-") {
        const end = code.indexOf("\n", i);
        const e = end < 0 ? code.length : end;
        out += `<span class="tok-comment">${escapeHtml(code.slice(i, e))}</span>`;
        i = e;
        continue;
      }
      // String '...'
      if (c === "'") {
        let j = i+1;
        while (j < code.length) {
          if (code[j] === "'" && code[j+1] === "'") { j += 2; continue; }
          if (code[j] === "'") { j++; break; }
          j++;
        }
        out += `<span class="tok-string">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
        continue;
      }
      // Number
      if (/[0-9]/.test(c)) {
        let j = i;
        while (j < code.length && /[0-9.]/.test(code[j])) j++;
        out += `<span class="tok-number">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
        continue;
      }
      // Identifier / keyword
      if (/[A-Za-z_]/.test(c)) {
        let j = i;
        while (j < code.length && /[A-Za-z0-9_]/.test(code[j])) j++;
        const word = code.slice(i, j);
        const upper = word.toUpperCase();
        if (keywords.has(upper)) {
          out += `<span class="tok-keyword">${escapeHtml(word)}</span>`;
        } else if (functions.has(upper) && code[j] === "(") {
          out += `<span class="tok-function">${escapeHtml(word)}</span>`;
        } else {
          out += `<span class="tok-ident">${escapeHtml(word)}</span>`;
        }
        i = j;
        continue;
      }
      // Operator
      if (/[=<>!+\-*/%(),;|&]/.test(c)) {
        out += `<span class="tok-operator">${escapeHtml(c)}</span>`;
        i++;
        continue;
      }
      out += escapeHtml(c);
      i++;
    }
    return out;
  }

  function bindCodeCopyButtons() {
    document.querySelectorAll(".copy-code").forEach(btn => {
      btn.addEventListener("click", () => {
        const code = decodeBase64(btn.getAttribute("data-code"));
        navigator.clipboard.writeText(code).then(() => {
          btn.textContent = "Copied!";
          setTimeout(() => btn.textContent = "Copy", 1500);
        });
      });
    });
  }

  function bindRunInLabButtons() {
    document.querySelectorAll(".run-in-lab").forEach(btn => {
      btn.addEventListener("click", () => {
        const code = decodeBase64(btn.getAttribute("data-code"));
        sessionStorage.setItem("sql-lab-prefill", code);
        navigate("/lab");
      });
    });
  }

  function decodeBase64(b64) {
    return decodeURIComponent(escape(atob(b64)));
  }

  function renderResultTable(headers, rows) {
    return `<table class="sqltable">
      <thead><tr>${headers.map(h => `<th>${escapeHtml(String(h))}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(r => `<tr>${r.map(cell => {
        if (cell === null || cell === undefined || cell === "NULL") return `<td class="null">NULL</td>`;
        return `<td>${escapeHtml(String(cell))}</td>`;
      }).join("")}</tr>`).join("")}</tbody>
    </table>`;
  }

  function renderSimpleTable(headers, rows) {
    return `<table class="sqltable" style="font-family:var(--font-sans)">
      <thead><tr>${headers.map(h => `<th>${escapeHtml(String(h))}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(r => `<tr>${r.map(cell => `<td>${renderInline(String(cell))}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>`;
  }

  function renderBeforeAfter(b) {
    return `<div class="ba-grid">
      <div class="ba-col">
        <h5>${escapeHtml(b.left.title)}</h5>
        ${renderCode("sql", b.left.code)}
      </div>
      <div class="ba-col">
        <h5>${escapeHtml(b.right.title)}</h5>
        ${renderCode("sql", b.right.code)}
      </div>
    </div>`;
  }

  // =====================================================================
  // Inline quiz blocks (inside a lesson)
  // =====================================================================
  function renderQuizBlock(questions) {
    return questions.map((q, idx) => {
      const optsHtml = q.options.map((opt, oi) => `
        <button class="quiz-option" data-idx="${oi}">
          <span class="quiz-option-letter">${String.fromCharCode(65 + oi)}</span>
          <span>${escapeHtml(opt)}</span>
        </button>
      `).join("");
      return `
        <div class="quiz-block" data-answer="${q.answer}" data-explain="${escapeHtml(q.explain || "")}">
          <div class="quiz-q-label">Quick check ${idx + 1}</div>
          <div class="quiz-q">${escapeHtml(q.q)}</div>
          <div class="quiz-options">${optsHtml}</div>
          <div class="quiz-feedback hidden"></div>
        </div>
      `;
    }).join("");
  }

  function bindQuizInteractions() {
    document.querySelectorAll(".quiz-block").forEach(block => {
      const answer = parseInt(block.getAttribute("data-answer"));
      const explain = block.getAttribute("data-explain");
      const options = block.querySelectorAll(".quiz-option");
      options.forEach(opt => {
        opt.addEventListener("click", () => {
          const idx = parseInt(opt.getAttribute("data-idx"));
          options.forEach(o => o.classList.remove("selected"));
          options.forEach((o, i) => {
            if (i === answer) o.classList.add("correct");
            if (i === idx && i !== answer) o.classList.add("wrong");
          });
          const fb = block.querySelector(".quiz-feedback");
          fb.classList.remove("hidden");
          fb.classList.toggle("correct", idx === answer);
          fb.classList.toggle("wrong", idx !== answer);
          fb.innerHTML = (idx === answer ? "<strong>Correct.</strong> " : "<strong>Not quite.</strong> ") + escapeHtml(explain);
        });
      });
    });
  }

  // =====================================================================
  // DIAGRAMS (SVG)
  // =====================================================================
  function renderDiagram(kind) {
    switch (kind) {
      case "files-vs-db": return diagramFilesVsDb();
      case "anatomy": return diagramTableAnatomy();
      case "relationships": return diagramRelationships();
      case "categories": return diagramCategories();
      case "system-stack": return diagramSystemStack();
      case "venn-joins": return diagramVennJoins();
      case "nm-path": return diagramNmPath();
      case "er-university": return diagramERUniversity();
      case "star-schema": return diagramStarSchema();
      default: return "";
    }
  }

  function diagramFilesVsDb() {
    return `<div class="diagram"><div class="diagram-title">Files ▶ Spreadsheets ▶ Database</div>
      <svg viewBox="0 0 720 160">
        <g>
          <rect x="20" y="30" width="180" height="100" rx="10" class="erbox"/>
          <text x="110" y="55" text-anchor="middle" class="erbox-title">Text files</text>
          <text x="110" y="80" text-anchor="middle" class="erbox-field">open ▸ seek ▸ parse</text>
          <text x="110" y="100" text-anchor="middle" class="erbox-field">no concurrency</text>
          <text x="110" y="118" text-anchor="middle" class="erbox-field">no integrity</text>
        </g>
        <g>
          <rect x="270" y="30" width="180" height="100" rx="10" class="erbox"/>
          <text x="360" y="55" text-anchor="middle" class="erbox-title">Spreadsheet</text>
          <text x="360" y="80" text-anchor="middle" class="erbox-field">small &amp; single-user</text>
          <text x="360" y="100" text-anchor="middle" class="erbox-field">no rules</text>
          <text x="360" y="118" text-anchor="middle" class="erbox-field">breaks at scale</text>
        </g>
        <g>
          <rect x="520" y="30" width="180" height="100" rx="10" class="erbox" stroke="#6366f1" stroke-width="2"/>
          <text x="610" y="55" text-anchor="middle" class="erbox-title" fill="#a78bfa">Database</text>
          <text x="610" y="80" text-anchor="middle" class="erbox-field">concurrent · durable</text>
          <text x="610" y="100" text-anchor="middle" class="erbox-field">queryable · indexed</text>
          <text x="610" y="118" text-anchor="middle" class="erbox-field">integrity enforced</text>
        </g>
        <path d="M205 80 L 265 80" class="erline" marker-end="url(#arr)"/>
        <path d="M455 80 L 515 80" class="erline" marker-end="url(#arr)"/>
        <defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#60a5fa"/></marker></defs>
      </svg></div>`;
  }

  function diagramTableAnatomy() {
    return `<div class="diagram"><div class="diagram-title">Anatomy of a table</div>
      <svg viewBox="0 0 720 220">
        <rect x="120" y="20" width="500" height="180" rx="10" class="erbox"/>
        <rect x="120" y="20" width="500" height="34" class="erbox" fill="#2c3142"/>
        <text x="140" y="42" class="erbox-title">id</text>
        <text x="230" y="42" class="erbox-title">first_name</text>
        <text x="370" y="42" class="erbox-title">email</text>
        <text x="530" y="42" class="erbox-title">gpa</text>
        <line x1="215" y1="20" x2="215" y2="200" stroke="#272b39"/>
        <line x1="355" y1="20" x2="355" y2="200" stroke="#272b39"/>
        <line x1="515" y1="20" x2="515" y2="200" stroke="#272b39"/>
        <g font-family="var(--font-mono)" font-size="12" fill="#e7eaf2">
          <text x="140" y="78">1</text><text x="230" y="78">Amina</text><text x="370" y="78">amina@uni.edu</text><text x="530" y="78">3.91</text>
          <text x="140" y="110">2</text><text x="230" y="110">Bernd</text><text x="370" y="110">bernd@uni.edu</text><text x="530" y="110">3.42</text>
          <text x="140" y="142">3</text><text x="230" y="142">Chen</text><text x="370" y="142">chen@uni.edu</text><text x="530" y="142">3.78</text>
          <text x="140" y="174">4</text><text x="230" y="174">Dmitry</text><text x="370" y="174">dmitry@uni.edu</text><text x="530" y="174" fill="#6b7285">NULL</text>
        </g>
        <text x="60" y="42" class="erbox-title" fill="#a78bfa">columns</text>
        <text x="60" y="112" class="erbox-title" fill="#60a5fa">rows</text>
        <path d="M100 36 L 120 36" class="erline"/>
        <path d="M100 108 L 120 108" class="erline"/>
      </svg></div>`;
  }

  function diagramRelationships() {
    return `<div class="diagram"><div class="diagram-title">Three cardinalities</div>
      <svg viewBox="0 0 800 220">
        <!-- 1:1 -->
        <text x="120" y="30" text-anchor="middle" class="venn-label">1 : 1</text>
        <rect x="40" y="50" width="80" height="60" rx="6" class="erbox"/>
        <text x="80" y="80" text-anchor="middle" class="erbox-title">User</text>
        <rect x="160" y="50" width="80" height="60" rx="6" class="erbox"/>
        <text x="200" y="80" text-anchor="middle" class="erbox-title">Profile</text>
        <path d="M120 80 L 160 80" class="erline"/>
        <text x="140" y="74" text-anchor="middle" font-size="11" fill="#60a5fa">has</text>

        <!-- 1:N -->
        <text x="400" y="30" text-anchor="middle" class="venn-label">1 : N</text>
        <rect x="330" y="50" width="80" height="60" rx="6" class="erbox"/>
        <text x="370" y="80" text-anchor="middle" class="erbox-title">Customer</text>
        <rect x="450" y="20" width="80" height="42" rx="6" class="erbox"/>
        <text x="490" y="45" text-anchor="middle" class="erbox-title">Order</text>
        <rect x="450" y="70" width="80" height="42" rx="6" class="erbox"/>
        <text x="490" y="95" text-anchor="middle" class="erbox-title">Order</text>
        <rect x="450" y="120" width="80" height="42" rx="6" class="erbox"/>
        <text x="490" y="145" text-anchor="middle" class="erbox-title">Order</text>
        <path d="M410 80 L 450 40" class="erline"/>
        <path d="M410 80 L 450 90" class="erline"/>
        <path d="M410 80 L 450 140" class="erline"/>

        <!-- N:M -->
        <text x="700" y="30" text-anchor="middle" class="venn-label">N : M (via junction)</text>
        <rect x="600" y="50" width="60" height="50" rx="6" class="erbox"/>
        <text x="630" y="78" text-anchor="middle" class="erbox-title">Student</text>
        <rect x="670" y="80" width="90" height="34" rx="6" class="erbox" fill="#232735" stroke="#a78bfa"/>
        <text x="715" y="100" text-anchor="middle" class="erbox-title" fill="#a78bfa">enrollments</text>
        <rect x="770" y="50" width="60" height="50" rx="6" class="erbox"/>
        <text x="800" y="78" text-anchor="middle" class="erbox-title">Course</text>
        <path d="M660 78 L 670 95" class="erline"/>
        <path d="M760 95 L 770 78" class="erline"/>
      </svg></div>`;
  }

  function diagramCategories() {
    const data = [
      { k: "DDL", w: "Data Definition", ops: "CREATE · ALTER · DROP" },
      { k: "DML", w: "Data Manipulation", ops: "INSERT · UPDATE · DELETE" },
      { k: "DQL", w: "Data Query", ops: "SELECT" },
      { k: "DCL", w: "Data Control", ops: "GRANT · REVOKE" },
      { k: "TCL", w: "Transaction Control", ops: "BEGIN · COMMIT · ROLLBACK" },
    ];
    return `<div class="diagram"><div class="diagram-title">Five categories of SQL statements</div>
      <svg viewBox="0 0 800 120">
        ${data.map((d, i) => `
          <g transform="translate(${i*158 + 15},10)">
            <rect width="140" height="90" rx="10" class="erbox"/>
            <text x="70" y="28" text-anchor="middle" class="erbox-title" fill="#60a5fa">${d.k}</text>
            <text x="70" y="52" text-anchor="middle" class="erbox-field">${d.w}</text>
            <text x="70" y="74" text-anchor="middle" class="erbox-field" font-size="10">${d.ops}</text>
          </g>
        `).join("")}
      </svg></div>`;
  }

  function diagramSystemStack() {
    const layers = [
      { t: "Client (web / mobile)", b: "User taps 'Place order'" },
      { t: "Backend API", b: "Validates, authenticates, issues SQL" },
      { t: "Database (PostgreSQL…)", b: "Source of truth, enforces constraints" },
      { t: "ETL / Warehouse", b: "Analytics on big rollups" },
      { t: "Dashboards / BI", b: "SQL again — for humans" },
    ];
    return `<div class="diagram"><div class="diagram-title">Where SQL shows up in a real stack</div>
      <svg viewBox="0 0 720 220">
        ${layers.map((l, i) => `
          <g transform="translate(10,${i*40 + 10})">
            <rect width="700" height="32" rx="6" class="erbox"/>
            <text x="16" y="22" class="erbox-title">${l.t}</text>
            <text x="340" y="22" class="erbox-field">${l.b}</text>
          </g>
        `).join("")}
      </svg></div>`;
  }

  function diagramVennJoins() {
    return `<div class="diagram"><div class="diagram-title">Join types at a glance</div>
      <svg viewBox="0 0 720 220" class="venn">
        ${vennTile(0, "INNER", [["A∩B"]])}
        ${vennTile(1, "LEFT", [["A full"], ["A∩B"]])}
        ${vennTile(2, "RIGHT", [["B full"], ["A∩B"]])}
        ${vennTile(3, "FULL", [["A"], ["A∩B"], ["B"]])}
      </svg></div>`;
  }
  function vennTile(col, label, highlight) {
    const x = col * 180 + 30;
    const hl = highlight.map(h => h[0]).join(",");
    const fillA = hl.includes("A full") || hl.includes("A,") || hl.includes("A") ? 0.55 : 0.2;
    const fillB = hl.includes("B full") || hl.includes("B,") || hl.includes("B") ? 0.55 : 0.2;
    const intersect = hl.includes("A∩B");
    return `
      <g transform="translate(${x},10)">
        <text x="75" y="20" text-anchor="middle" class="venn-label" font-size="16" font-weight="600">${label}</text>
        <circle cx="55" cy="110" r="50" class="venn-a" fill-opacity="${fillA}"/>
        <circle cx="95" cy="110" r="50" class="venn-b" fill-opacity="${fillB}"/>
        ${intersect ? `<path d="M95 60 a50 50 0 0 1 0 100 a50 50 0 0 1 0 -100 z" class="venn-highlight" transform="translate(-20,0)" />` : ""}
        <text x="30" y="180" class="venn-label" font-size="11">A</text>
        <text x="115" y="180" class="venn-label" font-size="11">B</text>
      </g>
    `;
  }

  function diagramNmPath() {
    return `<div class="diagram"><div class="diagram-title">Many-to-many always joins through the junction</div>
      <svg viewBox="0 0 640 120">
        <rect x="30" y="40" width="130" height="50" rx="8" class="erbox"/>
        <text x="95" y="70" text-anchor="middle" class="erbox-title">students</text>
        <rect x="240" y="40" width="160" height="50" rx="8" class="erbox" stroke="#a78bfa"/>
        <text x="320" y="70" text-anchor="middle" class="erbox-title" fill="#a78bfa">enrollments</text>
        <rect x="470" y="40" width="130" height="50" rx="8" class="erbox"/>
        <text x="535" y="70" text-anchor="middle" class="erbox-title">courses</text>
        <path d="M160 65 L 240 65" class="erline" marker-end="url(#arr2)"/>
        <path d="M400 65 L 470 65" class="erline" marker-end="url(#arr2)"/>
        <defs><marker id="arr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#60a5fa"/></marker></defs>
      </svg></div>`;
  }

  function diagramERUniversity() {
    return `<div class="diagram"><div class="diagram-title">University ER diagram</div>
      <svg viewBox="0 0 760 260">
        ${erBox(40, 40, "students", ["id (PK)", "first_name", "last_name", "email", "year", "gpa"])}
        ${erBox(300, 30, "enrollments", ["id (PK)", "student_id (FK)", "course_id (FK)", "enrolled_on"])}
        ${erBox(560, 40, "courses", ["id (PK)", "code", "title", "credits", "instructor_id (FK)"])}
        ${erBox(560, 160, "instructors", ["id (PK)", "name", "department"])}
        <path d="M220 90 L 300 60" class="erline"/>
        <path d="M460 60 L 560 80" class="erline"/>
        <path d="M680 110 L 680 160" class="erline"/>
      </svg></div>`;
  }
  function erBox(x, y, name, fields) {
    const height = 28 + fields.length * 16;
    return `
      <g transform="translate(${x},${y})">
        <rect width="160" height="${height}" rx="6" class="erbox"/>
        <rect width="160" height="24" class="erbox" fill="#2c3142"/>
        <text x="80" y="16" text-anchor="middle" class="erbox-title">${name}</text>
        ${fields.map((f, i) => {
          const cls = f.includes("(PK)") ? "erbox-pk" : f.includes("(FK)") ? "erbox-fk" : "erbox-field";
          return `<text x="10" y="${40 + i*16}" class="${cls}">${f}</text>`;
        }).join("")}
      </g>
    `;
  }

  function diagramStarSchema() {
    return `<div class="diagram"><div class="diagram-title">Star schema</div>
      <svg viewBox="0 0 720 300">
        <rect x="280" y="110" width="170" height="80" rx="8" class="erbox" stroke="#a78bfa" stroke-width="2"/>
        <text x="365" y="138" text-anchor="middle" class="erbox-title" fill="#a78bfa">fact_sales</text>
        <text x="365" y="158" text-anchor="middle" class="erbox-field">date_id · product_id · store_id</text>
        <text x="365" y="176" text-anchor="middle" class="erbox-field">qty · revenue</text>

        <rect x="60" y="60" width="140" height="60" rx="8" class="erbox"/>
        <text x="130" y="96" text-anchor="middle" class="erbox-title">dim_date</text>
        <rect x="60" y="180" width="140" height="60" rx="8" class="erbox"/>
        <text x="130" y="216" text-anchor="middle" class="erbox-title">dim_product</text>
        <rect x="520" y="60" width="140" height="60" rx="8" class="erbox"/>
        <text x="590" y="96" text-anchor="middle" class="erbox-title">dim_store</text>
        <rect x="520" y="180" width="140" height="60" rx="8" class="erbox"/>
        <text x="590" y="216" text-anchor="middle" class="erbox-title">dim_customer</text>

        <path d="M200 90 L 285 140" class="erline"/>
        <path d="M200 210 L 285 170" class="erline"/>
        <path d="M520 90 L 450 140" class="erline"/>
        <path d="M520 210 L 450 170" class="erline"/>
      </svg></div>`;
  }

  function renderQueryFlow(steps) {
    const parts = [];
    steps.forEach((s, i) => {
      parts.push(`<div class="qf-step ${s.active ? "active" : ""}">${escapeHtml(s.label)}</div>`);
      if (i < steps.length - 1) parts.push(`<div class="qf-arrow">→</div>`);
    });
    return `<div class="queryflow">${parts.join("")}</div>`;
  }

  function renderTimeline(items) {
    return `<div class="timeline">
      ${items.map(it => `
        <div class="timeline-item">
          <div class="timeline-label">${escapeHtml(it.label)}</div>
          <div><strong>${escapeHtml(it.title)}</strong></div>
          <div class="text-muted text-sm">${renderInline(it.body)}</div>
        </div>
      `).join("")}
    </div>`;
  }

  function renderChecklist(items) {
    return `<ul class="checklist">${items.map(i => `<li>${renderInline(i)}</li>`).join("")}</ul>`;
  }

  function renderGlossaryLinks(terms) {
    const items = terms.map(t => {
      const g = window.GLOSSARY[t];
      if (!g) return "";
      return `<div class="card" style="margin-bottom:8px"><div class="card-title">${escapeHtml(g.term)}</div><div class="card-sub">${renderInline(g.body)}</div></div>`;
    }).join("");
    return items;
  }

  // =====================================================================
  // PRACTICE LAB
  // =====================================================================
  async function ensureSqlJs() {
    if (STATE.SQL) return STATE.SQL;
    const SQL = await window.initSqlJs({
      locateFile: file => `https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/${file}`
    });
    STATE.SQL = SQL;
    return SQL;
  }

  async function getOrCreateDb(dbId) {
    await ensureSqlJs();
    if (STATE.db && STATE.currentDb === dbId) return STATE.db;
    const SQL = STATE.SQL;
    const def = window.SAMPLE_DATABASES[dbId];
    if (!def) throw new Error("Unknown db: " + dbId);
    const db = new SQL.Database();
    db.run(def.setup);
    STATE.db = db;
    STATE.currentDb = dbId;
    return db;
  }

  function renderLab(main) {
    main.innerHTML = `
      <header class="mb-6">
        <div class="section-eyebrow">Practice Lab</div>
        <h1 class="font-serif" style="font-weight:500">Write SQL. Run it. Learn.</h1>
        <p class="text-muted">Runs on SQLite compiled to WebAssembly. All queries stay in your browser.</p>
      </header>

      <div class="lab">
        <aside class="lab-sidebar">
          <h4>Databases</h4>
          <ul class="lab-db-list" id="labDbList"></ul>
          <h4>Tables</h4>
          <ul class="lab-table-list" id="labTableList"></ul>
          <h4>Challenges</h4>
          <ul class="lab-challenge-list" id="labChallengeList"></ul>
        </aside>
        <div class="lab-main">
          <div class="lab-toolbar">
            <button class="btn" id="labRun">▶ Run (⌘↵)</button>
            <button class="btn btn-ghost" id="labClear">Clear</button>
            <button class="btn btn-ghost" id="labReset">Reset DB</button>
            <button class="btn btn-ghost" id="labSave">Save query</button>
            <select id="labExample" class="btn btn-ghost">
              <option value="">Example queries…</option>
            </select>
            <span id="labStatus" class="lab-toolbar-label"></span>
          </div>
          <div class="lab-editor">
            <textarea id="labEditor" spellcheck="false" placeholder="SELECT * FROM students LIMIT 10;"></textarea>
          </div>
          <div class="lab-result" id="labResult"></div>
        </div>
      </div>
    `;

    // Init UI
    renderLabDbList();
    selectDb(STATE.currentDb || "university");
    const prefill = sessionStorage.getItem("sql-lab-prefill");
    if (prefill) {
      document.getElementById("labEditor").value = prefill;
      sessionStorage.removeItem("sql-lab-prefill");
    } else {
      document.getElementById("labEditor").value = "SELECT * FROM students LIMIT 10;";
    }

    document.getElementById("labRun").addEventListener("click", runQuery);
    document.getElementById("labClear").addEventListener("click", () => { document.getElementById("labEditor").value = ""; });
    document.getElementById("labReset").addEventListener("click", () => { STATE.db = null; selectDb(STATE.currentDb); toast("Database reset"); });
    document.getElementById("labSave").addEventListener("click", saveCurrentQuery);
    document.getElementById("labExample").addEventListener("change", (e) => {
      if (e.target.value) document.getElementById("labEditor").value = e.target.value;
      e.target.value = "";
    });
    document.getElementById("labEditor").addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); runQuery(); }
    });

    populateExamples();
    renderChallenges();
  }

  function renderLabDbList() {
    const ul = document.getElementById("labDbList");
    ul.innerHTML = Object.values(window.SAMPLE_DATABASES).map(db => `
      <li data-db="${db.id}" class="${db.id === STATE.currentDb ? "active" : ""}">
        <span>${escapeHtml(db.name)}</span>
        <span class="count">${db.tables.length} tables</span>
      </li>
    `).join("");
    ul.querySelectorAll("li").forEach(li => {
      li.addEventListener("click", () => selectDb(li.getAttribute("data-db")));
    });
  }

  async function selectDb(id) {
    STATE.db = null;
    STATE.currentDb = id;
    try {
      const db = await getOrCreateDb(id);
      renderLabDbList();
      renderTableList(db);
      populateExamples();
      renderChallenges();
    } catch (e) {
      toast("Failed to load database: " + e.message);
    }
  }

  function renderTableList(db) {
    const ul = document.getElementById("labTableList");
    const res = db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;");
    const tables = (res[0]?.values || []).map(r => r[0]);
    ul.innerHTML = tables.map(t => {
      const cnt = db.exec(`SELECT COUNT(*) FROM ${t};`);
      const n = cnt[0]?.values[0][0];
      return `<li data-table="${t}"><span>${t}</span><span class="count">${n}</span></li>`;
    }).join("");
    ul.querySelectorAll("li").forEach(li => {
      li.addEventListener("click", () => {
        const t = li.getAttribute("data-table");
        document.getElementById("labEditor").value = `SELECT * FROM ${t} LIMIT 20;`;
        runQuery();
      });
    });
  }

  function populateExamples() {
    const sel = document.getElementById("labExample");
    if (!sel) return;
    const examples = {
      university: [
        ["Top 5 by GPA", "SELECT first_name, last_name, gpa\nFROM students\nORDER BY gpa DESC NULLS LAST, id\nLIMIT 5;"],
        ["Count per year", "SELECT year, COUNT(*) AS n\nFROM students GROUP BY year ORDER BY year;"],
        ["Each student's courses", "SELECT s.first_name, c.code, c.title\nFROM students s\nJOIN enrollments e ON e.student_id = s.id\nJOIN courses c ON c.id = e.course_id\nORDER BY s.last_name, c.code;"],
        ["Students with no enrollments", "SELECT s.*\nFROM students s\nLEFT JOIN enrollments e ON e.student_id = s.id\nWHERE e.id IS NULL;"],
        ["Class GPA", "SELECT AVG(gpa) AS class_avg, COUNT(gpa) AS reported, COUNT(*) AS total\nFROM students;"],
        ["Rank within year", "SELECT first_name, year, gpa,\n  RANK() OVER (PARTITION BY year ORDER BY gpa DESC) AS rank_in_year\nFROM students;"],
      ],
      ecommerce: [
        ["Revenue per month", "SELECT substr(created_at,1,7) AS month, SUM(total) AS revenue\nFROM orders\nWHERE status = 'paid'\nGROUP BY 1 ORDER BY 1;"],
        ["Top customers", "SELECT c.name, COUNT(o.id) AS orders, SUM(o.total) AS spent\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'\nGROUP BY c.id\nORDER BY spent DESC;"],
        ["Repeat buyers (2+)", "SELECT customer_id, COUNT(*) AS orders\nFROM orders\nWHERE status='paid'\nGROUP BY customer_id\nHAVING COUNT(*) >= 2;"],
        ["Running revenue", "SELECT created_at, total,\n  SUM(total) OVER (ORDER BY created_at) AS running\nFROM orders\nWHERE status='paid'\nORDER BY created_at;"],
      ],
      employees: [
        ["Every employee with manager", "SELECT e.name AS employee, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON m.id = e.manager_id\nORDER BY e.department_id;"],
        ["Dept avg salary", "SELECT d.name, AVG(e.salary) AS avg_salary, COUNT(*) AS n\nFROM employees e\nJOIN departments d ON d.id = e.department_id\nGROUP BY d.id, d.name;"],
        ["Top paid per dept", "SELECT * FROM (\n  SELECT e.*, RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS r\n  FROM employees e\n) t WHERE r = 1;"],
      ],
      blog: [
        ["Posts with tag counts", "SELECT p.title, COUNT(pt.tag_id) AS tags\nFROM posts p\nLEFT JOIN post_tags pt ON pt.post_id = p.id\nWHERE p.deleted_at IS NULL\nGROUP BY p.id, p.title\nORDER BY tags DESC;"],
        ["Most commented", "SELECT p.title, COUNT(c.id) AS comments\nFROM posts p\nLEFT JOIN comments c ON c.post_id = p.id\nGROUP BY p.id, p.title\nORDER BY comments DESC;"],
      ],
      banking: [
        ["Balances", "SELECT holder, balance FROM accounts ORDER BY balance DESC;"],
        ["Transaction history", "SELECT a.holder, t.kind, t.amount, t.occurred_at\nFROM transactions t\nJOIN accounts a ON a.id = t.account_id\nORDER BY t.occurred_at DESC;"],
      ],
    };
    const list = examples[STATE.currentDb] || [];
    sel.innerHTML = `<option value="">Example queries…</option>` + list.map(([label, code]) => `<option value="${escapeHtml(code).replace(/"/g, "&quot;")}">${escapeHtml(label)}</option>`).join("");
  }

  function renderChallenges() {
    const ul = document.getElementById("labChallengeList");
    if (!ul) return;
    const caps = window.CAPSTONES.filter(c => c.sampleDb === STATE.currentDb);
    if (caps.length === 0) {
      ul.innerHTML = `<li class="text-muted text-sm">No challenges tied to this DB.</li>`;
      return;
    }
    const challenges = caps[0].tasks.slice(0, 6);
    ul.innerHTML = challenges.map((t, i) => `<li title="${escapeHtml(t.q)}">${i+1}. ${escapeHtml(t.q)}</li>`).join("");
  }

  async function runQuery() {
    const status = document.getElementById("labStatus");
    const result = document.getElementById("labResult");
    const sql = document.getElementById("labEditor").value.trim();
    if (!sql) { result.innerHTML = ""; return; }
    status.textContent = "Running…";
    try {
      const db = await getOrCreateDb(STATE.currentDb);
      const t0 = performance.now();
      const out = db.exec(sql);
      const dt = Math.round(performance.now() - t0);
      status.textContent = `✓ ${dt} ms`;
      renderLabResult(result, out, dt);
    } catch (e) {
      status.textContent = "× error";
      result.innerHTML = `<div class="lab-error">${escapeHtml(String(e.message || e))}</div>`;
    }
  }

  function renderLabResult(container, out, dt) {
    if (!out || out.length === 0) {
      container.innerHTML = `<div class="lab-result-head">Success. No rows returned.</div>`;
      return;
    }
    const html = out.map(block => {
      const rows = block.values || [];
      return `
        <div>
          <div class="lab-result-head">
            <span>${rows.length} row${rows.length === 1 ? "" : "s"} · ${block.columns.length} column${block.columns.length === 1 ? "" : "s"}</span>
            <span class="text-muted">${dt} ms</span>
          </div>
          <div class="lab-result-body">
            <table class="sqltable">
              <thead><tr>${block.columns.map(c => `<th>${escapeHtml(c)}</th>`).join("")}</tr></thead>
              <tbody>${rows.slice(0, 500).map(r => `<tr>${r.map(v => v === null ? `<td class="null">NULL</td>` : `<td>${escapeHtml(String(v))}</td>`).join("")}</tr>`).join("")}</tbody>
            </table>
            ${rows.length > 500 ? `<div class="text-muted text-sm mt-2">Showing first 500 of ${rows.length} rows.</div>` : ""}
          </div>
        </div>
      `;
    }).join("");
    container.innerHTML = html;
  }

  function saveCurrentQuery() {
    const sql = document.getElementById("labEditor").value.trim();
    if (!sql) return;
    const name = prompt("Save query as:", "My query");
    if (!name) return;
    const saved = loadJSON("sql-lab-savedqueries", []);
    saved.push({ name, sql, db: STATE.currentDb, savedAt: new Date().toISOString() });
    saveJSON("sql-lab-savedqueries", saved);
    toast("Query saved");
  }

  // =====================================================================
  // NOTES
  // =====================================================================
  function renderNotes(main) {
    main.innerHTML = `
      <header class="mb-6">
        <div class="section-eyebrow">Smart notes</div>
        <h1 class="font-serif" style="font-weight:500">Your knowledge base</h1>
        <p class="text-muted">Capture what you learned, tag it, search it, export it.</p>
      </header>

      <div class="notes-toolbar">
        <button class="btn" id="newNoteBtn">＋ New note</button>
        <input id="notesSearch" placeholder="Search notes…" class="btn-ghost" style="padding:9px 14px; border-radius:8px; background:var(--surface); border:1px solid var(--border); color:var(--text); min-width:240px" />
        <select id="notesFilter" class="btn-ghost" style="padding:9px 14px; border-radius:8px; background:var(--surface); border:1px solid var(--border); color:var(--text)">
          <option value="">All tags</option>
          ${Array.from(new Set(STATE.notes.flatMap(n => n.tags || []))).map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join("")}
        </select>
        <button class="btn btn-ghost" id="exportNotesBtn">Export all (Markdown)</button>
      </div>

      <div class="notes-grid" id="notesGrid"></div>
    `;

    renderNoteGrid();
    document.getElementById("newNoteBtn").addEventListener("click", () => openNoteEditor({}));
    document.getElementById("notesSearch").addEventListener("input", renderNoteGrid);
    document.getElementById("notesFilter").addEventListener("change", renderNoteGrid);
    document.getElementById("exportNotesBtn").addEventListener("click", exportNotesMarkdown);
  }

  function renderNoteGrid() {
    const grid = document.getElementById("notesGrid");
    if (!grid) return;
    const q = (document.getElementById("notesSearch")?.value || "").toLowerCase();
    const tagFilter = document.getElementById("notesFilter")?.value || "";
    const filtered = STATE.notes.filter(n => {
      if (tagFilter && !(n.tags || []).includes(tagFilter)) return false;
      if (q && !(n.title + " " + (n.body || "") + " " + (n.tags || []).join(" ")).toLowerCase().includes(q)) return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="card text-muted">No notes yet. Press 'New note' above or click '+ Add note' inside any lesson.</div>`;
      return;
    }

    grid.innerHTML = filtered.map(n => `
      <div class="note-card" data-id="${n.id}">
        <div class="note-card-head">
          <div class="note-card-title">${escapeHtml(n.title)}</div>
          <div class="flex gap-2">
            <button class="codeblock-btn edit-note" data-id="${n.id}">Edit</button>
            <button class="codeblock-btn del-note" data-id="${n.id}">Delete</button>
          </div>
        </div>
        <div class="note-card-body">${escapeHtml(n.body || "")}</div>
        <div class="note-card-foot">
          ${(n.tags || []).map(t => `<span class="note-tag">${escapeHtml(t)}</span>`).join("")}
          ${n.lessonId ? `<a href="#/lesson/${findSectionForLesson(n.lessonId)}/${n.lessonId}" style="color:var(--brand-3); margin-left:auto">↗ ${escapeHtml(n.lessonTitle || "lesson")}</a>` : ""}
        </div>
      </div>
    `).join("");

    grid.querySelectorAll(".edit-note").forEach(b => b.addEventListener("click", () => {
      const id = b.getAttribute("data-id");
      const n = STATE.notes.find(x => x.id === id);
      openNoteEditor(n);
    }));
    grid.querySelectorAll(".del-note").forEach(b => b.addEventListener("click", () => {
      const id = b.getAttribute("data-id");
      if (!confirm("Delete this note?")) return;
      STATE.notes = STATE.notes.filter(n => n.id !== id);
      saveJSON("sql-lab-notes", STATE.notes);
      renderNoteGrid();
    }));
  }

  function findSectionForLesson(lessonId) {
    const idx = LESSON_INDEX.find(x => x.id === lessonId);
    return idx ? idx.sectionId : "";
  }

  function openNoteEditor(note) {
    const isEdit = !!(note && note.id);
    const data = isEdit ? note : { id: String(Date.now()), title: "", body: "", tags: [], lessonId: note?.lessonId || null, lessonTitle: note?.lessonTitle || null };

    const modal = document.createElement("div");
    modal.className = "note-editor-modal";
    modal.innerHTML = `
      <div class="note-editor">
        <h3>${isEdit ? "Edit note" : "New note"}</h3>
        <label>Title <input id="neTitle" value="${escapeHtml(data.title)}" placeholder="A short title" /></label>
        <label>Body <textarea id="neBody" placeholder="Markdown-ish; use **bold** and \`code\`">${escapeHtml(data.body || "")}</textarea></label>
        <label>Tags (comma-separated) <input id="neTags" value="${(data.tags || []).map(escapeHtml).join(", ")}" placeholder="joins, windows, must-remember" /></label>
        ${data.lessonTitle ? `<div class="text-muted text-sm mt-2">Linked to lesson: <strong>${escapeHtml(data.lessonTitle)}</strong></div>` : ""}
        <div class="flex gap-2 mt-4" style="justify-content:flex-end">
          <button class="btn btn-ghost" id="neCancel">Cancel</button>
          <button class="btn" id="neSave">Save</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector("#neCancel").addEventListener("click", () => modal.remove());
    modal.querySelector("#neSave").addEventListener("click", () => {
      data.title = modal.querySelector("#neTitle").value.trim() || "(untitled)";
      data.body = modal.querySelector("#neBody").value;
      data.tags = modal.querySelector("#neTags").value.split(",").map(s => s.trim()).filter(Boolean);
      data.updatedAt = new Date().toISOString();
      if (isEdit) {
        const i = STATE.notes.findIndex(n => n.id === data.id);
        STATE.notes[i] = data;
      } else {
        STATE.notes.unshift(data);
      }
      saveJSON("sql-lab-notes", STATE.notes);
      modal.remove();
      toast(isEdit ? "Note updated" : "Note saved");
      if (currentRoute().parts[0] === "notes") renderNoteGrid();
    });
  }

  function exportNotesMarkdown() {
    const md = STATE.notes.map(n => `# ${n.title}\n\n${n.body || ""}\n\n${(n.tags || []).map(t => `#${t}`).join(" ")}\n`).join("\n---\n\n");
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sql-mastery-notes.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  // =====================================================================
  // QUIZZES
  // =====================================================================
  function renderQuizHub(main, id) {
    if (id) return renderQuiz(main, id);
    const sections = window.QUIZ_BANK.sections;
    main.innerHTML = `
      <header class="mb-6">
        <div class="section-eyebrow">Quizzes &amp; Assessments</div>
        <h1 class="font-serif" style="font-weight:500">Test your understanding</h1>
        <p class="text-muted">Section tests reinforce each area. The final exam spans the whole curriculum.</p>
      </header>
      <div class="grid grid-2">
        ${Object.entries(sections).map(([key, q]) => `
          <a href="#/quiz/${key}" class="card card-hover">
            <div class="card-title">${escapeHtml(q.title)}</div>
            <div class="card-sub mt-2">${escapeHtml(q.description)}</div>
            <div class="mt-4 text-xs text-muted">${q.questions.length} questions · ~${q.timeLimit} min</div>
          </a>
        `).join("")}
      </div>
    `;
  }

  function renderQuiz(main, id) {
    const q = window.QUIZ_BANK.sections[id];
    if (!q) return renderNotFound(main);

    main.innerHTML = `
      <div class="breadcrumb"><a href="#/quiz">Quizzes</a> <span class="sep">/</span> <span>${escapeHtml(q.title)}</span></div>
      <header class="mb-6">
        <h1 class="lesson-title">${escapeHtml(q.title)}</h1>
        <p class="text-muted">${escapeHtml(q.description)}</p>
      </header>

      <div id="quizRunner">
        ${q.questions.map((question, i) => `
          <div class="quiz-block" data-idx="${i}" data-answer="${question.answer}">
            <div class="quiz-q-label">Question ${i + 1} of ${q.questions.length}</div>
            <div class="quiz-q">${escapeHtml(question.q)}</div>
            <div class="quiz-options">
              ${question.options.map((opt, oi) => `
                <button class="quiz-option" data-idx="${oi}">
                  <span class="quiz-option-letter">${String.fromCharCode(65 + oi)}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>
              `).join("")}
            </div>
            <div class="quiz-feedback hidden"></div>
          </div>
        `).join("")}
      </div>

      <div class="card mt-6" id="quizScore" style="display:none">
        <div class="card-title">Results</div>
        <div id="quizScoreBody" class="mt-2"></div>
        <button class="btn mt-4" id="quizRetry">Try again</button>
      </div>

      <button class="btn btn-lg mt-6" id="quizSubmit">Submit quiz</button>
    `;

    bindQuizInteractions();

    document.getElementById("quizSubmit").addEventListener("click", () => {
      let correct = 0;
      document.querySelectorAll("#quizRunner .quiz-block").forEach(block => {
        const selected = block.querySelector(".quiz-option.selected") || block.querySelector(".quiz-option.correct");
        const correctIdx = parseInt(block.getAttribute("data-answer"));
        const chosen = selected ? parseInt(selected.getAttribute("data-idx")) : -1;
        if (chosen === correctIdx) correct++;
      });
      const pct = Math.round((correct / q.questions.length) * 100);
      const grade = pct >= 85 ? "Mastery" : pct >= 70 ? "Solid" : pct >= 50 ? "Developing" : "Review needed";
      const scoreBox = document.getElementById("quizScore");
      scoreBox.style.display = "block";
      document.getElementById("quizScoreBody").innerHTML = `
        <div><strong>${correct} / ${q.questions.length}</strong> correct · <strong>${pct}%</strong></div>
        <div class="text-muted mt-2">Grade: <strong>${grade}</strong></div>
        ${pct < 85 ? `<div class="mt-2 text-muted">Review the marked questions above. You can retake this quiz anytime.</div>` : `<div class="mt-2 text-muted">Great work.</div>`}
      `;
      scoreBox.scrollIntoView({ behavior: "smooth" });
    });
    document.getElementById("quizRetry").addEventListener("click", () => render());
  }

  // =====================================================================
  // CAPSTONES
  // =====================================================================
  function renderCapstones(main, id) {
    if (id) return renderCapstoneDetail(main, id);
    main.innerHTML = `
      <header class="mb-6">
        <div class="section-eyebrow">Capstones</div>
        <h1 class="font-serif" style="font-weight:500">Build what you've learned</h1>
        <p class="text-muted">Eight end-to-end projects. Schema design, queries, challenges.</p>
      </header>
      <div class="grid grid-2">
        ${window.CAPSTONES.map(c => `
          <a href="#/capstones/${c.id}" class="card card-hover">
            <div class="flex gap-2 mb-2"><span class="badge badge-${c.difficulty}">${c.difficulty}</span>${c.sampleDb ? `<span class="badge">DB: ${c.sampleDb}</span>` : ""}</div>
            <div class="card-title">${escapeHtml(c.title)}</div>
            <div class="card-sub mt-2">${escapeHtml(c.description)}</div>
            <div class="mt-4 text-xs text-muted">${c.tasks.length} practice tasks · ${c.challenges.length} challenges</div>
          </a>
        `).join("")}
      </div>
    `;
  }

  function renderCapstoneDetail(main, id) {
    const c = window.CAPSTONES.find(x => x.id === id);
    if (!c) return renderNotFound(main);
    main.innerHTML = `
      <div class="breadcrumb"><a href="#/capstones">Capstones</a> <span class="sep">/</span> <span>${escapeHtml(c.title)}</span></div>
      <header class="mb-6">
        <h1 class="lesson-title">${escapeHtml(c.title)}</h1>
        <div class="flex gap-2 mt-2">
          <span class="badge badge-${c.difficulty}">${c.difficulty}</span>
          ${c.sampleDb ? `<span class="badge">Sample DB: ${c.sampleDb}</span>` : ""}
        </div>
        <p class="text-muted mt-4">${escapeHtml(c.description)}</p>
      </header>

      <h3 class="font-serif">Objectives</h3>
      <ul>${c.objectives.map(o => `<li>${escapeHtml(o)}</li>`).join("")}</ul>

      <h3 class="font-serif mt-6">Practice tasks</h3>
      <ol>${c.tasks.map(t => `<li>${escapeHtml(t.q)}</li>`).join("")}</ol>

      <h3 class="font-serif mt-6">Challenges</h3>
      <ul>${c.challenges.map(ch => `<li>${escapeHtml(ch)}</li>`).join("")}</ul>

      ${c.sampleDb ? `<div class="mt-6"><a href="#/lab" class="btn" onclick="sessionStorage.setItem('sql-lab-prefill','-- ${escapeHtml(c.title)}\\n-- Begin here:\\nSELECT * FROM sqlite_master WHERE type=\\'table\\';')">Open Practice Lab with ${c.sampleDb} →</a></div>` : ""}
    `;
  }

  // =====================================================================
  // RESOURCES
  // =====================================================================
  function renderResources(main) {
    const R = window.RESOURCES;
    main.innerHTML = `
      <header class="mb-6">
        <div class="section-eyebrow">Resource hub</div>
        <h1 class="font-serif" style="font-weight:500">Documentation, tutorials, tools</h1>
        <p class="text-muted">Curated external resources to extend your learning.</p>
      </header>

      ${renderResourceGroup("Official documentation", R.docs)}
      ${renderResourceGroup("Tutorials", R.tutorials)}
      ${renderResourceGroup("Videos", R.videos)}
      ${renderResourceGroup("Interview practice", R.interviews)}
      ${renderResourceGroup("Cheat sheets", R.cheatsheets)}
      ${renderResourceGroup("Tools", R.tools)}

      <section class="section">
        <div class="section-eyebrow">Glossary</div>
        <h2>Every term in one place</h2>
        <div class="grid grid-2 mt-4">
          ${Object.values(window.GLOSSARY).map(g => `
            <div class="card">
              <div class="card-title">${escapeHtml(g.term)}</div>
              <div class="card-sub mt-2">${escapeHtml(g.body)}</div>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  function renderResourceGroup(title, items) {
    return `<section class="section">
      <div class="section-eyebrow">${escapeHtml(title)}</div>
      <div class="grid grid-2 mt-4">
        ${items.map(r => `
          <a href="${escapeHtml(r.url)}" target="_blank" rel="noopener" class="card card-hover">
            <div class="card-title">${escapeHtml(r.name)} <span style="color:var(--brand-3)">↗</span></div>
            <div class="card-sub mt-2">${escapeHtml(r.description)}</div>
          </a>
        `).join("")}
      </div>
    </section>`;
  }

  // =====================================================================
  // NOT FOUND
  // =====================================================================
  function renderNotFound(main) {
    main.innerHTML = `<div class="card" style="text-align:center; padding:48px">
      <h2 class="font-serif">404 — Not found</h2>
      <p class="text-muted mt-2">That route doesn't exist.</p>
      <a href="#/" class="btn mt-4">Go home</a>
    </div>`;
  }

  // =====================================================================
  // COMMAND PALETTE / SEARCH
  // =====================================================================
  const paletteEl = document.getElementById("palette");
  const paletteInput = document.getElementById("paletteInput");
  const paletteResults = document.getElementById("paletteResults");
  let paletteActiveIdx = 0;
  let paletteItems = [];

  document.getElementById("searchBtn").addEventListener("click", openPalette);
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); openPalette(); }
    if (e.key === "Escape") closePalette();
  });
  paletteEl.querySelector(".palette-backdrop").addEventListener("click", closePalette);

  function openPalette() {
    paletteEl.classList.remove("hidden");
    paletteInput.value = "";
    paletteInput.focus();
    updatePaletteResults("");
  }
  function closePalette() { paletteEl.classList.add("hidden"); }

  paletteInput.addEventListener("input", (e) => updatePaletteResults(e.target.value));
  paletteInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); paletteActiveIdx = Math.min(paletteItems.length - 1, paletteActiveIdx + 1); renderPaletteList(); }
    if (e.key === "ArrowUp") { e.preventDefault(); paletteActiveIdx = Math.max(0, paletteActiveIdx - 1); renderPaletteList(); }
    if (e.key === "Enter") {
      const it = paletteItems[paletteActiveIdx];
      if (it) { closePalette(); navigate(it.path); }
    }
  });

  function updatePaletteResults(q) {
    q = q.toLowerCase();
    const items = [];
    // Lessons
    LESSON_INDEX.forEach(li => {
      const hay = (li.lesson.title + " " + li.lesson.objective + " " + (li.lesson.bigIdea || "")).toLowerCase();
      if (!q || hay.includes(q)) {
        items.push({ group: "Lesson", label: li.lesson.title, path: `/lesson/${li.sectionId}/${li.id}`, pathLabel: li.sectionTitle });
      }
    });
    // Glossary
    Object.values(window.GLOSSARY).forEach(g => {
      const hay = (g.term + " " + g.body).toLowerCase();
      if (!q || hay.includes(q)) items.push({ group: "Glossary", label: g.term, path: "/resources", pathLabel: "Glossary" });
    });
    // Capstones
    window.CAPSTONES.forEach(c => {
      if (!q || (c.title + c.description).toLowerCase().includes(q)) items.push({ group: "Capstone", label: c.title, path: `/capstones/${c.id}`, pathLabel: "Capstone" });
    });
    // Quick commands
    if (!q || "practice lab".includes(q)) items.unshift({ group: "Go to", label: "Practice Lab", path: "/lab", pathLabel: "" });
    if (!q || "curriculum".includes(q)) items.unshift({ group: "Go to", label: "Curriculum", path: "/curriculum", pathLabel: "" });
    if (!q || "notes".includes(q)) items.unshift({ group: "Go to", label: "Notes", path: "/notes", pathLabel: "" });
    if (!q || "quiz".includes(q)) items.unshift({ group: "Go to", label: "Quizzes", path: "/quiz", pathLabel: "" });
    paletteItems = items.slice(0, 40);
    paletteActiveIdx = 0;
    renderPaletteList();
  }

  function renderPaletteList() {
    if (paletteItems.length === 0) { paletteResults.innerHTML = `<div class="palette-item text-muted">No results.</div>`; return; }
    let lastGroup = "";
    let html = "";
    paletteItems.forEach((it, i) => {
      if (it.group !== lastGroup) {
        html += `<div class="palette-group-label">${escapeHtml(it.group)}</div>`;
        lastGroup = it.group;
      }
      html += `<div class="palette-item ${i === paletteActiveIdx ? "active" : ""}" data-idx="${i}">
        <span>${escapeHtml(it.label)}</span>
        <span class="path">${escapeHtml(it.pathLabel)}</span>
      </div>`;
    });
    paletteResults.innerHTML = html;
    paletteResults.querySelectorAll(".palette-item").forEach(el => {
      el.addEventListener("mouseenter", () => { paletteActiveIdx = parseInt(el.getAttribute("data-idx")); renderPaletteList(); });
      el.addEventListener("click", () => { const i = parseInt(el.getAttribute("data-idx")); const it = paletteItems[i]; if (it) { closePalette(); navigate(it.path); } });
    });
  }

  // =====================================================================
  // TOASTS
  // =====================================================================
  function toast(message) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    document.getElementById("toasts").appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }

  // =====================================================================
  // UTIL
  // =====================================================================
  function escapeHtml(s) {
    if (s === null || s === undefined) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

})();
