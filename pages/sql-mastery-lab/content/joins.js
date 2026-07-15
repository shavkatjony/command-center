/* =====================================================================
   SECTION 4 — JOINS AND RELATIONSHIPS
   INNER, LEFT, RIGHT, FULL, CROSS, SELF, and many-to-many
   ===================================================================== */
window.SECTION_JOINS = {
  id: "joins",
  index: 4,
  title: "Joins and Relationships",
  subtitle: "Combining tables like a professional",
  blurb: "Joins are where SQL earns its keep. They are also the #1 source of bugs. We will walk through every join with diagrams, examples, and anti-patterns.",
  difficulty: "intermediate",
  time: "4–5 hours",
  icon: "link",
  prerequisites: ["beginner"],
  keyConcepts: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "CROSS JOIN", "SELF JOIN", "Cardinality"],

  lessons: [
    {
      id: "join-intuition",
      title: "Joins — The Big Picture",
      slug: "join-intuition",
      difficulty: "intermediate",
      time: "12 min",
      objective: "Build the mental model for joins before memorizing syntax.",
      bigIdea: "A join pairs rows from two tables based on a condition. The type of join determines what happens to rows without a match.",
      content: [
        { type: "h3", text: "Why we join" },
        { type: "p", text: "Relational databases split information across tables. `students` has student info; `enrollments` links students to courses. To answer 'which students are taking Databases?' you need to *join* these tables." },

        { type: "h3", text: "The two questions you ask every time" },
        { type: "callout", kind: "rule", title: "Two join questions", body: "1. **On what?** Which column(s) link these tables? Usually a primary-foreign key pair.\n2. **What about unmatched rows?** Should students with no enrollments appear? Courses with no students? That decides *which* join." },

        { type: "h3", text: "The join types — visual summary" },
        { type: "diagram", kind: "venn-joins" },
        { type: "table", headers: ["Join", "Keeps rows from", "Typical use"], rows: [
          ["INNER JOIN", "Both — only where match exists", "Most common. 'Enrolled students and the course info'"],
          ["LEFT JOIN", "Left + matches from right (NULL if none)", "Optional data. 'Every student, with courses if any'"],
          ["RIGHT JOIN", "Right + matches from left", "Rare in practice — swap sides and use LEFT"],
          ["FULL JOIN", "Both sides, all rows, NULL where no match", "Data reconciliation"],
          ["CROSS JOIN", "Cartesian product (A×B)", "Intentional pairing, grid generation"],
        ]},

        { type: "h3", text: "The cardinality question" },
        { type: "p", text: "Before you write the join, know the cardinality (1:1, 1:N, N:M). This tells you how many rows to expect." },
        { type: "ul", items: [
          "**1:1** — a student and their single profile row. Join returns ~N rows.",
          "**1:N** — a customer and their orders. Join multiplies: 1 customer × 5 orders = 5 rows per customer.",
          "**N:M via junction** — students × courses via enrollments. Join returns one row per enrollment.",
        ]},
        { type: "callout", kind: "warn", title: "'My SUM is 10x too big!'",
          body: "This is almost always a join cardinality issue. You joined a table that has multiple matching rows per key, and every subsequent aggregation multiplied. Diagnose by running the join without aggregation first and counting rows." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "A join pairs rows by a condition; the join type controls unmatched rows.",
          "Always think about *on what* and *what about unmatched*.",
          "Cardinality (1:1, 1:N, N:M) predicts the output row count.",
        ]},
      ]
    },

    {
      id: "inner-join",
      title: "INNER JOIN",
      slug: "inner-join",
      difficulty: "intermediate",
      time: "12 min",
      objective: "Write inner joins to combine related rows.",
      bigIdea: "INNER JOIN returns rows where the condition matches on *both* sides. Unmatched rows are dropped.",
      content: [
        { type: "h3", text: "Syntax" },
        { type: "code", lang: "sql", code: "SELECT s.first_name, c.title\nFROM students s\nINNER JOIN enrollments e ON e.student_id = s.id\nINNER JOIN courses     c ON c.id = e.course_id\nWHERE c.code = 'CS301';" },
        { type: "p", text: "`INNER JOIN` and plain `JOIN` mean the same thing. Write `INNER JOIN` — it is explicit about intent." },

        { type: "h3", text: "Reading the query" },
        { type: "queryflow", steps: [
          { label: "FROM students s" },
          { label: "JOIN enrollments e" },
          { label: "JOIN courses c" },
          { label: "WHERE c.code = 'CS301'" },
          { label: "SELECT s.first_name, c.title", active: true }
        ]},
        { type: "p", text: "Build up the intermediate rowset mentally: each student paired with their enrollments, each enrollment paired with its course. Then WHERE filters, then SELECT projects." },

        { type: "h3", text: "Joining on multiple columns" },
        { type: "code", lang: "sql", code: "SELECT *\nFROM sales s\nJOIN targets t\n  ON t.region = s.region\n AND t.quarter = s.quarter;" },

        { type: "h3", text: "USING — shorthand for matched column names" },
        { type: "code", lang: "sql", code: "SELECT *\nFROM enrollments\nJOIN students USING (student_id);" },
        { type: "p", text: "`USING (col)` is short for `ON a.col = b.col`. Handy only when both tables have the same column name — and you avoid confusion by aliasing." },

        { type: "h3", text: "NATURAL JOIN — avoid" },
        { type: "callout", kind: "danger", title: "NATURAL JOIN is a footgun", body: "It joins on every column with the same name. Add a column to one table → the join silently changes behavior. Prefer explicit `ON`." },

        { type: "h3", text: "Practice" },
        { type: "code", lang: "sql", code: "-- Which courses is each student enrolled in?\nSELECT s.first_name, s.last_name, c.code, c.title\nFROM students s\nJOIN enrollments e ON e.student_id = s.id\nJOIN courses     c ON c.id = e.course_id\nORDER BY s.last_name, c.code;" },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "An INNER JOIN between A and B on A.x = B.y returns:",
          options: [
            "All rows from A, with B data where it matches",
            "Only rows where A.x matches some B.y",
            "Every pair of rows from A and B",
            "Rows from A and rows from B, stacked"
          ],
          answer: 1,
          explain: "INNER JOIN keeps only matched pairs. Unmatched rows in either table are dropped."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "INNER JOIN = rows that match on both sides.",
          "Always use explicit `ON`, not NATURAL JOIN.",
          "Joining 3+ tables is just multiple JOINs chained with `ON` clauses."
        ]},
      ]
    },

    {
      id: "left-join",
      title: "LEFT JOIN — Keeping Everyone from the Left",
      slug: "left-join",
      difficulty: "intermediate",
      time: "12 min",
      objective: "Use LEFT JOIN for optional relationships and to find missing matches.",
      bigIdea: "LEFT JOIN keeps every row from the left table; unmatched right-side columns become NULL. This is the tool for 'with or without'.",
      content: [
        { type: "h3", text: "Basic use" },
        { type: "code", lang: "sql", code: "-- Every student, with enrolled course titles if any\nSELECT s.first_name, c.title\nFROM students s\nLEFT JOIN enrollments e ON e.student_id = s.id\nLEFT JOIN courses     c ON c.id = e.course_id;" },
        { type: "p", text: "Students with no enrollments appear with `NULL` for course title. That is often exactly what you want." },

        { type: "h3", text: "The 'anti-join' pattern — find rows without matches" },
        { type: "code", lang: "sql", code: "-- Students who are NOT enrolled in anything\nSELECT s.*\nFROM students s\nLEFT JOIN enrollments e ON e.student_id = s.id\nWHERE e.student_id IS NULL;" },
        { type: "p", text: "This is the idiomatic way to find 'A without a matching B' in classic SQL. Another option: `NOT EXISTS` (preferred by many for clarity)." },

        { type: "h3", text: "The filter-side trap" },
        { type: "callout", kind: "danger", title: "Putting a LEFT-JOINed column in WHERE ruins the LEFT JOIN",
          body: "Adding `WHERE c.credits = 4` to the LEFT JOIN above silently turns it into an INNER JOIN — rows with NULL `c.credits` are filtered out." },
        { type: "ba",
          left: { title: "BUG — INNER JOIN in disguise", code: "SELECT s.first_name, c.title\nFROM students s\nLEFT JOIN courses c ON c.student_id = s.id\nWHERE c.credits = 4;" },
          right: { title: "Correct — condition on the join", code: "SELECT s.first_name, c.title\nFROM students s\nLEFT JOIN courses c\n  ON c.student_id = s.id\n AND c.credits = 4;" }},

        { type: "h3", text: "RIGHT JOIN (why it's rarely used)" },
        { type: "p", text: "`RIGHT JOIN` keeps everyone from the right side. Semantically equivalent to a LEFT JOIN with the tables swapped. Most teams consistently LEFT JOIN for readability." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [
          {
            q: "To list every customer with their total spend (0 if none), you should:",
            options: [
              "INNER JOIN customers and orders, then sum",
              "LEFT JOIN customers to orders, then sum with COALESCE",
              "Two queries and merge manually",
              "Use NATURAL JOIN"
            ],
            answer: 1,
            explain: "LEFT JOIN keeps every customer, even those with no orders. `COALESCE(SUM(total), 0)` gives a 0 for them."
          },
          {
            q: "`LEFT JOIN b ON a.x = b.x WHERE b.y = 5` is equivalent to:",
            options: [
              "A LEFT JOIN that returns NULLs for unmatched rows",
              "An INNER JOIN",
              "A CROSS JOIN",
              "An anti-join"
            ],
            answer: 1,
            explain: "A WHERE on the right-side column drops the NULL rows, turning it into an INNER JOIN."
          }
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "LEFT JOIN = everything from the left, matched right if exists, NULL otherwise.",
          "Anti-join: `LEFT JOIN … WHERE b.key IS NULL` finds A without matching B.",
          "Filter conditions on the right side belong in the `ON`, not in the `WHERE`.",
        ]},
      ]
    },

    {
      id: "full-cross-self",
      title: "FULL, CROSS, and SELF Joins",
      slug: "full-cross-self",
      difficulty: "advanced",
      time: "14 min",
      objective: "Use the less-common join forms for reconciliation, grid generation, and hierarchies.",
      bigIdea: "FULL for reconciliation, CROSS for generating pairs, SELF for comparing a table to itself.",
      content: [
        { type: "h3", text: "FULL OUTER JOIN" },
        { type: "code", lang: "sql", code: "-- Reconcile two import files\nSELECT a.id, b.id\nFROM source_a a\nFULL OUTER JOIN source_b b ON a.id = b.id\nWHERE a.id IS NULL OR b.id IS NULL;   -- missing from one side" },
        { type: "p", text: "FULL keeps every row from both sides. It is invaluable for data reconciliation: 'which IDs are only in A, which only in B?'. MySQL doesn't support FULL JOIN directly — emulate with `LEFT JOIN UNION RIGHT JOIN`." },

        { type: "h3", text: "CROSS JOIN — the Cartesian product" },
        { type: "code", lang: "sql", code: "-- Every (region, month) combination\nSELECT r.region, m.month\nFROM regions r\nCROSS JOIN months m;" },
        { type: "p", text: "If `regions` has 10 rows and `months` has 12, the result has 120. Useful for generating grids, calendars, or filling gaps in time series." },
        { type: "callout", kind: "warn", title: "Accidental CROSS JOIN",
          body: "A JOIN without an `ON` clause becomes a CROSS JOIN silently. A 1,000-row × 1,000,000-row accidental cross join is a billion rows — easy to crash a database." },

        { type: "h3", text: "SELF JOIN — a table joined to itself" },
        { type: "p", text: "Use when rows in a table relate to other rows in the same table. The classic case: an employee hierarchy." },
        { type: "code", lang: "sql", code: "-- Each employee and their manager (manager_id references employees.id)\nSELECT e.name AS employee, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON m.id = e.manager_id;" },
        { type: "p", text: "Aliases are mandatory — without them, both 'employees' would be ambiguous. This is one reason aliases matter." },

        { type: "h3", text: "Finding duplicates with SELF JOIN" },
        { type: "code", lang: "sql", code: "-- Pairs of students with the same email (data quality check)\nSELECT a.id, b.id, a.email\nFROM students a\nJOIN students b\n  ON a.email = b.email AND a.id < b.id;" },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "Which join would you use to generate one row per (salesperson, quarter) pair?",
          options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "FULL JOIN"],
          answer: 2,
          explain: "CROSS JOIN is the Cartesian product — every combination."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "FULL OUTER = both sides, with NULLs for unmatched.",
          "CROSS = every pair — great for grids, risky if unintended.",
          "SELF JOIN = the same table with two aliases — for hierarchies, duplicates, pairs.",
        ]},
      ]
    },

    {
      id: "many-to-many-queries",
      title: "Querying Many-to-Many Relationships",
      slug: "many-to-many-queries",
      difficulty: "intermediate",
      time: "12 min",
      objective: "Navigate junction tables fluently.",
      bigIdea: "N:M queries always traverse three tables: left, junction, right. Think through the path before writing.",
      content: [
        { type: "h3", text: "The shape" },
        { type: "diagram", kind: "nm-path" },
        { type: "code", lang: "sql", code: "-- students ↔ enrollments ↔ courses (N:M)\nSELECT s.first_name, c.title\nFROM students s\nJOIN enrollments e ON e.student_id = s.id\nJOIN courses     c ON c.id = e.course_id\nORDER BY s.last_name;" },

        { type: "h3", text: "Counting the other side" },
        { type: "code", lang: "sql", code: "-- How many courses is each student taking?\nSELECT s.id, s.first_name, COUNT(e.course_id) AS num_courses\nFROM students s\nLEFT JOIN enrollments e ON e.student_id = s.id\nGROUP BY s.id, s.first_name\nORDER BY num_courses DESC;" },

        { type: "h3", text: "Filtering through the junction" },
        { type: "code", lang: "sql", code: "-- Students enrolled in a specific course\nSELECT s.first_name\nFROM students s\nJOIN enrollments e ON e.student_id = s.id\nJOIN courses     c ON c.id = e.course_id\nWHERE c.code = 'CS301';" },

        { type: "h3", text: "Checking both sides simultaneously (students in BOTH courses)" },
        { type: "code", lang: "sql", code: "SELECT s.id, s.first_name\nFROM students s\nJOIN enrollments e1 ON e1.student_id = s.id\nJOIN courses     c1 ON c1.id = e1.course_id AND c1.code = 'CS101'\nJOIN enrollments e2 ON e2.student_id = s.id\nJOIN courses     c2 ON c2.id = e2.course_id AND c2.code = 'CS301';" },
        { type: "p", text: "Pro move: alias the junction twice. Each self-JOIN of the junction pins one course." },

        { type: "h3", text: "Common mistakes" },
        { type: "callout", kind: "warn", title: "Forgetting the junction",
          body: "Trying to `JOIN courses ON courses.student_id = students.id` — the FK you want isn't there. N:M always requires the junction table in the middle." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "N:M = always join through the junction table.",
          "COUNT via LEFT JOIN + GROUP BY to include zero-match rows.",
          "Alias the junction twice when you need to check multiple pairings."
        ]},
      ]
    },

    {
      id: "join-debugging",
      title: "Diagnosing Join Bugs",
      slug: "join-debugging",
      difficulty: "advanced",
      time: "10 min",
      objective: "Detect and fix the most common join errors in your own queries.",
      bigIdea: "If the row count looks wrong, the join is the suspect. Reduce, count, verify.",
      content: [
        { type: "h3", text: "The row-count sanity check" },
        { type: "callout", kind: "rule", title: "Always count after a join",
          body: "`SELECT COUNT(*)` the output, and compare it to what you expect. Unexpected counts = wrong join cardinality." },

        { type: "h3", text: "Common bug signatures" },
        { type: "table", headers: ["Symptom", "Likely cause"], rows: [
          ["SUM is 2× too big", "Joined table has 2 rows per key — duplicate rows or missing filter"],
          ["Missing rows you expected", "INNER JOIN where you needed LEFT JOIN"],
          ["Rows you didn't expect", "Missing filter in the join `ON`"],
          ["Query takes forever", "Missing join condition → CROSS JOIN"],
          ["NULLs where you didn't expect them", "LEFT JOIN side is unexpectedly missing rows"],
        ]},

        { type: "h3", text: "Reduction strategy" },
        { type: "ol", items: [
          "Remove all GROUP BY and aggregates. Look at raw rows.",
          "Limit to a handful of test keys: `WHERE s.id IN (1, 2, 3)`.",
          "Run each JOIN one at a time, counting rows at each step.",
          "Identify where the count jumped unexpectedly — that's your bug."
        ]},

        { type: "h3", text: "Preferring EXISTS for 'has at least one'" },
        { type: "ba",
          left: { title: "Problematic — duplicates from JOIN", code: "SELECT DISTINCT u.id\nFROM users u\nJOIN orders o ON o.user_id = u.id;" },
          right: { title: "Clear — EXISTS", code: "SELECT u.id\nFROM users u\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.user_id = u.id\n);" }},
        { type: "p", text: "EXISTS short-circuits on the first match and does not multiply rows. No DISTINCT needed." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Count rows before and after; unexpected = join bug.",
          "Reduce to a few keys to inspect.",
          "For 'at least one match', prefer EXISTS over JOIN+DISTINCT."
        ]},
      ]
    },
  ]
};
