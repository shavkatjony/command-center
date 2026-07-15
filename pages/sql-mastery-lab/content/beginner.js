/* =====================================================================
   SECTION 2 — BEGINNER SQL
   First queries: SELECT, FROM, WHERE, ORDER BY, LIMIT, DISTINCT, basics
   ===================================================================== */
window.SECTION_BEGINNER = {
  id: "beginner",
  index: 2,
  title: "Beginner SQL",
  subtitle: "Your first real SQL queries",
  blurb: "The core read operations that 80% of all SQL queries use. Master these with accuracy, not speed.",
  difficulty: "beginner",
  time: "4–5 hours",
  icon: "play",
  prerequisites: ["foundations"],
  keyConcepts: ["SELECT", "FROM", "WHERE", "ORDER BY", "LIMIT", "DISTINCT", "NULL", "Aliases"],

  lessons: [
    {
      id: "select-from",
      title: "SELECT and FROM — Asking for Data",
      slug: "select-from",
      difficulty: "beginner",
      time: "12 min",
      objective: "Read columns from a single table and understand how SELECT * differs from explicit columns.",
      bigIdea: "SELECT says what you want. FROM says where to look. Always prefer explicit columns over *.",
      content: [
        { type: "h3", text: "The basic shape" },
        { type: "code", lang: "sql", code: "SELECT column1, column2\nFROM table_name;" },
        { type: "p", text: "Read it aloud: 'Get columns one and two from the table called X.' That is a full SQL query." },

        { type: "h3", text: "Getting every column" },
        { type: "code", lang: "sql", code: "SELECT * FROM students;" },
        { type: "p", text: "`*` means 'all columns.' It is fine at the SQL prompt while exploring. It is almost always wrong in production code. Why?" },
        { type: "callout", kind: "warn", title: "Why SELECT * is a production smell",
          body: "1. **Schemas change.** A new column can break your app or explode row size.\n2. **Performance.** You pull columns you don't need across the network.\n3. **Clarity.** Readers can't see which columns the query actually relies on.\n4. **Security.** Sensitive columns (password hashes, SSN) leak by accident." },

        { type: "h3", text: "Getting specific columns" },
        { type: "code", lang: "sql", code: "SELECT first_name, last_name, email\nFROM students;" },
        { type: "sqltable", headers: ["first_name", "last_name", "email"], rows: [
          ["Amina", "Hassan", "amina@uni.edu"],
          ["Bernd", "Kohler", "bernd@uni.edu"],
          ["Chen", "Wei", "chen@uni.edu"]
        ]},

        { type: "h3", text: "Expressions in SELECT" },
        { type: "p", text: "A SELECT list can hold more than column names — it can hold expressions (math, functions, string concatenation). The result is a new column derived from the row." },
        { type: "code", lang: "sql", code: "SELECT\n  first_name || ' ' || last_name AS full_name,\n  gpa * 25                        AS percentage,\n  year - 1                        AS previous_year\nFROM students;" },
        { type: "p", text: "`||` concatenates strings in standard SQL and PostgreSQL. MySQL uses `CONCAT()`; SQL Server uses `+`. This is our first *dialect* note — we will flag them." },

        { type: "h3", text: "SQL conventions" },
        { type: "ul", items: [
          "SQL keywords are case-insensitive. `select` = `SELECT`. Convention: **UPPERCASE keywords**, lowercase identifiers.",
          "Statements end with `;`. Some tools require it, some don't. Always include it.",
          "Whitespace is ignored. Format for readability:",
        ]},
        { type: "ba", left: { title: "Hard to read", code: "select first_name,last_name from students where year=2026;" }, right: { title: "Professional", code: "SELECT first_name, last_name\nFROM students\nWHERE year = 2026;" }},

        { type: "h3", text: "Common mistakes" },
        { type: "callout", kind: "warn", title: "Missing FROM", body: "`SELECT first_name;` is not a complete query in standard SQL — you must say where to look (though SQLite/PostgreSQL allow bare `SELECT 1+1;` for literal expressions)." },
        { type: "callout", kind: "warn", title: "Typo in column name", body: "A mistyped column name returns an error immediately — the column does not exist. A mistyped *table* name does the same. The engine validates names before it runs anything." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [
          {
            q: "Which statement best describes when to use SELECT *?",
            options: ["In all production code", "Never, under any circumstances", "While exploring interactively; rarely in production", "Only when the table has fewer than 10 columns"],
            answer: 2,
            explain: "`SELECT *` is convenient for ad-hoc exploration but unsafe in production code that must survive schema changes."
          },
          {
            q: "Which of these produces a column named `full_name`?",
            options: ["SELECT first_name + last_name", "SELECT first_name || ' ' || last_name AS full_name", "SELECT full_name FROM students", "SELECT * AS full_name"],
            answer: 1,
            explain: "`||` concatenates strings and `AS full_name` names the resulting column (an alias)."
          }
        ]},

        { type: "h3", text: "Practice" },
        { type: "ol", items: [
          "In the Lab, open the University database and list every student's full name and email.",
          "Produce a column that multiplies `gpa` by 25 (so the max is 100). Name it `percentage`.",
          "Return only the `title` and `credits` of every row in `courses`."
        ]},

        { type: "h3", text: "Challenge" },
        { type: "p", text: "Write a query that returns a single text column: `Amina Hassan (amina@uni.edu) — GPA 3.91`. This combines concatenation, aliasing, and number formatting." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "`SELECT` lists what you want; `FROM` says where to get it.",
          "Prefer explicit columns to `*` in production code.",
          "Expressions and aliases (`AS`) are fair game in `SELECT`.",
          "UPPERCASE keywords, lowercase identifiers, semicolons, and indentation make queries readable."
        ]},
      ]
    },

    {
      id: "where",
      title: "WHERE — Filtering Rows",
      slug: "where",
      difficulty: "beginner",
      time: "15 min",
      objective: "Filter rows with comparison operators, boolean logic, IN, BETWEEN, and LIKE.",
      bigIdea: "WHERE keeps only rows that satisfy a boolean condition. Everything downstream depends on getting it right.",
      content: [
        { type: "h3", text: "Filter with a condition" },
        { type: "code", lang: "sql", code: "SELECT first_name, gpa\nFROM students\nWHERE gpa > 3.5;" },
        { type: "p", text: "Read aloud: 'From the students table, give me the first_name and gpa — but only for rows where gpa is greater than 3.5.'" },

        { type: "h3", text: "Comparison operators" },
        { type: "table", headers: ["Operator", "Meaning", "Example"], rows: [
          ["=", "equal", "year = 2026"],
          ["<> or !=", "not equal", "year <> 2026"],
          ["<, <=, >, >=", "ordering", "gpa >= 3.5"],
          ["BETWEEN a AND b", "inclusive range", "year BETWEEN 2025 AND 2027"],
          ["IN (…)", "in a set", "year IN (2025, 2026)"],
          ["NOT IN (…)", "not in a set (dangerous with NULL — covered later)", "year NOT IN (2025)"],
          ["LIKE", "pattern match", "email LIKE '%@uni.edu'"],
          ["IS NULL / IS NOT NULL", "NULL check", "gpa IS NULL"],
        ]},

        { type: "h3", text: "Combining conditions: AND, OR, NOT" },
        { type: "code", lang: "sql", code: "SELECT first_name, year, gpa\nFROM students\nWHERE year = 2026\n  AND gpa > 3.5\n  AND NOT (last_name LIKE 'K%');" },
        { type: "callout", kind: "rule", title: "Use parentheses when mixing AND and OR",
          body: "`A AND B OR C` may not mean what you think. Prefer `(A AND B) OR C` or `A AND (B OR C)` explicitly — it stops bugs and helps readers." },

        { type: "h3", text: "Pattern matching with LIKE" },
        { type: "table", headers: ["Pattern", "Meaning", "Example"], rows: [
          ["%", "zero or more characters", "'an%' matches 'analytics'"],
          ["_", "exactly one character", "'_at' matches 'bat' and 'cat'"],
          ["ILIKE (Postgres)", "case-insensitive LIKE", "'Alice' ILIKE 'alice'"],
        ]},
        { type: "code", lang: "sql", code: "SELECT email FROM students WHERE email LIKE '%@uni.edu';" },
        { type: "callout", kind: "warn", title: "LIKE is case-sensitive in most dialects",
          body: "`WHERE first_name LIKE 'a%'` does not match `Amina`. Use `ILIKE` (PostgreSQL) or `LOWER(col) LIKE 'a%'` for case-insensitive matching." },

        { type: "h3", text: "Ranges and sets" },
        { type: "code", lang: "sql", code: "-- Range (inclusive on both sides)\nSELECT * FROM students\nWHERE gpa BETWEEN 3.0 AND 3.9;\n\n-- Set membership\nSELECT * FROM students\nWHERE year IN (2025, 2026, 2027);" },

        { type: "h3", text: "Execution order intuition" },
        { type: "queryflow", steps: [
          { label: "FROM students", active: true },
          { label: "WHERE gpa > 3.5", active: true },
          { label: "SELECT first_name, gpa", active: true }
        ]},
        { type: "p", text: "The engine conceptually reads `FROM` first (the source), then `WHERE` (filter), then `SELECT` (project columns). We will cover the full execution order later — it is one of the most underappreciated concepts in SQL." },

        { type: "h3", text: "Common mistakes" },
        { type: "callout", kind: "warn", title: "Using = with NULL", body: "`WHERE gpa = NULL` is always false. Use `IS NULL` / `IS NOT NULL`. We devote a whole lesson to NULL — it is the most-missed concept in SQL interviews." },
        { type: "callout", kind: "danger", title: "Forgetting the WHERE on an UPDATE or DELETE", body: "`DELETE FROM students;` deletes every row. This is the most expensive typo in programming. We will cover defensive habits in Section 3." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [
          {
            q: "Which query returns students whose first_name starts with 'A'?",
            options: [
              "SELECT * FROM students WHERE first_name = 'A%'",
              "SELECT * FROM students WHERE first_name LIKE 'A%'",
              "SELECT * FROM students WHERE first_name STARTS 'A'",
              "SELECT * FROM students WHERE first_name CONTAINS 'A'"
            ],
            answer: 1,
            explain: "`LIKE 'A%'` matches any string beginning with 'A'. `%` is the multi-character wildcard."
          },
          {
            q: "`WHERE gpa = NULL` returns:",
            options: ["Rows where gpa is NULL", "Rows where gpa is 0", "Always no rows (unknown)", "An error"],
            answer: 2,
            explain: "Comparing anything to NULL with `=` yields UNKNOWN, which is treated as false by WHERE. Use `IS NULL`."
          }
        ]},

        { type: "h3", text: "Practice" },
        { type: "ol", items: [
          "Students graduating in 2026 with GPA above 3.8.",
          "Courses with 3 or 4 credits (use IN or BETWEEN).",
          "Students whose email domain is `uni.edu`.",
          "Students whose last name starts with 'K' OR 'H'."
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "WHERE keeps only rows satisfying a boolean condition.",
          "Use `BETWEEN` for ranges and `IN` for sets.",
          "`LIKE` + `%`/`_` for pattern matching; `ILIKE` for case-insensitive on Postgres.",
          "Never use `=` with NULL — always `IS NULL`/`IS NOT NULL`.",
          "Use parentheses when mixing AND/OR."
        ]},
      ]
    },

    {
      id: "order-by-limit",
      title: "ORDER BY and LIMIT — Sorting and Slicing",
      slug: "order-by-limit",
      difficulty: "beginner",
      time: "10 min",
      objective: "Sort results deterministically and return only the rows you need.",
      bigIdea: "Rows are unordered by default. If you want order, you must ask. If you want only a few, say so explicitly.",
      content: [
        { type: "h3", text: "ORDER BY" },
        { type: "code", lang: "sql", code: "SELECT first_name, gpa\nFROM students\nORDER BY gpa DESC;" },
        { type: "ul", items: [
          "`ASC` is default (ascending). `DESC` for descending.",
          "You can order by multiple columns: `ORDER BY year DESC, gpa DESC`.",
          "You can order by expressions: `ORDER BY LENGTH(first_name)`.",
          "You can order by column number (deprecated): `ORDER BY 1` — avoid in production."
        ]},

        { type: "h3", text: "LIMIT / TOP / FETCH FIRST" },
        { type: "p", text: "Dialects differ. Learn this table:" },
        { type: "table", headers: ["DB", "Syntax"], rows: [
          ["PostgreSQL, MySQL, SQLite", "LIMIT 10"],
          ["SQL Server", "SELECT TOP 10 …"],
          ["Oracle 12+, standard", "FETCH FIRST 10 ROWS ONLY"],
        ]},
        { type: "code", lang: "sql", code: "-- Top 5 students by GPA\nSELECT first_name, gpa\nFROM students\nORDER BY gpa DESC\nLIMIT 5;" },

        { type: "h3", text: "OFFSET for pagination (basic idea)" },
        { type: "code", lang: "sql", code: "SELECT first_name FROM students\nORDER BY id\nLIMIT 10 OFFSET 20;   -- page 3 of 10-row pages" },
        { type: "callout", kind: "warn", title: "OFFSET is slow at scale", body: "Page 10000 requires skipping 100000 rows. We cover *keyset pagination* (the fast, correct way) in Section 9." },

        { type: "h3", text: "Deterministic ordering" },
        { type: "callout", kind: "rule", title: "A LIMIT without a stable ORDER BY is a bug",
          body: "`SELECT * FROM students LIMIT 5` may return different rows each run. Always pair `LIMIT` with an `ORDER BY` on a column (or set of columns) that is unique — usually the primary key as a tiebreaker." },
        { type: "code", lang: "sql", code: "-- Stable top 5 GPAs: id breaks ties\nSELECT first_name, gpa FROM students\nORDER BY gpa DESC, id ASC\nLIMIT 5;" },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "Which query reliably gets the 5 newest orders?",
          options: [
            "SELECT * FROM orders LIMIT 5",
            "SELECT * FROM orders ORDER BY created_at DESC LIMIT 5",
            "SELECT TOP 5 FROM orders",
            "SELECT * FROM orders ORDER BY created_at DESC FIRST 5"
          ],
          answer: 1,
          explain: "`LIMIT` without `ORDER BY` is non-deterministic. The correct form pairs them and orders by the relevant column."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Rows are unordered unless you `ORDER BY`.",
          "`ASC` / `DESC`, multi-column ordering, and expressions all work.",
          "`LIMIT n` caps rows; `OFFSET m` skips the first m.",
          "Always pair `LIMIT` with a deterministic `ORDER BY`.",
        ]},
      ]
    },

    {
      id: "distinct",
      title: "DISTINCT — Removing Duplicates",
      slug: "distinct",
      difficulty: "beginner",
      time: "7 min",
      objective: "Remove duplicate rows and understand the cost of DISTINCT.",
      bigIdea: "DISTINCT returns unique rows across the whole SELECT list — but it is often a sign your JOIN is wrong.",
      content: [
        { type: "h3", text: "The basic use" },
        { type: "code", lang: "sql", code: "SELECT DISTINCT year FROM students;" },
        { type: "p", text: "Returns one row per distinct year. If 1000 students are in years 2024–2027, this returns 4 rows." },

        { type: "h3", text: "DISTINCT is row-wise, not column-wise" },
        { type: "code", lang: "sql", code: "SELECT DISTINCT year, gpa FROM students;" },
        { type: "p", text: "This returns every unique **(year, gpa)** pair, not 'distinct years and distinct GPAs separately.' A common misunderstanding." },

        { type: "h3", text: "When DISTINCT is a smell" },
        { type: "callout", kind: "warn", title: "Is DISTINCT hiding a join mistake?",
          body: "If you found yourself writing `SELECT DISTINCT u.id, u.name FROM users u JOIN orders o ON o.user_id = u.id`, you probably want `EXISTS` or a GROUP BY instead. A duplicate from a join is a sign the query *generates* the duplicates; silencing them is hiding the logic." },

        { type: "h3", text: "Performance note" },
        { type: "p", text: "`DISTINCT` usually requires the engine to sort or hash all rows to deduplicate. On large datasets this can be expensive. Prefer `GROUP BY` when you are also aggregating; prefer `EXISTS` when you only need to check existence." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "`SELECT DISTINCT year, gpa FROM students` returns:",
          options: [
            "All distinct years and a separate list of distinct gpas",
            "Every unique (year, gpa) pair",
            "Only the rows where year and gpa are both unique",
            "An error"
          ],
          answer: 1,
          explain: "DISTINCT deduplicates over the entire selected row."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "`DISTINCT` removes duplicate rows across the whole SELECT list.",
          "It is often a sign of a join bug or missing GROUP BY — investigate before sprinkling it.",
          "On big tables it costs time and memory.",
        ]},
      ]
    },

    {
      id: "null",
      title: "NULL — The Three-Valued Logic",
      slug: "null",
      difficulty: "beginner",
      time: "15 min",
      objective: "Internalize how NULL works. This is the most common source of SQL bugs at every level.",
      bigIdea: "NULL means 'unknown.' Any comparison with NULL is NULL (unknown), which WHERE treats as false. You must handle NULL consciously.",
      content: [
        { type: "h3", text: "What NULL is not" },
        { type: "ul", items: [
          "NULL is **not** zero.",
          "NULL is **not** an empty string.",
          "NULL is **not** false.",
          "NULL is **not** equal to NULL (!)."
        ]},
        { type: "callout", kind: "rule", title: "NULL means 'we don't know'",
          body: "If `gpa` is NULL, the database is telling you: 'I do not know this student's GPA.' You cannot compare unknowns with certainty." },

        { type: "h3", text: "Three-valued logic" },
        { type: "table", headers: ["A", "B", "A = B"], rows: [
          ["3.5", "3.5", "TRUE"],
          ["3.5", "3.0", "FALSE"],
          ["3.5", "NULL", "NULL (unknown)"],
          ["NULL", "NULL", "NULL (unknown)"],
        ]},
        { type: "p", text: "`WHERE` keeps rows where the condition is TRUE. NULL is not true, so those rows are dropped." },

        { type: "h3", text: "How to check for NULL" },
        { type: "code", lang: "sql", code: "SELECT * FROM students WHERE gpa IS NULL;\nSELECT * FROM students WHERE gpa IS NOT NULL;" },

        { type: "h3", text: "NULL in expressions" },
        { type: "code", lang: "sql", code: "SELECT 5 + NULL;       -- NULL\nSELECT 'hi ' || NULL;  -- NULL in most dialects\nSELECT NULL = NULL;    -- NULL" },
        { type: "p", text: "Anything combined with NULL tends to be NULL. To prevent this, use `COALESCE` to substitute a default:" },
        { type: "code", lang: "sql", code: "SELECT first_name, COALESCE(gpa, 0) AS gpa_or_zero\nFROM students;" },

        { type: "h3", text: "The NOT IN trap" },
        { type: "code", lang: "sql", code: "-- BUG: if any value in the subquery is NULL, nothing is returned.\nSELECT * FROM students\nWHERE id NOT IN (SELECT student_id FROM enrollments);" },
        { type: "callout", kind: "danger", title: "NOT IN + NULL = no rows",
          body: "If the list after `NOT IN` contains even one NULL, the whole expression becomes UNKNOWN and WHERE drops every row. Prefer `NOT EXISTS`:" },
        { type: "code", lang: "sql", code: "SELECT s.* FROM students s\nWHERE NOT EXISTS (\n  SELECT 1 FROM enrollments e WHERE e.student_id = s.id\n);" },

        { type: "h3", text: "COUNT and NULL" },
        { type: "ul", items: [
          "`COUNT(*)` counts rows, NULLs included.",
          "`COUNT(column)` counts rows where `column IS NOT NULL`.",
          "`COUNT(DISTINCT column)` counts distinct non-null values.",
        ]},
        { type: "code", lang: "sql", code: "SELECT\n  COUNT(*)     AS all_students,\n  COUNT(gpa)   AS students_with_gpa,\n  COUNT(*) - COUNT(gpa) AS missing_gpa\nFROM students;" },

        { type: "h3", text: "Interview trap" },
        { type: "callout", kind: "warn", title: "Classic interview question",
          body: "'Given two columns A and B, what does `WHERE A <> B` do if B is NULL?'\n\nAnswer: it drops those rows, because NULL <> anything is NULL, not true. The fix is `WHERE A <> B OR B IS NULL` or switch to `IS DISTINCT FROM` (PostgreSQL):" },
        { type: "code", lang: "sql", code: "WHERE a IS DISTINCT FROM b   -- NULL-safe inequality" },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [
          {
            q: "`SELECT COUNT(gpa) FROM students` returns:",
            options: [
              "The total number of students",
              "The number of students whose gpa is not NULL",
              "The number of distinct GPAs",
              "An error because gpa can be NULL"
            ],
            answer: 1,
            explain: "COUNT(column) skips NULLs; COUNT(*) would include them."
          },
          {
            q: "`WHERE year NOT IN (2025, NULL)` returns:",
            options: ["All rows where year != 2025", "No rows — the NULL poisons the list", "Rows where year is 2025 and NULL", "An error"],
            answer: 1,
            explain: "NOT IN with a NULL in the list yields UNKNOWN for every row, so none pass the WHERE. Use NOT EXISTS."
          }
        ]},

        { type: "h3", text: "Rules to live by" },
        { type: "callout", kind: "rule", title: "Five NULL rules", body: "1. Never use `=` or `<>` with a potentially NULL column. Use `IS NULL`, `IS NOT NULL`, or `IS DISTINCT FROM`.\n2. Wrap NULL-risky columns in `COALESCE` when doing math or concatenation.\n3. Prefer `NOT EXISTS` over `NOT IN` for anti-joins.\n4. Know the difference between `COUNT(*)` and `COUNT(col)`.\n5. Enforce `NOT NULL` on columns that *must* have a value — make the data honest." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "NULL = unknown. It breaks naive comparisons.",
          "WHERE drops NULL-result rows.",
          "COUNT(col) ignores NULL; COUNT(*) does not.",
          "NOT IN is unsafe with NULL — prefer NOT EXISTS.",
          "Enforce NOT NULL at the schema level when values are mandatory.",
        ]},
      ]
    },

    {
      id: "aliases",
      title: "Aliases — Short Names for Readability",
      slug: "aliases",
      difficulty: "beginner",
      time: "6 min",
      objective: "Use column and table aliases to make queries easier to read and required for self-joins.",
      bigIdea: "Aliases are not cosmetic — they enable self-joins, subqueries, and readable long queries.",
      content: [
        { type: "h3", text: "Column alias" },
        { type: "code", lang: "sql", code: "SELECT first_name AS fn, gpa * 25 AS percentage\nFROM students;" },
        { type: "p", text: "`AS` is optional in most dialects (`gpa * 25 percentage` works) but makes intent explicit — always use it." },

        { type: "h3", text: "Table alias" },
        { type: "code", lang: "sql", code: "SELECT s.first_name, s.last_name\nFROM students AS s\nWHERE s.year = 2026;" },
        { type: "p", text: "Short aliases shine in joins — we will see them everywhere in Section 4." },

        { type: "h3", text: "Naming tips" },
        { type: "ul", items: [
          "Use a 1–2 letter alias per table (`s` for students, `o` for orders).",
          "Use descriptive aliases on expressions (`revenue_per_user`, not `col1`).",
          "Don't shadow real column names (`SELECT name AS email` is confusing)."
        ]},

        { type: "h3", text: "Quotes for weird names" },
        { type: "code", lang: "sql", code: "SELECT gpa AS \"GPA (out of 4.0)\" FROM students;" },
        { type: "p", text: "Double-quoted identifiers let you use spaces and punctuation. Use sparingly — usually a sign you should just rename the column." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "`AS alias` renames columns or expressions for the output.",
          "Table aliases (`FROM students s`) are essential for joins and subqueries.",
          "Keep aliases short and meaningful."
        ]},
      ]
    },

    {
      id: "functions-intro",
      title: "String, Number, and Date Functions — First Look",
      slug: "functions-intro",
      difficulty: "beginner",
      time: "14 min",
      objective: "Meet the most common built-in functions. You will use these daily.",
      bigIdea: "SQL ships with a rich standard library. Know the top 20 functions cold — they appear in every real query.",
      content: [
        { type: "h3", text: "String functions" },
        { type: "table", headers: ["Function", "Example", "Result"], rows: [
          ["LENGTH(s)", "LENGTH('hello')", "5"],
          ["UPPER / LOWER", "UPPER('abc')", "'ABC'"],
          ["TRIM(s)", "TRIM('  hi  ')", "'hi'"],
          ["SUBSTR(s, start, len)", "SUBSTR('hello', 2, 3)", "'ell'"],
          ["REPLACE(s, from, to)", "REPLACE('abc', 'b', 'X')", "'aXc'"],
          ["CONCAT(a,b)", "CONCAT('a','b')", "'ab'"],
          ["|| (concat operator)", "'a' || 'b'", "'ab'"],
          ["POSITION / INSTR", "POSITION('@' IN 'a@b')", "2"],
        ]},

        { type: "h3", text: "Number functions" },
        { type: "table", headers: ["Function", "Meaning"], rows: [
          ["ABS(x)", "absolute value"],
          ["ROUND(x, n)", "round to n decimals"],
          ["CEIL(x), FLOOR(x)", "round up / down"],
          ["POWER(x, y)", "x to the y"],
          ["MOD(x, y) / x % y", "remainder"],
        ]},

        { type: "h3", text: "Date and time functions" },
        { type: "table", headers: ["Function (PostgreSQL)", "Meaning"], rows: [
          ["CURRENT_DATE", "today"],
          ["NOW() / CURRENT_TIMESTAMP", "now"],
          ["AGE(d)", "interval since d"],
          ["DATE_TRUNC('month', d)", "round down to start of month"],
          ["EXTRACT(year FROM d)", "get year from date"],
          ["d + INTERVAL '7 days'", "date arithmetic"],
        ]},
        { type: "callout", kind: "info", title: "Dialects differ",
          body: "Date handling varies more than any other area. MySQL uses `DATE_ADD`, SQL Server uses `DATEADD`, Oracle has its own set. When unsure: check the dialect docs for your engine." },

        { type: "h3", text: "CASE — inline conditional" },
        { type: "p", text: "We will cover CASE in depth later, but you will want it now:" },
        { type: "code", lang: "sql", code: "SELECT first_name,\n  CASE\n    WHEN gpa >= 3.7 THEN 'honors'\n    WHEN gpa >= 3.0 THEN 'good standing'\n    WHEN gpa IS NULL THEN 'unknown'\n    ELSE 'at risk'\n  END AS status\nFROM students;" },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "`SELECT SUBSTR('engineering', 1, 4)` returns:",
          options: ["'engi'", "'ngin'", "'ing'", "'engineering'"],
          answer: 0,
          explain: "SUBSTR returns 'engi' — 4 characters starting at position 1 (1-based)."
        }]},

        { type: "h3", text: "Practice" },
        { type: "ol", items: [
          "Return the domain portion of each student email (everything after `@`).",
          "Round each gpa to one decimal place.",
          "Label each student 'honors', 'good standing', 'at risk', or 'unknown' using CASE."
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Learn the top string, number, and date functions — they appear constantly.",
          "Date handling differs across dialects — check docs for your DB.",
          "CASE lets you return conditional expressions inline.",
        ]},
      ]
    },
  ]
};
