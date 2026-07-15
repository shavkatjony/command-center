/* =====================================================================
   SECTION 7 — ADVANCED SQL
   Views, procedures, triggers, transactions, indexes, optimization
   ===================================================================== */
window.SECTION_ADVANCED = {
  id: "advanced",
  index: 7,
  title: "Advanced SQL",
  subtitle: "Views, transactions, indexes, and performance",
  blurb: "The machinery of professional databases: abstractions, atomic operations, performance, and security.",
  difficulty: "advanced",
  time: "6–8 hours",
  icon: "gear",
  prerequisites: ["intermediate"],
  keyConcepts: ["View", "Materialized view", "Transaction", "ACID", "Isolation", "Index", "Execution plan"],

  lessons: [
    {
      id: "views",
      title: "Views and Materialized Views",
      slug: "views",
      difficulty: "advanced",
      time: "12 min",
      objective: "Understand views as named queries and materialized views as cached snapshots.",
      bigIdea: "A view is a saved query; a materialized view is a saved result. One is logic; the other is data.",
      content: [
        { type: "h3", text: "Regular views" },
        { type: "code", lang: "sql", code: "CREATE VIEW honors_students AS\nSELECT id, first_name, last_name, gpa\nFROM students\nWHERE gpa >= 3.7;\n\n-- Use it like a table\nSELECT COUNT(*) FROM honors_students;" },
        { type: "p", text: "A view is not stored data — it's a stored query. Each time you query the view, the engine runs the underlying SELECT. Views give you abstraction, reuse, and a layer of security (you can grant access to a view without granting access to the underlying table)." },

        { type: "h3", text: "Updatable views" },
        { type: "p", text: "Simple views over one table can sometimes be updated directly — INSERT/UPDATE/DELETE propagates. Complex views (with JOINs, aggregates, UNIONs) are typically read-only. Each dialect has its own rules; use `INSTEAD OF` triggers when you need write access." },

        { type: "h3", text: "Materialized views" },
        { type: "code", lang: "sql", code: "CREATE MATERIALIZED VIEW daily_revenue AS\nSELECT DATE_TRUNC('day', created_at) AS day, SUM(total) AS revenue\nFROM orders\nWHERE status = 'paid'\nGROUP BY 1;\n\n-- Refresh when underlying data changes\nREFRESH MATERIALIZED VIEW daily_revenue;" },
        { type: "p", text: "Materialized views *store* the query result. Later reads hit the stored table — fast. Trade-off: the data is stale until you refresh." },

        { type: "h3", text: "When to use which" },
        { type: "table", headers: ["Use case", "Choose"], rows: [
          ["Simple abstraction / security layer", "View"],
          ["Reports that aggregate millions of rows", "Materialized view"],
          ["Real-time correctness needed", "View"],
          ["Periodic refresh is acceptable (e.g., hourly)", "Materialized view"],
        ]},

        { type: "callout", kind: "rule", title: "Views are not performance fixes",
          body: "A view just wraps a query. If the query is slow, the view is slow. Use materialized views, indexes, or query tuning for performance." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "View = saved query; runs every time.",
          "Materialized view = saved result; needs refresh.",
          "Views are for abstraction; materialized views for precomputed performance.",
        ]},
      ]
    },

    {
      id: "procedures-functions",
      title: "Stored Procedures and Functions",
      slug: "procedures-functions",
      difficulty: "advanced",
      time: "12 min",
      objective: "Write reusable server-side logic — and know when to avoid it.",
      bigIdea: "Stored code runs inside the database. Powerful — but couples business logic to the DB. Use with care.",
      content: [
        { type: "h3", text: "Function vs procedure" },
        { type: "ul", items: [
          "**Function:** returns a value, usable in SELECT. No transaction control.",
          "**Procedure:** executed via CALL; can commit/rollback; returns via OUT parameters.",
        ]},

        { type: "h3", text: "A scalar function (PostgreSQL)" },
        { type: "code", lang: "sql", code: "CREATE FUNCTION student_full_name(s students)\nRETURNS text\nLANGUAGE sql\nIMMUTABLE\nAS $$\n  SELECT s.first_name || ' ' || s.last_name\n$$;\n\nSELECT id, student_full_name(students.*) FROM students;" },

        { type: "h3", text: "A procedure with transaction control" },
        { type: "code", lang: "sql", code: "CREATE PROCEDURE enroll_student(p_student_id INT, p_course_id INT)\nLANGUAGE plpgsql\nAS $$\nBEGIN\n  INSERT INTO enrollments (student_id, course_id, enrolled_on)\n  VALUES (p_student_id, p_course_id, CURRENT_DATE);\n\n  UPDATE students SET total_credits = total_credits +\n    (SELECT credits FROM courses WHERE id = p_course_id)\n  WHERE id = p_student_id;\n\n  COMMIT;\nEND;\n$$;\n\nCALL enroll_student(42, 7);" },

        { type: "h3", text: "When to use server-side code" },
        { type: "callout", kind: "tip", title: "Good cases", body: "Heavy data transformations, integrity-critical multi-step operations that must be atomic and close to the data, security-sensitive logic you want behind DB privileges." },
        { type: "callout", kind: "warn", title: "Bad cases", body: "Business logic that changes often, logic you'll unit-test heavily, anything you want observable in your application layer's tracing/logging. Versioning SQL code and testing it is painful." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Functions return values; procedures orchestrate with transaction control.",
          "Great for data-heavy, atomic, security-scoped operations.",
          "Avoid putting rapidly-changing business rules in the DB — they become hard to evolve."
        ]},
      ]
    },

    {
      id: "triggers",
      title: "Triggers — Reacting to Changes",
      slug: "triggers",
      difficulty: "advanced",
      time: "10 min",
      objective: "Use triggers for audit, derived values, and constraints — and be aware of their pitfalls.",
      bigIdea: "A trigger fires on INSERT/UPDATE/DELETE automatically. Useful for auditing and derived columns — dangerous as hidden logic.",
      content: [
        { type: "h3", text: "A simple audit trigger" },
        { type: "code", lang: "sql", code: "CREATE TABLE students_audit (\n  event_id   SERIAL PRIMARY KEY,\n  action     TEXT,\n  row_id     INT,\n  old_gpa    NUMERIC,\n  new_gpa    NUMERIC,\n  changed_at TIMESTAMPTZ DEFAULT NOW()\n);\n\nCREATE OR REPLACE FUNCTION log_gpa_change() RETURNS TRIGGER AS $$\nBEGIN\n  IF OLD.gpa IS DISTINCT FROM NEW.gpa THEN\n    INSERT INTO students_audit (action, row_id, old_gpa, new_gpa)\n    VALUES (TG_OP, OLD.id, OLD.gpa, NEW.gpa);\n  END IF;\n  RETURN NEW;\nEND;\n$$ LANGUAGE plpgsql;\n\nCREATE TRIGGER student_gpa_audit\nAFTER UPDATE ON students\nFOR EACH ROW EXECUTE FUNCTION log_gpa_change();" },

        { type: "h3", text: "Trigger timing" },
        { type: "ul", items: [
          "**BEFORE** — can modify NEW; used to validate or normalize input.",
          "**AFTER** — sees final state; used for audit logging or downstream writes.",
          "**INSTEAD OF** — on views; you write the underlying write logic.",
        ]},

        { type: "h3", text: "Pitfalls" },
        { type: "callout", kind: "danger", title: "Hidden logic is hard to debug",
          body: "'Why did this row appear?' The answer — a trigger — is invisible in application code and stack traces. Document every trigger; use sparingly." },
        { type: "callout", kind: "warn", title: "Trigger cascades",
          body: "A trigger that writes to another table, which has its own trigger, which writes back — easy to build, hard to unwind." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Triggers react to INSERT/UPDATE/DELETE automatically.",
          "Great for audit and derived values; document and test.",
          "Avoid triggers that encode core business rules — keep logic visible."
        ]},
      ]
    },

    {
      id: "transactions",
      title: "Transactions and ACID",
      slug: "transactions",
      difficulty: "advanced",
      time: "16 min",
      objective: "Master transactions and what ACID guarantees mean in practice.",
      bigIdea: "A transaction is an atomic unit of work. ACID is the database's promise that your data stays honest under failure.",
      content: [
        { type: "h3", text: "A transaction" },
        { type: "code", lang: "sql", code: "BEGIN;\n\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nUPDATE accounts SET balance = balance + 100 WHERE id = 2;\n\n-- Either both go through, or neither.\nCOMMIT;" },
        { type: "p", text: "Without transactions, a crash between the two UPDATEs would lose money. With them, both land or both don't." },

        { type: "h3", text: "ACID" },
        { type: "table", headers: ["Letter", "Guarantee"], rows: [
          ["Atomicity", "All or nothing — partial work is never visible."],
          ["Consistency", "The database moves from a valid state to another valid state (constraints hold)."],
          ["Isolation", "Concurrent transactions do not see each other's partial changes (controllable levels)."],
          ["Durability", "Once committed, the change survives crashes, power loss, reboot."],
        ]},

        { type: "h3", text: "Isolation levels" },
        { type: "table", headers: ["Level", "Prevents", "Still allows"], rows: [
          ["READ UNCOMMITTED", "nothing", "dirty reads"],
          ["READ COMMITTED (common default)", "dirty reads", "non-repeatable reads, phantoms"],
          ["REPEATABLE READ", "dirty + non-repeatable reads", "phantoms (in standard; not in Postgres MVCC)"],
          ["SERIALIZABLE", "everything — transactions appear to run one at a time", "slowest; may abort on conflict"],
        ]},
        { type: "p", text: "Postgres defaults to READ COMMITTED. MySQL (InnoDB) defaults to REPEATABLE READ. Know your default." },

        { type: "h3", text: "SAVEPOINT" },
        { type: "code", lang: "sql", code: "BEGIN;\nINSERT INTO orders ...;\nSAVEPOINT after_order;\nINSERT INTO order_items ...;\n-- If this fails:\nROLLBACK TO after_order;\n-- continue with other work, then COMMIT;" },

        { type: "h3", text: "Deadlocks" },
        { type: "p", text: "Two transactions each hold a lock the other wants. The DB detects this and aborts one — you retry. The defense: consistent lock order across your code." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "What does the 'A' in ACID stand for?",
          options: ["Anonymous", "Atomic", "Automatic", "Aligned"],
          answer: 1,
          explain: "Atomicity — all operations in a transaction succeed or none do."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Transactions group statements into atomic units.",
          "ACID = Atomicity, Consistency, Isolation, Durability.",
          "Choose isolation levels consciously; know your default.",
          "Deadlocks happen; design lock order and retry logic."
        ]},
      ]
    },

    {
      id: "concurrency",
      title: "Concurrency and Locking",
      slug: "concurrency",
      difficulty: "advanced",
      time: "12 min",
      objective: "Recognize race conditions and write code that cooperates with the DB's locking.",
      bigIdea: "Multiple transactions run simultaneously. The database mediates with locks. Knowing this lets you avoid race conditions.",
      content: [
        { type: "h3", text: "Race condition example" },
        { type: "code", lang: "sql", code: "-- Two users buy the last ticket simultaneously\n-- Without proper locking:\nSELECT remaining FROM tickets WHERE id = 1;   -- both read 1\nUPDATE tickets SET remaining = 0 WHERE id = 1;-- both update\n-- Now we've sold 2 tickets for 1 seat." },
        { type: "p", text: "Fix with atomic update or explicit lock:" },
        { type: "code", lang: "sql", code: "-- Atomic decrement\nUPDATE tickets\nSET remaining = remaining - 1\nWHERE id = 1 AND remaining > 0\nRETURNING remaining;\n\n-- Or pessimistic lock: SELECT ... FOR UPDATE\nBEGIN;\nSELECT remaining FROM tickets WHERE id = 1 FOR UPDATE;\n-- ...\nUPDATE tickets SET remaining = remaining - 1 WHERE id = 1;\nCOMMIT;" },

        { type: "h3", text: "Lock types" },
        { type: "ul", items: [
          "**Shared lock (S)** — many can read, nobody writes.",
          "**Exclusive lock (X)** — only one session; blocks others.",
          "**Row vs table locks.** Row locks scale better. Table locks stop everyone.",
          "**Predicate locks / gap locks.** Protect ranges — how SERIALIZABLE actually works."
        ]},

        { type: "h3", text: "Optimistic vs pessimistic concurrency" },
        { type: "table", headers: ["Approach", "How", "Best for"], rows: [
          ["Pessimistic", "Lock upfront (SELECT … FOR UPDATE)", "Contended resources"],
          ["Optimistic", "Version column; retry on conflict", "Low contention, high throughput"],
        ]},
        { type: "code", lang: "sql", code: "-- Optimistic\nUPDATE orders\nSET status = 'paid', version = version + 1\nWHERE id = 7 AND version = 3;\n-- If 0 rows affected, another transaction updated first — retry." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Concurrency bugs are silent — tests often miss them.",
          "Atomic UPDATE or explicit locks prevent double-spend patterns.",
          "Choose optimistic vs pessimistic based on contention.",
        ]},
      ]
    },

    {
      id: "indexes",
      title: "Indexes — The Foundation of Performance",
      slug: "indexes",
      difficulty: "advanced",
      time: "18 min",
      objective: "Understand index types, when they help, when they hurt.",
      bigIdea: "An index is a data structure that lets the engine find rows without scanning. Every professional SQL user has a mental model of indexes.",
      content: [
        { type: "h3", text: "Why indexes matter" },
        { type: "p", text: "Without an index, `WHERE email = 'x'` reads every row — a *sequential scan*. With a B-tree index on email, the engine finds the row in O(log n) time. On a billion-row table, that's the difference between 20 ms and 20 minutes." },

        { type: "h3", text: "B-tree indexes (the default)" },
        { type: "code", lang: "sql", code: "CREATE INDEX idx_students_email ON students(email);\nCREATE UNIQUE INDEX idx_students_email_unique ON students(email);" },
        { type: "ul", items: [
          "Great for equality (`=`) and ranges (`<`, `<=`, `BETWEEN`).",
          "Ordered: `ORDER BY email` can read directly from the index.",
          "Composite: `(last_name, first_name)` — leftmost-prefix rule applies."
        ]},

        { type: "h3", text: "The leftmost-prefix rule" },
        { type: "p", text: "A composite index on `(a, b, c)` helps queries filtering on `a`, `a & b`, or `a & b & c` — not on `b` alone or `c` alone. Order your columns with this in mind." },

        { type: "h3", text: "Other index types (PostgreSQL)" },
        { type: "table", headers: ["Type", "Best for"], rows: [
          ["B-tree", "Equality, range, ORDER BY (default)"],
          ["Hash", "Equality only"],
          ["GIN", "Arrays, JSONB, full-text"],
          ["GiST", "Geometric, range types"],
          ["BRIN", "Huge append-only tables with natural correlation"],
        ]},

        { type: "h3", text: "Partial and functional indexes" },
        { type: "code", lang: "sql", code: "-- Partial: index only active rows\nCREATE INDEX idx_live_users ON users(email) WHERE deleted_at IS NULL;\n\n-- Functional: index the result of an expression\nCREATE INDEX idx_lower_email ON users(LOWER(email));\n-- Now queries with WHERE LOWER(email) = ... can use the index." },

        { type: "h3", text: "When NOT to index" },
        { type: "callout", kind: "warn", title: "Indexes are not free",
          body: "Every INSERT/UPDATE/DELETE must also update the index. Heavy write tables with too many indexes get slow. Add the indexes your queries need — and no more." },

        { type: "h3", text: "Reading an execution plan" },
        { type: "code", lang: "sql", code: "EXPLAIN ANALYZE\nSELECT * FROM students WHERE email = 'amina@uni.edu';" },
        { type: "ul", items: [
          "**Seq Scan** — reading every row. Usually a red flag on big tables with a filter.",
          "**Index Scan / Index Only Scan** — good. Used the index.",
          "**Bitmap Heap Scan** — combines index lookups when many match.",
          "**Nested Loop / Hash Join / Merge Join** — join algorithms; each has its sweet spot."
        ]},
        { type: "callout", kind: "tip", title: "EXPLAIN ANALYZE actually runs the query",
          body: "So on production, use `EXPLAIN` (without ANALYZE) to see the plan without executing. On a read replica or dev environment, `EXPLAIN ANALYZE` gives real timings." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [
          {
            q: "Your query filters on `WHERE country = 'DE' AND created_at > '2026-01-01'`. Which composite index is best?",
            options: [
              "(created_at)",
              "(country)",
              "(country, created_at)",
              "(created_at, country)"
            ],
            answer: 2,
            explain: "Put equality columns first, then range columns. `(country, created_at)` narrows by country, then scans a range."
          },
          {
            q: "Why does `WHERE LOWER(email) = 'x'` not use an index on email?",
            options: [
              "Indexes cannot be used in WHERE",
              "The function wraps the column, so the engine can't match the raw column value",
              "LOWER returns NULL",
              "Because of NULL behavior"
            ],
            answer: 1,
            explain: "Apply a function to a column and you lose index usage — unless you also create a functional index on LOWER(email)."
          }
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Indexes turn scans into lookups.",
          "Composite indexes follow the leftmost-prefix rule.",
          "Partial and functional indexes handle specialized cases.",
          "Read execution plans — they tell the truth.",
        ]},
      ]
    },

    {
      id: "query-optimization",
      title: "Query Optimization — Habits of Fast SQL",
      slug: "query-optimization",
      difficulty: "advanced",
      time: "14 min",
      objective: "Recognize patterns that make queries fast vs slow; refactor accordingly.",
      bigIdea: "Slow queries rarely need exotic tricks. They usually need one of five things: an index, fewer rows, less work per row, a better join, or a different algorithm.",
      content: [
        { type: "h3", text: "The optimization loop" },
        { type: "ol", items: [
          "Reproduce with realistic data.",
          "EXPLAIN ANALYZE to see the plan and timings.",
          "Identify the bottleneck (slow scan? bad join? too much data?).",
          "Hypothesize a fix (index, rewrite, materialize).",
          "Measure again. If better, done. If not, try another.",
        ]},

        { type: "h3", text: "Common wins" },
        { type: "table", headers: ["Symptom", "Fix"], rows: [
          ["Seq scan on big filtered table", "Add appropriate index"],
          ["Index not used (function on column)", "Rewrite or make functional index"],
          ["SELECT * returning 100 columns", "Select only what you need"],
          ["GROUP BY on full table when you only need top 10", "Add filter first, limit rows"],
          ["Nested Loop over big tables", "Check join columns for indexes; maybe hash join is better"],
          ["OFFSET 100000", "Switch to keyset pagination"],
          ["Many small queries (N+1)", "Replace with one JOIN"],
        ]},

        { type: "h3", text: "Statistics matter" },
        { type: "p", text: "The optimizer uses statistics (row counts, distributions) to choose plans. Stale stats → bad plans. Run `ANALYZE table_name;` after large data changes. Most databases have auto-analyze; tune it if stats go stale." },

        { type: "h3", text: "Don't guess — measure" },
        { type: "callout", kind: "rule", title: "Measure before and after",
          body: "Every optimization claim must be backed by a before/after `EXPLAIN ANALYZE`. 'It feels faster' is not data." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Optimization is a loop: measure → hypothesize → change → measure.",
          "Most wins come from indexes, less data, and better joins.",
          "Keep statistics fresh; the optimizer relies on them.",
        ]},
      ]
    },

    {
      id: "security-permissions",
      title: "Security and Permissions",
      slug: "security-permissions",
      difficulty: "advanced",
      time: "10 min",
      objective: "Grant least-privilege access, manage roles, and protect against SQL injection.",
      bigIdea: "Security is layered: database roles limit damage; parameterized queries prevent injection; encryption protects at rest.",
      content: [
        { type: "h3", text: "Roles and privileges" },
        { type: "code", lang: "sql", code: "CREATE ROLE app_read;\nCREATE ROLE app_write;\n\nGRANT SELECT ON students TO app_read;\nGRANT INSERT, UPDATE, DELETE ON students TO app_write;\n\n-- Make a user and assign roles\nCREATE USER app_service WITH PASSWORD 'strong-password';\nGRANT app_read, app_write TO app_service;" },

        { type: "h3", text: "Row-level security (PostgreSQL)" },
        { type: "code", lang: "sql", code: "ALTER TABLE documents ENABLE ROW LEVEL SECURITY;\n\nCREATE POLICY tenant_isolation ON documents\n  USING (tenant_id = current_setting('app.tenant_id')::INT);" },

        { type: "h3", text: "Least privilege" },
        { type: "callout", kind: "rule", title: "The two-user pattern",
          body: "App user: DML only (SELECT/INSERT/UPDATE/DELETE). Migration user: DDL. Nobody uses `postgres` or `root` for application traffic. Ever." },

        { type: "h3", text: "SQL injection — the one vuln to drill into your brain" },
        { type: "ba",
          left: { title: "VULNERABLE — string concatenation", code: "query = \"SELECT * FROM users WHERE email = '\" + email + \"'\"" },
          right: { title: "SAFE — parameterized", code: "query = \"SELECT * FROM users WHERE email = $1\"\ndb.query(query, [email])" }},
        { type: "p", text: "Parameterized queries send the SQL text and the values separately. The database never parses user input as SQL. Use them everywhere, every time, no exceptions." },

        { type: "h3", text: "Encryption" },
        { type: "ul", items: [
          "**At rest:** the filesystem or DB-level encryption protects stolen disks.",
          "**In transit:** TLS between app and DB protects the wire.",
          "**Application-level:** encrypt sensitive columns (e.g., PII) in your app before insert."
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Assign the smallest privilege that works.",
          "Two-user pattern: app user for DML, migration user for DDL.",
          "Parameterized queries prevent SQL injection — no exceptions.",
          "Layer encryption at rest, in transit, and application-level."
        ]},
      ]
    },
  ]
};
