/* =====================================================================
   SECTION 6 — INTERMEDIATE SQL
   Subqueries, CTEs, window functions, CASE, advanced filtering
   ===================================================================== */
window.SECTION_INTERMEDIATE = {
  id: "intermediate",
  index: 6,
  title: "Intermediate SQL",
  subtitle: "CTEs, subqueries, window functions — the real power",
  blurb: "This is where you stop being a beginner. CTEs, window functions, and advanced conditional logic unlock 90% of real analytical problems.",
  difficulty: "intermediate",
  time: "5–6 hours",
  icon: "sparkles",
  prerequisites: ["aggregation"],
  keyConcepts: ["Subqueries", "CTE", "Window functions", "PARTITION", "CASE", "EXISTS"],

  lessons: [
    {
      id: "subqueries",
      title: "Subqueries — Queries Inside Queries",
      slug: "subqueries",
      difficulty: "intermediate",
      time: "14 min",
      objective: "Write scalar, row, and table subqueries; know when to use them.",
      bigIdea: "A subquery is a query whose result feeds another query. Powerful — but readable subqueries > clever nested ones.",
      content: [
        { type: "h3", text: "Three kinds of subqueries" },
        { type: "table", headers: ["Kind", "Returns", "Where used"], rows: [
          ["Scalar subquery", "One row, one column", "Anywhere a value is expected (SELECT, WHERE)"],
          ["Row / column subquery", "One column, many rows", "`IN`, `ANY`, `ALL`"],
          ["Table subquery (derived table)", "Many rows, many columns", "`FROM`"],
        ]},

        { type: "h3", text: "Scalar subquery in SELECT" },
        { type: "code", lang: "sql", code: "SELECT first_name, gpa,\n       (SELECT AVG(gpa) FROM students) AS class_avg\nFROM students;" },

        { type: "h3", text: "Subquery in WHERE with IN" },
        { type: "code", lang: "sql", code: "SELECT * FROM students\nWHERE id IN (SELECT student_id FROM enrollments WHERE course_id = 7);" },

        { type: "h3", text: "Correlated subquery (references the outer row)" },
        { type: "code", lang: "sql", code: "SELECT s.first_name,\n       (SELECT COUNT(*) FROM enrollments e WHERE e.student_id = s.id) AS course_count\nFROM students s;" },
        { type: "callout", kind: "warn", title: "Correlated subqueries can be slow", body: "The inner query runs once per outer row. Often you can rewrite as a JOIN or window function for better performance." },

        { type: "h3", text: "Derived tables in FROM" },
        { type: "code", lang: "sql", code: "SELECT year, avg_gpa\nFROM (\n  SELECT year, AVG(gpa) AS avg_gpa\n  FROM students\n  GROUP BY year\n) AS by_year\nWHERE avg_gpa > 3.5;" },

        { type: "h3", text: "EXISTS vs IN" },
        { type: "ba",
          left: { title: "IN — cleaner for small lists", code: "SELECT * FROM students\nWHERE id IN (\n  SELECT student_id FROM enrollments\n);" },
          right: { title: "EXISTS — safer with NULLs, faster at scale", code: "SELECT * FROM students s\nWHERE EXISTS (\n  SELECT 1 FROM enrollments e\n  WHERE e.student_id = s.id\n);" }},
        { type: "callout", kind: "rule", title: "EXISTS for 'has a match', NOT EXISTS for 'has no match'",
          body: "Prefer EXISTS/NOT EXISTS over IN/NOT IN when nullability is unclear or the subquery is large. Avoids NULL surprises and often uses semi-joins." },

        { type: "h3", text: "ANY and ALL" },
        { type: "code", lang: "sql", code: "-- Students whose GPA exceeds every 2024 student's GPA\nSELECT * FROM students\nWHERE gpa > ALL (SELECT gpa FROM students WHERE year = 2024);\n\n-- Students matching ANY 2024 GPA\nSELECT * FROM students\nWHERE gpa = ANY (SELECT gpa FROM students WHERE year = 2024);" },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "Which is usually the safest choice for 'A without a matching B'?",
          options: ["NOT IN", "NOT EXISTS", "LEFT JOIN + IS NULL", "All three are equally good"],
          answer: 1,
          explain: "NOT EXISTS handles NULLs correctly and often uses anti-join plans."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Scalar, row/column, and table subqueries have their own uses.",
          "Correlated subqueries can be slow; consider JOINs or windows.",
          "Prefer EXISTS / NOT EXISTS for NULL-safe and often faster existence checks.",
        ]},
      ]
    },

    {
      id: "ctes",
      title: "CTEs — WITH Clauses for Readable Queries",
      slug: "ctes",
      difficulty: "intermediate",
      time: "14 min",
      objective: "Use CTEs to break complex queries into named, readable steps.",
      bigIdea: "A CTE names a subquery so you can compose logic top-to-bottom like a short paragraph.",
      content: [
        { type: "h3", text: "Basic CTE" },
        { type: "code", lang: "sql", code: "WITH honors AS (\n  SELECT id, first_name, gpa\n  FROM students\n  WHERE gpa >= 3.7\n)\nSELECT COUNT(*), AVG(gpa) FROM honors;" },
        { type: "p", text: "`WITH name AS (subquery)` defines a temporary result set that the main query can reference by name." },

        { type: "h3", text: "Multiple CTEs" },
        { type: "code", lang: "sql", code: "WITH\n  top_customers AS (\n    SELECT customer_id, SUM(total) AS spent\n    FROM orders GROUP BY customer_id\n    HAVING SUM(total) > 1000\n  ),\n  top_countries AS (\n    SELECT c.country, COUNT(*) AS num\n    FROM top_customers tc\n    JOIN customers c ON c.id = tc.customer_id\n    GROUP BY c.country\n  )\nSELECT * FROM top_countries ORDER BY num DESC;" },
        { type: "p", text: "Each CTE is a stepping stone. Reads like a recipe, top to bottom." },

        { type: "h3", text: "Recursive CTEs" },
        { type: "code", lang: "sql", code: "-- Organizational hierarchy: employees + every boss up the chain\nWITH RECURSIVE chain AS (\n  SELECT id, manager_id, name, 1 AS level\n  FROM employees\n  WHERE id = 42\n\n  UNION ALL\n\n  SELECT e.id, e.manager_id, e.name, c.level + 1\n  FROM employees e\n  JOIN chain c ON c.manager_id = e.id\n)\nSELECT * FROM chain;" },
        { type: "p", text: "Recursive CTEs are the SQL answer to tree walks and transitive closures. Take it slow; they are worth learning once." },

        { type: "h3", text: "When to use a CTE vs a subquery vs a temp table" },
        { type: "table", headers: ["Option", "Best for"], rows: [
          ["CTE", "Readability for one query; multi-step logic"],
          ["Derived subquery (FROM …)", "One-off simple transforms"],
          ["View", "Reuse across many queries"],
          ["Temp table", "Very large intermediate results; indexing helps"],
        ]},
        { type: "callout", kind: "tip", title: "CTE performance",
          body: "In PostgreSQL ≥ 12, CTEs are inlined unless MATERIALIZED. In older versions they were a 'fence' — potentially slower. Know your engine version." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "WITH … AS names a subquery for reuse and clarity.",
          "Chain multiple CTEs to build a query step by step.",
          "RECURSIVE CTEs handle hierarchies and graphs.",
        ]},
      ]
    },

    {
      id: "window-functions",
      title: "Window Functions — Aggregate Without Collapsing",
      slug: "window-functions",
      difficulty: "advanced",
      time: "20 min",
      objective: "Use ROW_NUMBER, RANK, LAG/LEAD, SUM OVER, and partitions.",
      bigIdea: "A window function computes over a set of rows related to the current row — without reducing the row count.",
      content: [
        { type: "h3", text: "The intuition" },
        { type: "p", text: "GROUP BY collapses rows. A window function computes an aggregate *alongside* each row. You keep all rows and get the aggregate too." },
        { type: "code", lang: "sql", code: "SELECT first_name, gpa,\n       AVG(gpa) OVER ()         AS class_avg,\n       AVG(gpa) OVER (PARTITION BY year) AS year_avg\nFROM students;" },

        { type: "h3", text: "The OVER clause" },
        { type: "p", text: "`OVER (...)` defines the window. The three parts:" },
        { type: "ul", items: [
          "`PARTITION BY ...` — split into groups (like GROUP BY, but doesn't collapse rows).",
          "`ORDER BY ...` — define an order within each partition (required for running totals, ranks, LAG/LEAD).",
          "`ROWS / RANGE ...` — further limit to a frame (e.g., preceding 3 rows)."
        ]},

        { type: "h3", text: "Ranking functions" },
        { type: "table", headers: ["Function", "Ties"], rows: [
          ["ROW_NUMBER()", "Distinct 1, 2, 3… even for ties"],
          ["RANK()", "Ties share rank; next rank skips (1, 2, 2, 4)"],
          ["DENSE_RANK()", "Ties share rank; no skip (1, 2, 2, 3)"],
          ["NTILE(n)", "Divide into n buckets"],
        ]},
        { type: "code", lang: "sql", code: "SELECT first_name, year, gpa,\n       RANK() OVER (PARTITION BY year ORDER BY gpa DESC) AS rank_in_year\nFROM students;" },

        { type: "h3", text: "Running totals and moving averages" },
        { type: "code", lang: "sql", code: "-- Cumulative revenue per customer over time\nSELECT customer_id, created_at, total,\n       SUM(total) OVER (PARTITION BY customer_id ORDER BY created_at) AS running_total\nFROM orders;\n\n-- 7-day moving average of daily revenue\nSELECT day, revenue,\n       AVG(revenue) OVER (\n         ORDER BY day\n         ROWS BETWEEN 6 PRECEDING AND CURRENT ROW\n       ) AS rolling_7d_avg\nFROM daily_revenue;" },

        { type: "h3", text: "LAG and LEAD — peek backward/forward" },
        { type: "code", lang: "sql", code: "-- Month-over-month revenue change\nSELECT month, revenue,\n       LAG(revenue)  OVER (ORDER BY month) AS prev_month,\n       revenue - LAG(revenue) OVER (ORDER BY month) AS diff\nFROM monthly_revenue;" },

        { type: "h3", text: "Top-N per group (done right)" },
        { type: "code", lang: "sql", code: "WITH ranked AS (\n  SELECT category, product, sold,\n         ROW_NUMBER() OVER (PARTITION BY category ORDER BY sold DESC) AS rn\n  FROM product_sales\n)\nSELECT category, product, sold\nFROM ranked\nWHERE rn <= 3;" },

        { type: "h3", text: "Percentiles" },
        { type: "code", lang: "sql", code: "-- Median GPA overall\nSELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gpa) AS median_gpa\nFROM students;" },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [
          {
            q: "How does a window function differ from GROUP BY?",
            options: [
              "They are the same",
              "Window functions collapse rows; GROUP BY doesn't",
              "GROUP BY collapses rows; window functions compute alongside each row",
              "Window functions only work on numeric columns"
            ],
            answer: 2,
            explain: "Window functions preserve the row count — you get the aggregate alongside every original row."
          },
          {
            q: "Which ranking function produces (1, 2, 2, 3) for a three-way tie followed by one row?",
            options: ["ROW_NUMBER", "RANK", "DENSE_RANK", "NTILE"],
            answer: 2,
            explain: "DENSE_RANK shares rank on ties but does not skip."
          }
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Window functions compute aggregates alongside rows — they do not collapse.",
          "The OVER clause controls PARTITION, ORDER, and frame.",
          "Ranking, LAG/LEAD, running totals, and Top-N per group are the top patterns.",
        ]},
      ]
    },

    {
      id: "case",
      title: "CASE — Inline Conditional Logic",
      slug: "case",
      difficulty: "intermediate",
      time: "8 min",
      objective: "Use CASE expressions in SELECT, WHERE, and aggregates.",
      bigIdea: "CASE is the SQL if/else. It lets you branch inside queries and is indispensable for bucketing and conditional aggregation.",
      content: [
        { type: "h3", text: "Searched CASE" },
        { type: "code", lang: "sql", code: "SELECT first_name,\n  CASE\n    WHEN gpa >= 3.7 THEN 'honors'\n    WHEN gpa >= 3.0 THEN 'good standing'\n    WHEN gpa IS NULL THEN 'unknown'\n    ELSE 'at risk'\n  END AS status\nFROM students;" },

        { type: "h3", text: "Simple CASE" },
        { type: "code", lang: "sql", code: "SELECT status,\n  CASE status\n    WHEN 'paid'    THEN 'ok'\n    WHEN 'pending' THEN 'wait'\n    ELSE 'review'\n  END AS short_label\nFROM orders;" },

        { type: "h3", text: "Conditional aggregation — the analyst pattern" },
        { type: "code", lang: "sql", code: "-- Count of each status in one row\nSELECT\n  COUNT(*) FILTER (WHERE status = 'paid')    AS paid,\n  COUNT(*) FILTER (WHERE status = 'pending') AS pending,\n  COUNT(*) FILTER (WHERE status = 'failed')  AS failed\nFROM orders;\n\n-- Or with CASE (portable)\nSELECT\n  SUM(CASE WHEN status = 'paid'    THEN 1 ELSE 0 END) AS paid,\n  SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending\nFROM orders;" },
        { type: "callout", kind: "tip", title: "FILTER vs CASE",
          body: "`FILTER` (PostgreSQL, SQL standard) is cleaner. CASE inside SUM/COUNT is more widely portable." },

        { type: "h3", text: "CASE in ORDER BY" },
        { type: "code", lang: "sql", code: "-- Show 'paid' first, then 'pending', then the rest\nSELECT * FROM orders\nORDER BY CASE status\n  WHEN 'paid'    THEN 1\n  WHEN 'pending' THEN 2\n  ELSE 3\nEND;" },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "CASE is SQL's if/else expression.",
          "Conditional aggregation (CASE inside SUM/COUNT) is a daily tool for analysts.",
          "Use FILTER where supported — it's cleaner."
        ]},
      ]
    },

    {
      id: "advanced-filtering",
      title: "Advanced Filtering — Set Logic and NULL Safety",
      slug: "advanced-filtering",
      difficulty: "intermediate",
      time: "10 min",
      objective: "Use set operations and NULL-safe idioms to write correct, concise queries.",
      bigIdea: "SQL is fundamentally set-theoretic. Knowing UNION / INTERSECT / EXCEPT expands your toolbox dramatically.",
      content: [
        { type: "h3", text: "UNION and UNION ALL" },
        { type: "code", lang: "sql", code: "SELECT email FROM customers\nUNION\nSELECT email FROM vendors;\n\n-- UNION ALL keeps duplicates (faster — no dedup)\nSELECT email FROM customers\nUNION ALL\nSELECT email FROM vendors;" },
        { type: "p", text: "Rules: same number of columns, compatible types. `UNION ALL` is almost always what you want unless you truly need deduplication." },

        { type: "h3", text: "INTERSECT and EXCEPT" },
        { type: "code", lang: "sql", code: "-- Emails present in both tables\nSELECT email FROM customers\nINTERSECT\nSELECT email FROM vendors;\n\n-- Emails in customers but not vendors\nSELECT email FROM customers\nEXCEPT\nSELECT email FROM vendors;" },
        { type: "callout", kind: "info", title: "Dialect note",
          body: "MySQL lacks INTERSECT/EXCEPT until recent versions; most other engines have them. Equivalent patterns: INTERSECT → INNER JOIN; EXCEPT → LEFT JOIN + IS NULL or NOT EXISTS." },

        { type: "h3", text: "NULL-safe comparisons" },
        { type: "code", lang: "sql", code: "-- PostgreSQL: IS DISTINCT FROM treats NULLs as equal to each other\nSELECT * FROM audit_log a\nJOIN audit_log b ON a.id = b.id\nWHERE a.value IS DISTINCT FROM b.value;" },

        { type: "h3", text: "Avoiding wildcards that prevent indexing" },
        { type: "callout", kind: "warn", title: "Leading wildcard kills indexes",
          body: "`WHERE email LIKE '%@uni.edu'` cannot use a btree index on `email`. If you must search suffixes, consider reverse + functional index, or a trigram index." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "UNION / INTERSECT / EXCEPT bring set theory into SQL.",
          "`UNION ALL` is faster when you don't need dedup.",
          "NULL-safe idioms (`IS DISTINCT FROM`, `COALESCE`) make queries correct.",
          "Wildcard placement matters for index usage."
        ]},
      ]
    },
  ]
};
