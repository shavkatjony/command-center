/* =====================================================================
   SECTION 10 — PROFESSIONAL MASTERY
   Performance tuning, anti-patterns, migrations, interviews
   ===================================================================== */
window.SECTION_MASTERY = {
  id: "mastery",
  index: 10,
  title: "Professional Mastery",
  subtitle: "Performance tuning, migrations, interviews, production",
  blurb: "The final stretch. Think like a database engineer. Read execution plans, fix production incidents, pass interviews.",
  difficulty: "advanced",
  time: "6–8 hours",
  icon: "trophy",
  prerequisites: ["backend"],
  keyConcepts: ["EXPLAIN", "Anti-patterns", "Migrations", "Backup", "Interviews"],

  lessons: [
    {
      id: "reading-plans",
      title: "Reading Execution Plans",
      slug: "reading-plans",
      difficulty: "advanced",
      time: "18 min",
      objective: "Read an EXPLAIN output and identify what the engine is actually doing.",
      bigIdea: "An execution plan is the database's confession of what it's about to do. Learn to read it and you debug any slow query.",
      content: [
        { type: "h3", text: "EXPLAIN anatomy (PostgreSQL)" },
        { type: "code", lang: "text", code: "Nested Loop  (cost=0.42..18.47 rows=1 width=64) (actual time=0.035..0.036 rows=1 loops=1)\n  -> Index Scan using idx_users_email on users u  (cost=0.28..8.29 rows=1 width=40)\n       Index Cond: (email = 'x@y.com'::text)\n  -> Index Scan using orders_pkey on orders o  (cost=0.14..10.17 rows=1 width=24)\n       Index Cond: (user_id = u.id)\nPlanning Time: 0.15 ms\nExecution Time: 0.08 ms" },

        { type: "h3", text: "Key things to look at" },
        { type: "ul", items: [
          "**Scan type** — Seq Scan (reads everything) vs Index Scan vs Bitmap Heap Scan.",
          "**Rows estimated vs actual** — wildly off = stale stats or bad cardinality assumptions.",
          "**Cost** — relative; compare plans, not absolute numbers.",
          "**Join algorithm** — Nested Loop (good for small inner), Hash Join (medium to large), Merge Join (both pre-sorted).",
          "**Filter vs Index Cond** — an Index Cond is served by the index; a Filter applied after reading many rows is a smell."
        ]},

        { type: "h3", text: "Warning signs" },
        { type: "table", headers: ["Red flag", "Meaning"], rows: [
          ["Seq Scan on big table with WHERE", "Missing or unused index"],
          ["Estimated rows wildly off from actual", "Stale stats — run ANALYZE"],
          ["Nested Loop over 10M × 10M", "Hash Join would be better — DB chose poorly"],
          ["Sort + Limit 10 after 1M row scan", "Missing index to satisfy ORDER BY"],
          ["Filter removing 99% of rows", "Predicate can't use index — rewrite"],
        ]},

        { type: "h3", text: "EXPLAIN visualization" },
        { type: "p", text: "Tools like PEV (Postgres Explain Visualizer), `pg_flame`, or Metis render plans graphically. Great for complex queries. For interview prep, you should still read the raw output." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "EXPLAIN shows what the engine will do.",
          "Look for scans on big tables, estimation errors, and surprising joins.",
          "Use visualization for complex plans; read text for small ones."
        ]},
      ]
    },

    {
      id: "anti-patterns",
      title: "Anti-Patterns — Red Flags in SQL",
      slug: "anti-patterns",
      difficulty: "advanced",
      time: "14 min",
      objective: "Recognize common anti-patterns so you don't write them and can spot them in reviews.",
      bigIdea: "Professionals recognize anti-patterns on sight. Here's the canonical list.",
      content: [
        { type: "h3", text: "The top offenders" },
        { type: "ol", items: [
          "**SELECT *** in production.",
          "**No WHERE on UPDATE/DELETE.**",
          "**Function wrapping a filtered column** (kills index use).",
          "**Leading wildcard in LIKE** (`'%word'`).",
          "**OR across different columns** without a combined index.",
          "**OFFSET-pagination past 1000 rows.**",
          "**COUNT(*) on giant tables** for 'live' UI counters.",
          "**Correlated subquery in SELECT when a JOIN would do.**",
          "**DISTINCT used to silence a join duplication bug.**",
          "**Comma-separated list columns** (denormalized lists).",
          "**Over-indexing** (every column has its own index; writes suffer).",
          "**Hard-coded configuration in the DB** (use a settings table, not magic columns).",
        ]},

        { type: "h3", text: "Examples" },
        { type: "ba",
          left: { title: "BAD — function wraps column", code: "WHERE LOWER(email) = 'x@y.com'" },
          right: { title: "BETTER — functional index", code: "CREATE INDEX idx_low_email ON u(LOWER(email));\nWHERE LOWER(email) = 'x@y.com'" }},
        { type: "ba",
          left: { title: "BAD — leading wildcard", code: "WHERE email LIKE '%@uni.edu'" },
          right: { title: "BETTER — trigram index or rewrite", code: "-- Postgres: pg_trgm\nCREATE INDEX idx_email_trgm ON u USING gin(email gin_trgm_ops);" }},
        { type: "ba",
          left: { title: "BAD — DISTINCT covers a bug", code: "SELECT DISTINCT u.id FROM u\nJOIN o ON o.user_id = u.id;" },
          right: { title: "BETTER — EXISTS", code: "SELECT u.id FROM u\nWHERE EXISTS (SELECT 1 FROM o WHERE o.user_id = u.id);" }},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Memorize the anti-patterns — they're everywhere.",
          "Code reviewers: grep for them before wasting a meeting.",
        ]},
      ]
    },

    {
      id: "migrations",
      title: "Migrations — Evolving Schemas Safely",
      slug: "migrations",
      difficulty: "advanced",
      time: "14 min",
      objective: "Apply schema changes in production without downtime or data loss.",
      bigIdea: "Safe migrations are backwards-compatible, reviewable, reversible, and small.",
      content: [
        { type: "h3", text: "Zero-downtime principles" },
        { type: "ol", items: [
          "**Additive first.** Add column NULLable first. Deploy. Backfill. Only then make NOT NULL.",
          "**Never lock hot tables for long.** Avoid ALTER TABLE operations that rewrite the table during peak hours.",
          "**Dual-write / dual-read.** When renaming, write to both old and new columns for a window; switch reads; then drop the old column.",
          "**Use migration tools.** `sqitch`, `flyway`, `alembic`, `knex`, `dbmate` — version-controlled and reviewable."
        ]},

        { type: "h3", text: "Adding a NOT NULL column safely" },
        { type: "code", lang: "sql", code: "-- Step 1: add nullable column with default (fast on Postgres 11+)\nALTER TABLE orders ADD COLUMN country TEXT DEFAULT 'US';\n\n-- Step 2: deploy app writing to 'country'\n-- Step 3: backfill old rows (in batches)\nUPDATE orders SET country = 'US' WHERE country IS NULL;\n\n-- Step 4: enforce NOT NULL\nALTER TABLE orders ALTER COLUMN country SET NOT NULL;" },

        { type: "h3", text: "Dangerous operations" },
        { type: "ul", items: [
          "Adding an index on a huge table — use `CREATE INDEX CONCURRENTLY`.",
          "Changing column types — often rewrites the table.",
          "Renaming a column — break app / SQL that references old name. Use the dual-column pattern.",
          "Dropping a column or table — irreversible; always soft-stage in staging first."
        ]},

        { type: "h3", text: "Backups before big changes" },
        { type: "callout", kind: "rule", title: "Snapshot before you migrate",
          body: "Verify you have a recent backup AND a restore path. A one-hour snapshot before a schema change has saved many careers." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Backwards-compatible, small, reviewable migrations.",
          "Add nullable → backfill → enforce NOT NULL.",
          "CREATE INDEX CONCURRENTLY for big tables.",
          "Backup before every schema change.",
        ]},
      ]
    },

    {
      id: "backup-recovery",
      title: "Backups and Recovery — The Last Line of Defense",
      slug: "backup-recovery",
      difficulty: "advanced",
      time: "10 min",
      objective: "Understand backup types and test your recovery plan.",
      bigIdea: "An untested backup is not a backup. Schedule restore drills.",
      content: [
        { type: "h3", text: "Backup types" },
        { type: "table", headers: ["Type", "What", "Restore speed"], rows: [
          ["Logical dump (pg_dump / mysqldump)", "SQL file of schema + data", "Slow on big DBs; portable"],
          ["Physical / file-level", "Byte copy of DB files (with WAL)", "Fast; engine-specific"],
          ["Snapshot (cloud / storage)", "Block-level snapshot", "Very fast; cloud-native"],
          ["WAL / binlog archive", "Stream of every change", "Enables point-in-time recovery"],
        ]},

        { type: "h3", text: "RPO and RTO" },
        { type: "ul", items: [
          "**RPO (Recovery Point Objective):** how much data loss you can tolerate. '1 hour' means backups every hour.",
          "**RTO (Recovery Time Objective):** how long can you be down. '2 hours' means restore must fit in 2 hours."
        ]},

        { type: "h3", text: "Point-in-time recovery" },
        { type: "p", text: "Physical backup + continuous WAL archiving lets you restore to any second in the recent past. Essential for production systems where a bad UPDATE must be recoverable." },

        { type: "h3", text: "Restore drills" },
        { type: "callout", kind: "rule", title: "Quarterly restore drill minimum",
          body: "Pick a backup. Restore to an isolated environment. Verify row counts and a handful of queries. The first time you restore should *never* be during an incident." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Pick a backup strategy that matches your RPO/RTO.",
          "Physical + WAL archive for serious systems.",
          "Test restores on a schedule.",
        ]},
      ]
    },

    {
      id: "production-checklist",
      title: "Production Readiness Checklist",
      slug: "production-checklist",
      difficulty: "advanced",
      time: "8 min",
      objective: "Walk through the checklist senior engineers use before shipping schema or query changes.",
      bigIdea: "A short, consistent checklist prevents most production incidents.",
      content: [
        { type: "h3", text: "Schema change checklist" },
        { type: "checklist", items: [
          "Migration is additive-first and backwards-compatible?",
          "Tested against a realistic-size snapshot?",
          "Long-running statement guarded (CONCURRENTLY, batches)?",
          "Rollback plan written?",
          "Stakeholders notified of any brief lock window?",
          "Monitoring / alerts updated for the new shape?",
        ]},

        { type: "h3", text: "Query / endpoint change checklist" },
        { type: "checklist", items: [
          "EXPLAIN ANALYZE on production-sized data?",
          "Query uses expected indexes?",
          "LIMIT applied to every list query?",
          "N+1 ruled out?",
          "Parameterized — no string concatenation?",
          "Row-level auth applied where needed?",
          "Transaction boundaries correct?",
          "Feature-flagged so you can disable quickly if it misbehaves?",
        ]},

        { type: "h3", text: "Incident readiness" },
        { type: "ul", items: [
          "Recent backup verified and restorable.",
          "Runbooks exist for common incidents (slow query, disk full, replication lag).",
          "On-call rotation with playbooks.",
          "Dashboards: QPS, latency, errors, replication, disk, locks.",
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Use checklists, not memory.",
          "Production readiness is as much about rollback as about rollout.",
        ]},
      ]
    },

    {
      id: "interviews",
      title: "SQL Interviews — The Questions You Will Face",
      slug: "interviews",
      difficulty: "advanced",
      time: "18 min",
      objective: "Prepare for the questions companies actually ask.",
      bigIdea: "Interview SQL is 60% correctness, 30% clarity, 10% optimization. Practice aloud.",
      content: [
        { type: "h3", text: "Common question archetypes" },
        { type: "table", headers: ["Archetype", "Example"], rows: [
          ["Top-N per group", "Top 3 products per category by sales"],
          ["Streaks / consecutive", "Users with ≥ 3 consecutive daily logins"],
          ["Second-highest", "Second highest salary per department"],
          ["Retention", "% of users who returned N days after signup"],
          ["Gaps and islands", "Find gaps in a sequence of event times"],
          ["Pivot / unpivot", "Reshape a long table to wide columns"],
          ["Joins + aggregation", "Customers with > 10 orders this quarter"],
          ["Data quality", "Find duplicates; find rows with referential gaps"],
        ]},

        { type: "h3", text: "Interview patterns to practice" },
        { type: "ol", items: [
          "**State the assumptions.** 'I'll assume no two rows tie exactly, so ROW_NUMBER is fine.'",
          "**Write the outline first.** 'First I'll aggregate by X, then rank, then filter.'",
          "**Speak as you write.** Interviewers score your reasoning, not just the final query.",
          "**Check edge cases.** NULLs, ties, empty groups, time zones.",
          "**Offer alternatives.** 'With a window function this is one query; with a subquery it's two steps.'"
        ]},

        { type: "h3", text: "Second-highest salary — classic example" },
        { type: "code", lang: "sql", code: "-- Using window functions (most popular)\nSELECT DISTINCT salary\nFROM (\n  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\n  FROM employees\n) t\nWHERE rnk = 2;\n\n-- Using LIMIT/OFFSET\nSELECT salary FROM employees\nGROUP BY salary\nORDER BY salary DESC\nLIMIT 1 OFFSET 1;\n\n-- Using subquery\nSELECT MAX(salary) FROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);" },

        { type: "h3", text: "Mistakes to avoid" },
        { type: "ul", items: [
          "Forgetting a tiebreaker in ORDER BY.",
          "Using `=` with NULL.",
          "DISTINCT sprinkled without understanding why duplicates appeared.",
          "'SELECT TOP 5' on non-SQL-Server engines.",
          "Using LIMIT without ORDER BY.",
        ]},

        { type: "h3", text: "Resources" },
        { type: "ul", items: [
          "LeetCode SQL section — 200+ problems graded by difficulty.",
          "StrataScratch — more business-oriented analytics problems.",
          "HackerRank SQL track — easier, great for warmup.",
          "DataLemur — by an ex-FAANG DS, interview-style."
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Practice aloud — thinking is what's graded.",
          "Master the 8 archetypes above.",
          "Offer alternatives. Check edge cases. Handle NULLs.",
        ]},
      ]
    },

    {
      id: "capstone-projects",
      title: "Capstone Projects",
      slug: "capstone-projects",
      difficulty: "advanced",
      time: "—",
      objective: "Apply the entire curriculum to build real-world schemas and queries.",
      bigIdea: "Capstones turn study into skill. Build these yourself, end to end.",
      content: [
        { type: "h3", text: "The projects" },
        { type: "p", text: "Each capstone includes a schema design, 15–25 practice queries, 3 challenge questions, and an 'interview mode' question set. See the Capstones page for full briefs." },
        { type: "ul", items: [
          "**Student Records System** — enrollments, grades, GPA calculations, prerequisites.",
          "**E-commerce Order Analytics** — revenue, AOV, cohort retention, top customers.",
          "**Library Management** — books, members, loans, fines, overdue reports.",
          "**Employee Management** — org hierarchy, payroll, leave balances.",
          "**Movie Watchlist** — recommendations, ratings, genre analytics.",
          "**Sales Dashboard** — daily/weekly/monthly KPIs, targets, anomaly detection.",
          "**Login Audit** — sessions, suspicious activity, MFA events.",
          "**Hospital Booking** — patients, doctors, appointments, capacity reports.",
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Do at least two capstones end-to-end.",
          "Share your queries for review.",
          "Write a short post-mortem for each: what surprised you, what you'd change.",
        ]},
      ]
    },
  ]
};
