/* =====================================================================
   SECTION 5 — AGGREGATION AND ANALYTICS
   COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING, real analytics
   ===================================================================== */
window.SECTION_AGGREGATION = {
  id: "aggregation",
  index: 5,
  title: "Aggregation and Analytics",
  subtitle: "Turning rows into answers",
  blurb: "Aggregation is how rows become business metrics: revenue, users, retention, conversion. The concepts are small but the distinctions are precise.",
  difficulty: "intermediate",
  time: "3–4 hours",
  icon: "chart",
  prerequisites: ["beginner", "joins"],
  keyConcepts: ["COUNT", "SUM", "AVG", "MIN", "MAX", "GROUP BY", "HAVING", "Execution order"],

  lessons: [
    {
      id: "aggregates-intro",
      title: "Aggregate Functions — Collapsing Many Rows Into One",
      slug: "aggregates-intro",
      difficulty: "intermediate",
      time: "10 min",
      objective: "Use the five core aggregate functions correctly, including their NULL behavior.",
      bigIdea: "An aggregate function takes many rows and returns one value. Know how each handles NULL.",
      content: [
        { type: "h3", text: "The five you will use forever" },
        { type: "table", headers: ["Function", "Meaning", "NULL behavior"], rows: [
          ["COUNT(*)", "Number of rows", "Counts everything"],
          ["COUNT(col)", "Rows where col is not NULL", "Skips NULL"],
          ["SUM(col)", "Sum of col values", "Ignores NULL"],
          ["AVG(col)", "Average of non-NULL col values", "Ignores NULL (so divides by non-null count)"],
          ["MIN(col) / MAX(col)", "Smallest / largest", "Ignores NULL"],
        ]},

        { type: "h3", text: "Simple examples" },
        { type: "code", lang: "sql", code: "SELECT\n  COUNT(*)      AS total_students,\n  COUNT(gpa)    AS students_with_gpa,\n  AVG(gpa)      AS avg_gpa,\n  MIN(gpa), MAX(gpa)\nFROM students;" },

        { type: "h3", text: "COUNT DISTINCT" },
        { type: "code", lang: "sql", code: "SELECT COUNT(DISTINCT year) AS distinct_years FROM students;" },

        { type: "h3", text: "Watch out: AVG and NULL" },
        { type: "callout", kind: "warn", title: "AVG skips NULLs silently",
          body: "If 20 of 100 students have NULL gpa, `AVG(gpa)` divides by 80, not 100. If you truly want NULLs to count as 0, use `AVG(COALESCE(gpa, 0))` — and be sure that is the business definition." },

        { type: "h3", text: "The 'one row out' rule" },
        { type: "callout", kind: "rule", title: "An aggregate without GROUP BY returns one row",
          body: "`SELECT AVG(gpa) FROM students;` returns one row — the average. Add GROUP BY and you get one row per group." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "`COUNT(*) - COUNT(col)` equals:",
          options: ["Zero always", "Number of distinct values", "Number of rows where col IS NULL", "The column's sum"],
          answer: 2,
          explain: "COUNT(*) counts every row. COUNT(col) counts non-NULL rows. The difference is the NULL count."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Aggregates collapse rows to a single value.",
          "`COUNT(*)` vs `COUNT(col)` differ in NULL handling — critical to know.",
          "AVG divides by the count of non-NULL values.",
        ]},
      ]
    },

    {
      id: "group-by",
      title: "GROUP BY — One Row per Group",
      slug: "group-by",
      difficulty: "intermediate",
      time: "14 min",
      objective: "Group rows by columns and aggregate per group.",
      bigIdea: "GROUP BY partitions rows into groups; aggregates compute one value per group.",
      content: [
        { type: "h3", text: "Shape" },
        { type: "code", lang: "sql", code: "SELECT year, COUNT(*), AVG(gpa)\nFROM students\nGROUP BY year\nORDER BY year;" },

        { type: "h3", text: "What it returns" },
        { type: "sqltable", headers: ["year", "count", "avg_gpa"], rows: [
          [2024, 120, 3.41],
          [2025, 140, 3.52],
          [2026, 155, 3.48],
          [2027, 98, 3.61],
        ]},
        { type: "p", text: "One row per distinct `year`. Aggregates compute over each group." },

        { type: "h3", text: "Grouping by multiple columns" },
        { type: "code", lang: "sql", code: "SELECT year, major, COUNT(*) AS n\nFROM students\nGROUP BY year, major\nORDER BY year, major;" },
        { type: "p", text: "Now one row per (year, major) combination." },

        { type: "h3", text: "The SELECT-list rule" },
        { type: "callout", kind: "rule", title: "Every SELECT column must be grouped or aggregated",
          body: "`SELECT first_name, COUNT(*) FROM students GROUP BY year` is an error (or worse, nonsense in some dialects). If you want `first_name`, either group by it or wrap it in an aggregate like `MIN(first_name)`." },

        { type: "h3", text: "Common pattern: counts per category" },
        { type: "code", lang: "sql", code: "-- Orders per status\nSELECT status, COUNT(*) AS n, SUM(total) AS revenue\nFROM orders\nGROUP BY status;" },

        { type: "h3", text: "Grouping with JOIN" },
        { type: "code", lang: "sql", code: "-- Revenue per customer\nSELECT c.id, c.name, COALESCE(SUM(o.total), 0) AS revenue\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id, c.name\nORDER BY revenue DESC;" },
        { type: "callout", kind: "tip", title: "Why LEFT JOIN here?",
          body: "A customer with zero orders still matters — we want them in the list with 0 revenue. Use LEFT JOIN + COALESCE." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "Why is `SELECT first_name, COUNT(*) FROM students GROUP BY year;` problematic?",
          options: [
            "COUNT(*) doesn't work with GROUP BY",
            "first_name is neither grouped nor aggregated",
            "year must come first in SELECT",
            "The query runs but returns 0 rows"
          ],
          answer: 1,
          explain: "Per-group SELECT columns must be in GROUP BY or wrapped in an aggregate."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "GROUP BY partitions rows; aggregates compute one value per group.",
          "Every non-aggregated SELECT column must be in the GROUP BY.",
          "LEFT JOIN + COALESCE keeps zero-count groups.",
        ]},
      ]
    },

    {
      id: "having",
      title: "HAVING — Filtering Groups",
      slug: "having",
      difficulty: "intermediate",
      time: "10 min",
      objective: "Filter groups with HAVING; distinguish it from WHERE.",
      bigIdea: "WHERE filters rows before grouping; HAVING filters groups after. Use the right one.",
      content: [
        { type: "h3", text: "The distinction" },
        { type: "ba",
          left: { title: "WHERE — before GROUP BY", code: "SELECT year, COUNT(*)\nFROM students\nWHERE gpa >= 3.0\nGROUP BY year;" },
          right: { title: "HAVING — after GROUP BY", code: "SELECT year, COUNT(*)\nFROM students\nGROUP BY year\nHAVING COUNT(*) > 100;" }},
        { type: "p", text: "WHERE can't use aggregates (they don't exist yet). HAVING can — it operates on the grouped result." },

        { type: "h3", text: "Combined" },
        { type: "code", lang: "sql", code: "SELECT year, AVG(gpa) AS avg_gpa\nFROM students\nWHERE gpa IS NOT NULL       -- row-level filter\nGROUP BY year\nHAVING AVG(gpa) > 3.5       -- group-level filter\nORDER BY year;" },

        { type: "h3", text: "Pro tip: filter in WHERE when possible" },
        { type: "callout", kind: "tip", title: "WHERE first, HAVING last",
          body: "Filtering in WHERE runs before grouping and often before an index scan — much faster. Only push predicates into HAVING when they reference an aggregate." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "Which filter uses HAVING, not WHERE?",
          options: [
            "year > 2024",
            "gpa IS NOT NULL",
            "COUNT(*) > 100",
            "first_name LIKE 'A%'"
          ],
          answer: 2,
          explain: "Filters referencing aggregates must live in HAVING."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "WHERE filters rows; HAVING filters groups.",
          "Aggregates can only appear in HAVING and SELECT/ORDER BY, not WHERE.",
          "Push what you can into WHERE for performance.",
        ]},
      ]
    },

    {
      id: "execution-order",
      title: "Logical Execution Order — The Secret Model",
      slug: "execution-order",
      difficulty: "intermediate",
      time: "14 min",
      objective: "Understand the order in which SQL clauses are logically evaluated. This explains many 'why doesn't this work?' moments.",
      bigIdea: "SQL looks top-down but runs in a specific order. Understanding that order unlocks every intermediate concept.",
      content: [
        { type: "h3", text: "The order you write vs the order it runs" },
        { type: "ba",
          left: { title: "The order you WRITE", code: "SELECT ...\nFROM ...\nWHERE ...\nGROUP BY ...\nHAVING ...\nORDER BY ...\nLIMIT ..." },
          right: { title: "The order it RUNS (logical)", code: "1. FROM / JOIN\n2. WHERE\n3. GROUP BY\n4. HAVING\n5. SELECT\n6. DISTINCT\n7. ORDER BY\n8. LIMIT / OFFSET" }},

        { type: "h3", text: "Why this matters" },
        { type: "ul", items: [
          "**Aliases aren't visible in WHERE.** `SELECT gpa*25 AS pct FROM s WHERE pct > 75` fails — WHERE runs before SELECT. Use `WHERE gpa*25 > 75`, or use a subquery/CTE.",
          "**WHERE can't use aggregates.** Aggregates are born in the GROUP BY / SELECT step.",
          "**ORDER BY can use SELECT aliases.** It runs after SELECT.",
          "**LIMIT always runs last.** So it caps ordered results.",
        ]},

        { type: "h3", text: "Timeline view" },
        { type: "timeline", items: [
          { label: "1. FROM", title: "Gather source tables", body: "Resolve tables and joins. Produce the raw tuple stream." },
          { label: "2. WHERE", title: "Filter rows", body: "Boolean predicate per row. NULLs → dropped." },
          { label: "3. GROUP BY", title: "Partition rows", body: "Split rows into groups on the group columns." },
          { label: "4. HAVING", title: "Filter groups", body: "Boolean predicate per group. Aggregates available." },
          { label: "5. SELECT", title: "Project columns", body: "Compute expressions, aliases, aggregates." },
          { label: "6. DISTINCT", title: "Dedup", body: "Keep only unique result rows." },
          { label: "7. ORDER BY", title: "Sort", body: "Sort the final rows." },
          { label: "8. LIMIT", title: "Slice", body: "Take only the first N rows." },
        ]},

        { type: "callout", kind: "rule", title: "Memorize this order",
          body: "Almost every weird SQL behavior you will encounter comes from not knowing the logical execution order. Memorize it cold." },

        { type: "h3", text: "Physical order vs logical order" },
        { type: "p", text: "The *logical* order is what the engine conceptually does. The *physical* plan may reorder for performance (e.g., push a predicate into a join) — but the output must match the logical model." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [
          {
            q: "Why does `SELECT gpa*25 AS pct FROM s WHERE pct > 75;` fail in most engines?",
            options: [
              "WHERE cannot reference the alias because SELECT runs after WHERE",
              "pct is a reserved word",
              "Numeric multiplication is not allowed in SELECT",
              "WHERE only accepts column names"
            ],
            answer: 0,
            explain: "Aliases are introduced in SELECT, which runs after WHERE. So WHERE cannot see them."
          },
          {
            q: "What runs last (logically) in a SELECT?",
            options: ["GROUP BY", "ORDER BY", "LIMIT", "HAVING"],
            answer: 2,
            explain: "LIMIT caps the already-sorted, grouped, filtered, projected result."
          }
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "The clauses run FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT.",
          "This explains where aliases work and where aggregates are allowed.",
          "Keep this timeline in mind when debugging surprising query behavior.",
        ]},
      ]
    },

    {
      id: "real-analytics",
      title: "Real-World Analytics — Revenue, Users, Conversion",
      slug: "real-analytics",
      difficulty: "intermediate",
      time: "18 min",
      objective: "Apply aggregation to real business questions — the queries analysts write every day.",
      bigIdea: "Most 'analytics SQL' is aggregation with the right GROUP BY and a couple of joins. The difficulty is in *defining* the question.",
      content: [
        { type: "h3", text: "Revenue per day / week / month" },
        { type: "code", lang: "sql", code: "SELECT\n  DATE_TRUNC('month', created_at) AS month,\n  COUNT(*)                         AS orders,\n  SUM(total)                       AS revenue,\n  AVG(total)                       AS avg_order_value\nFROM orders\nWHERE status = 'paid'\nGROUP BY 1\nORDER BY 1;" },
        { type: "callout", kind: "tip", title: "DATE_TRUNC",
          body: "`DATE_TRUNC('month', x)` rounds a timestamp down to the first of the month. Replace 'month' with 'week', 'day', 'hour'. Essential for time-series rollups." },

        { type: "h3", text: "Active users (daily / monthly)" },
        { type: "code", lang: "sql", code: "-- DAU: distinct users who logged an event today\nSELECT DATE(occurred_at) AS day,\n       COUNT(DISTINCT user_id) AS dau\nFROM events\nWHERE event_type = 'login'\nGROUP BY 1\nORDER BY 1;" },

        { type: "h3", text: "Conversion funnel" },
        { type: "code", lang: "sql", code: "SELECT\n  COUNT(DISTINCT CASE WHEN event = 'view'     THEN user_id END) AS viewed,\n  COUNT(DISTINCT CASE WHEN event = 'add_cart' THEN user_id END) AS carted,\n  COUNT(DISTINCT CASE WHEN event = 'purchase' THEN user_id END) AS purchased\nFROM events\nWHERE day = '2026-04-20';" },
        { type: "p", text: "`COUNT(DISTINCT CASE ...)` is an analyst's power tool — unique users per funnel step in a single query." },

        { type: "h3", text: "Retention (simplified)" },
        { type: "code", lang: "sql", code: "-- Users who signed up last month and came back this month\nSELECT COUNT(DISTINCT u.id) AS retained\nFROM users u\nJOIN events e ON e.user_id = u.id\nWHERE DATE_TRUNC('month', u.created_at) = '2026-03-01'\n  AND DATE_TRUNC('month', e.occurred_at) = '2026-04-01';" },

        { type: "h3", text: "Top-N per group (quick version)" },
        { type: "code", lang: "sql", code: "-- Top-selling product in each category (requires window functions, covered later)\nSELECT *\nFROM (\n  SELECT category, product, sold,\n         ROW_NUMBER() OVER (PARTITION BY category ORDER BY sold DESC) AS rn\n  FROM product_sales\n) ranked\nWHERE rn = 1;" },

        { type: "h3", text: "Common mistakes in analytics SQL" },
        { type: "callout", kind: "warn", title: "Inflated totals from a bad join",
          body: "Joining `orders` to `order_items` and summing `orders.total` doubles the total per item. Either join *after* aggregating, or sum `order_items.price * quantity`." },
        { type: "callout", kind: "warn", title: "Rounding too early",
          body: "Aggregate first, round last. Rounding per row loses accuracy." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "Which is the MOST reliable way to count unique users per day?",
          options: [
            "COUNT(*) grouped by day",
            "COUNT(user_id) grouped by day",
            "COUNT(DISTINCT user_id) grouped by day",
            "MAX(user_id) grouped by day"
          ],
          answer: 2,
          explain: "COUNT DISTINCT deduplicates user_ids within each day group."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Time rollups = GROUP BY DATE_TRUNC.",
          "Unique users = COUNT DISTINCT user_id.",
          "Funnels = COUNT DISTINCT CASE WHEN ... per step.",
          "Careful with joins that multiply rows.",
        ]},
      ]
    },
  ]
};
