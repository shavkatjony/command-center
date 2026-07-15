/* =====================================================================
   SECTION 9 — REAL-WORLD BACKEND SQL
   APIs, ORMs, N+1, injection, pagination, soft delete, auditing
   ===================================================================== */
window.SECTION_BACKEND = {
  id: "backend",
  index: 9,
  title: "Real-World Backend SQL",
  subtitle: "SQL inside APIs, ORMs, and production systems",
  blurb: "How SQL actually shows up in your job: through ORMs, APIs, pagination, audit tables, and the patterns that keep a production database healthy.",
  difficulty: "advanced",
  time: "5–6 hours",
  icon: "server",
  prerequisites: ["advanced", "design"],
  keyConcepts: ["ORM", "N+1", "Prepared statements", "Pagination", "Soft delete", "Audit"],

  lessons: [
    {
      id: "api-patterns",
      title: "SQL in APIs — Read and Write Patterns",
      slug: "api-patterns",
      difficulty: "advanced",
      time: "12 min",
      objective: "See how backend APIs translate HTTP requests into SQL.",
      bigIdea: "Every API endpoint usually maps to a small set of SQL patterns: get-by-id, list-with-filter, create-one, update-one, search.",
      content: [
        { type: "h3", text: "The canonical API-to-SQL patterns" },
        { type: "table", headers: ["HTTP", "Purpose", "SQL"], rows: [
          ["GET /users/42", "Get one", "SELECT … FROM users WHERE id = $1"],
          ["GET /users?country=DE", "List with filter", "SELECT … FROM users WHERE country = $1 ORDER BY id LIMIT 50"],
          ["POST /users", "Create one", "INSERT INTO users (…) VALUES (…) RETURNING id"],
          ["PATCH /users/42", "Update one", "UPDATE users SET … WHERE id = $1 RETURNING …"],
          ["DELETE /users/42", "Delete / soft delete", "UPDATE users SET deleted_at = NOW() WHERE id = $1"],
          ["GET /users/42/orders", "Nested resource", "SELECT … FROM orders WHERE user_id = $1 ORDER BY created_at DESC"],
        ]},

        { type: "h3", text: "Safety rules" },
        { type: "ol", items: [
          "Validate input types and ranges.",
          "Use parameterized queries only.",
          "Apply authorization filters in SQL: `WHERE user_id = $currentUser` for row-level ownership.",
          "Cap list sizes (LIMIT) — never `SELECT *` without a bound.",
          "Soft delete unless requirements say otherwise.",
        ]},

        { type: "h3", text: "Transactions in endpoints" },
        { type: "p", text: "Any endpoint that modifies 2+ related rows needs a transaction. Place order + decrement inventory + write audit log? All three, or none." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Most API endpoints map to a small set of SQL patterns.",
          "Parameterize everything; cap list sizes; filter by ownership.",
          "Wrap multi-step writes in transactions."
        ]},
      ]
    },

    {
      id: "orms-and-sql",
      title: "ORMs and Raw SQL — When to Use Which",
      slug: "orms-and-sql",
      difficulty: "advanced",
      time: "12 min",
      objective: "Decide when the ORM is the right tool and when to drop to SQL.",
      bigIdea: "ORMs are great for simple CRUD. For complex queries, reports, and performance-critical paths, write SQL.",
      content: [
        { type: "h3", text: "What ORMs do well" },
        { type: "ul", items: [
          "Simple CRUD — find, create, update, delete by primary key.",
          "Map rows to objects your code already uses.",
          "Handle boilerplate (connection pooling, parameter binding).",
          "Migrations (schema versioning)."
        ]},

        { type: "h3", text: "Where ORMs struggle" },
        { type: "ul", items: [
          "Multi-table joins with aggregation.",
          "Window functions, CTEs, set operations.",
          "Bulk operations (a million-row update).",
          "Exact performance tuning."
        ]},

        { type: "h3", text: "Hybrid approach (recommended)" },
        { type: "p", text: "Use ORM for the 80% of simple queries; drop to raw SQL (parameterized!) for the 20% that require precision or performance. Most ORMs expose raw query escape hatches exactly for this." },
        { type: "code", lang: "js", code: "// Prisma\nconst rows = await prisma.$queryRaw`\n  SELECT date_trunc('week', created_at) AS week,\n         SUM(total) AS revenue\n  FROM orders\n  WHERE status = 'paid' AND created_at >= ${start}\n  GROUP BY 1 ORDER BY 1;\n`;" },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "ORMs: great for CRUD and rapid development.",
          "Raw SQL: necessary for reports, analytics, bulk ops.",
          "Mix freely — use each for what it does best."
        ]},
      ]
    },

    {
      id: "n-plus-one",
      title: "The N+1 Problem",
      slug: "n-plus-one",
      difficulty: "intermediate",
      time: "10 min",
      objective: "Recognize, measure, and eliminate N+1 queries.",
      bigIdea: "N+1 means 1 query to fetch the parents, N queries to fetch each child. The fix is usually a single JOIN or a batched IN query.",
      content: [
        { type: "h3", text: "The symptom" },
        { type: "code", lang: "js", code: "// BAD — 1 + N queries\nconst users = await db.query(\"SELECT * FROM users LIMIT 100\");\nfor (const u of users) {\n  u.orders = await db.query(\"SELECT * FROM orders WHERE user_id = $1\", [u.id]);\n}" },
        { type: "p", text: "One query to get 100 users, then 100 queries to get each user's orders. 101 round trips to the DB." },

        { type: "h3", text: "The fix — JOIN once" },
        { type: "code", lang: "sql", code: "SELECT u.id, u.name, o.id AS order_id, o.total\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id\nLIMIT 100;" },

        { type: "h3", text: "The fix — IN batch" },
        { type: "code", lang: "js", code: "const users = await db.query(\"SELECT * FROM users LIMIT 100\");\nconst ids = users.map(u => u.id);\nconst orders = await db.query(\n  \"SELECT * FROM orders WHERE user_id = ANY($1)\", [ids]\n);\n// Then group in JS." },

        { type: "h3", text: "How to detect N+1" },
        { type: "ul", items: [
          "Enable query logging in dev; count queries per request.",
          "Tracing tools (DataDog, New Relic) flag repeated queries.",
          "ORM-specific detectors (e.g., `bullet` for Rails, `strict_joins` in Django).",
        ]},

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "You render a page with 100 posts and each post's author. Your page emits 101 SQL queries. What is this called?",
          options: ["A CROSS JOIN", "The N+1 problem", "A deadlock", "A cache miss"],
          answer: 1,
          explain: "Classic N+1. Fix with a JOIN or a batched IN query."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "N+1 = 1 parent query + N child queries.",
          "Fix with a JOIN or batched IN.",
          "Profile for repeated queries per request."
        ]},
      ]
    },

    {
      id: "sql-injection",
      title: "SQL Injection — The Unforgivable Bug",
      slug: "sql-injection",
      difficulty: "advanced",
      time: "12 min",
      objective: "Understand injection, why parameterization fixes it, and edge cases where developers still get it wrong.",
      bigIdea: "If user input touches SQL text, you're vulnerable. Parameterize every input, every time. There are no exceptions.",
      content: [
        { type: "h3", text: "The vulnerability" },
        { type: "code", lang: "js", code: "// attacker passes email = \"' OR '1'='1\"\nconst q = \"SELECT * FROM users WHERE email = '\" + email + \"'\";\n// Expands to: SELECT * FROM users WHERE email = '' OR '1'='1'\n// Returns every user. Game over." },

        { type: "h3", text: "Worse attacks" },
        { type: "ul", items: [
          "**Authentication bypass** — like above.",
          "**Data exfiltration** — UNION SELECT to dump arbitrary tables.",
          "**Data modification** — semicolon-attack: `; DROP TABLE users; --`.",
          "**Blind injection** — time-based probes infer data one bit at a time."
        ]},

        { type: "h3", text: "The fix — parameterize" },
        { type: "code", lang: "js", code: "// Node-postgres\nconst q = \"SELECT * FROM users WHERE email = $1\";\nawait db.query(q, [email]);   // email is sent as a value, never as SQL text" },
        { type: "p", text: "The database receives the SQL text once (cached, compiled) and the values separately. No concatenation. No injection." },

        { type: "h3", text: "Common mistakes" },
        { type: "callout", kind: "danger", title: "Building a WHERE clause dynamically",
          body: "`buildQuery({name})` that concatenates column names is still dangerous. Column names, ORDER BY columns, and table names cannot be parameterized — you must use an allow-list." },
        { type: "code", lang: "js", code: "const ALLOWED_SORT = ['created_at', 'email', 'name'];\nif (!ALLOWED_SORT.includes(sortColumn)) throw new Error('bad sort');\nconst q = `SELECT * FROM users ORDER BY ${sortColumn} LIMIT 50`;" },

        { type: "h3", text: "What to never do" },
        { type: "ul", items: [
          "**Never** build SQL with string concatenation.",
          "**Never** trust 'sanitization' — escaping by hand is a losing game.",
          "**Never** pass user input to stored procedure names or dynamic SQL.",
          "**Never** disable prepared statements 'for performance.'"
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "SQL injection remains OWASP top 10.",
          "Parameterize every user value.",
          "Use allow-lists for column/table names in dynamic queries.",
          "Defense-in-depth: least-privilege DB user, WAF, tests."
        ]},
      ]
    },

    {
      id: "pagination",
      title: "Pagination — Offset vs Keyset",
      slug: "pagination",
      difficulty: "advanced",
      time: "12 min",
      objective: "Know when OFFSET is fine and when you must switch to keyset.",
      bigIdea: "OFFSET is simple but gets slow deep in the list. Keyset pagination is O(log n) at any depth.",
      content: [
        { type: "h3", text: "Offset pagination" },
        { type: "code", lang: "sql", code: "SELECT * FROM posts\nORDER BY created_at DESC, id DESC\nLIMIT 20 OFFSET 40;   -- page 3" },
        { type: "ul", items: [
          "Simple, familiar.",
          "Slow as the offset grows — the DB still must compute and discard 40 rows.",
          "Inconsistent under concurrent inserts (rows shift)."
        ]},

        { type: "h3", text: "Keyset pagination" },
        { type: "code", lang: "sql", code: "-- First page\nSELECT * FROM posts\nORDER BY created_at DESC, id DESC\nLIMIT 20;\n\n-- Next page: pass back the last row's (created_at, id)\nSELECT * FROM posts\nWHERE (created_at, id) < ($last_created_at, $last_id)\nORDER BY created_at DESC, id DESC\nLIMIT 20;" },
        { type: "ul", items: [
          "Uses the index — O(log n) per page, no matter the depth.",
          "Stable under concurrent inserts.",
          "Requires a deterministic ORDER BY with a unique tiebreaker (like `id`).",
          "No arbitrary 'jump to page 17' — pagination is sequential."
        ]},

        { type: "h3", text: "When to use which" },
        { type: "table", headers: ["Case", "Choice"], rows: [
          ["Admin UI, small data", "OFFSET is fine"],
          ["User-facing feed, large data", "Keyset"],
          ["Need 'go to page N'", "OFFSET"],
          ["Need stability and speed at depth", "Keyset"],
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "OFFSET slows down deep in the list.",
          "Keyset uses the index and stays fast.",
          "Pick based on product requirements, not habit."
        ]},
      ]
    },

    {
      id: "soft-delete-audit",
      title: "Soft Delete, History, and Audit Tables",
      slug: "soft-delete-audit",
      difficulty: "advanced",
      time: "12 min",
      objective: "Build durable audit trails and use soft delete wisely.",
      bigIdea: "In production, 'deleted' usually means 'hidden.' Record who did what and when.",
      content: [
        { type: "h3", text: "Soft delete pattern" },
        { type: "code", lang: "sql", code: "-- Schema\nALTER TABLE users ADD COLUMN deleted_at TIMESTAMPTZ;\nCREATE INDEX idx_users_live ON users(id) WHERE deleted_at IS NULL;\n\n-- Delete\nUPDATE users SET deleted_at = NOW() WHERE id = 42;\n\n-- Queries\nSELECT * FROM users WHERE deleted_at IS NULL;" },
        { type: "callout", kind: "warn", title: "Unique constraints and soft delete clash",
          body: "`email` UNIQUE blocks a new user with the email of a soft-deleted one. Solutions: composite unique with deleted_at, or partial unique index `WHERE deleted_at IS NULL` (Postgres)." },

        { type: "h3", text: "Audit columns" },
        { type: "code", lang: "sql", code: "CREATE TABLE orders (\n  id          SERIAL PRIMARY KEY,\n  ...,\n  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n  created_by  INTEGER REFERENCES users(id),\n  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n  updated_by  INTEGER REFERENCES users(id)\n);" },

        { type: "h3", text: "History tables" },
        { type: "p", text: "For sensitive or regulated data, keep a full history — not just the latest row. One row per version." },
        { type: "code", lang: "sql", code: "CREATE TABLE users_history (\n  history_id   SERIAL PRIMARY KEY,\n  id           INTEGER NOT NULL,\n  name         TEXT,\n  email        TEXT,\n  changed_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n  changed_by   INTEGER,\n  change_type  TEXT  -- 'INSERT', 'UPDATE', 'DELETE'\n);" },

        { type: "h3", text: "Compliance: soft delete + scheduled purge" },
        { type: "callout", kind: "rule", title: "GDPR and similar require real deletion",
          body: "Soft delete is not 'forgetting' per GDPR. Schedule a hard purge job for rows beyond retention (e.g., 30 days after soft delete). Keep audit logs but minimize PII in them." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Soft delete by default in user-facing systems.",
          "Audit columns (`created_at`, `updated_at`, `created_by`) everywhere it matters.",
          "History tables for sensitive entities.",
          "Pair soft delete with a retention purge to comply with privacy law."
        ]},
      ]
    },
  ]
};
