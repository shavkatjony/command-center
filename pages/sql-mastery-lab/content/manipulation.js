/* =====================================================================
   SECTION 3 — DATA MANIPULATION (DML)
   INSERT, UPDATE, DELETE, UPSERT + safe editing habits
   ===================================================================== */
window.SECTION_MANIPULATION = {
  id: "manipulation",
  index: 3,
  title: "Data Manipulation",
  subtitle: "INSERT, UPDATE, DELETE — and not losing your data",
  blurb: "Writing data is where careers can be made or ended. Every professional has an UPDATE-without-WHERE horror story — here we build the habits that prevent yours.",
  difficulty: "beginner",
  time: "3–4 hours",
  icon: "edit",
  prerequisites: ["foundations", "beginner"],
  keyConcepts: ["INSERT", "UPDATE", "DELETE", "UPSERT", "MERGE", "RETURNING", "Transactions", "Defensive habits"],

  lessons: [
    {
      id: "insert",
      title: "INSERT — Adding Rows",
      slug: "insert",
      difficulty: "beginner",
      time: "10 min",
      objective: "Insert single and multiple rows safely, with named columns and sensible defaults.",
      bigIdea: "Always insert with explicit column names — positional INSERTs break silently when columns are added.",
      content: [
        { type: "h3", text: "Basic insert" },
        { type: "code", lang: "sql", code: "INSERT INTO students (first_name, last_name, email, year)\nVALUES ('Ewa', 'Novak', 'ewa@uni.edu', 2027);" },
        { type: "p", text: "The column list after the table name tells the database which column gets which value. Columns not listed take their `DEFAULT` or `NULL` if allowed." },

        { type: "h3", text: "Why explicit columns matter" },
        { type: "ba",
          left: { title: "Fragile — positional", code: "INSERT INTO students\nVALUES ('Ewa', 'Novak', 'ewa@uni.edu', 2027, NULL);" },
          right: { title: "Safe — named columns", code: "INSERT INTO students\n  (first_name, last_name, email, year)\nVALUES\n  ('Ewa', 'Novak', 'ewa@uni.edu', 2027);" }},
        { type: "callout", kind: "rule", title: "Always name your columns on INSERT",
          body: "A DBA adds a new column tomorrow, your INSERT breaks today. Named columns survive schema evolution." },

        { type: "h3", text: "Multiple rows at once" },
        { type: "code", lang: "sql", code: "INSERT INTO courses (code, title, credits) VALUES\n  ('CS101', 'Intro to Computing', 3),\n  ('CS201', 'Data Structures',     4),\n  ('CS301', 'Databases',           4);" },

        { type: "h3", text: "INSERT ... SELECT (copy from a query)" },
        { type: "code", lang: "sql", code: "INSERT INTO archived_students (id, first_name, last_name)\nSELECT id, first_name, last_name\nFROM students\nWHERE year < 2024;" },
        { type: "p", text: "Useful for bulk imports, moving rows to history tables, or seeding data." },

        { type: "h3", text: "Getting the inserted row back" },
        { type: "code", lang: "sql", code: "-- PostgreSQL & SQLite\nINSERT INTO students (first_name, last_name, email)\nVALUES ('Ewa', 'Novak', 'ewa@uni.edu')\nRETURNING id, created_at;" },
        { type: "p", text: "`RETURNING` is a gift — it atomically returns the new row (including auto-generated id) without a separate SELECT. SQL Server: `OUTPUT INSERTED.*`. MySQL: `LAST_INSERT_ID()`." },

        { type: "h3", text: "Common mistakes" },
        { type: "callout", kind: "warn", title: "Inserting into the wrong column",
          body: "Without named columns, swapping two arguments of the same type silently writes first_name into last_name. Validation constraints may not catch this." },
        { type: "callout", kind: "warn", title: "Forgetting required columns",
          body: "A `NOT NULL` column with no `DEFAULT` forces you to supply a value. The error message is clear — read it." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "Which INSERT survives a future schema change safely?",
          options: [
            "INSERT INTO t VALUES (1, 'a', 'b');",
            "INSERT INTO t (id, first_name, last_name) VALUES (1, 'a', 'b');",
            "INSERT t (1, 'a', 'b');",
            "INSERT * INTO t VALUES (1, 'a', 'b');"
          ],
          answer: 1,
          explain: "Named columns insulate your INSERT from new columns being added to the table."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Always list columns explicitly on INSERT.",
          "Multi-row INSERTs are faster than many single-row inserts.",
          "`INSERT ... SELECT` copies results from a query.",
          "`RETURNING` gets the new row back in one round trip."
        ]},
      ]
    },

    {
      id: "update",
      title: "UPDATE — Changing Existing Rows",
      slug: "update",
      difficulty: "beginner",
      time: "12 min",
      objective: "Update rows precisely and avoid the classic 'UPDATE without WHERE' disaster.",
      bigIdea: "Every UPDATE must have a WHERE. Always preview with a SELECT first. Wrap in a transaction if you're unsure.",
      content: [
        { type: "h3", text: "Basic UPDATE" },
        { type: "code", lang: "sql", code: "UPDATE students\nSET gpa = 3.85\nWHERE id = 42;" },
        { type: "p", text: "Set one or more columns where the condition matches. Without a WHERE, every row is updated." },

        { type: "h3", text: "The defensive habit" },
        { type: "callout", kind: "danger", title: "The UPDATE-without-WHERE disaster",
          body: "Every senior engineer has one of these stories. The preventive habit is simple: always SELECT first, eyeball the count, then UPDATE." },
        { type: "code", lang: "sql", code: "-- Step 1: preview the target rows\nSELECT id, gpa FROM students WHERE id = 42;\n\n-- Step 2: wrap the write in a transaction\nBEGIN;\nUPDATE students SET gpa = 3.85 WHERE id = 42;\n\n-- Step 3: verify\nSELECT id, gpa FROM students WHERE id = 42;\n\n-- Step 4: commit (or ROLLBACK if wrong)\nCOMMIT;" },

        { type: "h3", text: "Multiple columns" },
        { type: "code", lang: "sql", code: "UPDATE students\nSET gpa = 3.85,\n    year = 2027,\n    updated_at = NOW()\nWHERE id = 42;" },

        { type: "h3", text: "UPDATE using another table (UPDATE FROM)" },
        { type: "code", lang: "sql", code: "-- PostgreSQL syntax\nUPDATE students s\nSET gpa = t.new_gpa\nFROM gpa_corrections t\nWHERE s.id = t.student_id;" },
        { type: "p", text: "A common task in ETL: update rows in A using values from B, matched by key. MySQL uses a different syntax (`UPDATE a JOIN b ON …`). Always test on a small set first." },

        { type: "h3", text: "Conditional updates with CASE" },
        { type: "code", lang: "sql", code: "UPDATE students\nSET status = CASE\n  WHEN gpa >= 3.7 THEN 'honors'\n  WHEN gpa >= 3.0 THEN 'ok'\n  ELSE 'at_risk'\nEND;" },

        { type: "h3", text: "RETURNING from UPDATE" },
        { type: "code", lang: "sql", code: "UPDATE students SET gpa = gpa + 0.05\nWHERE id = 42\nRETURNING id, gpa;   -- see the new value in one round trip" },

        { type: "h3", text: "How many rows did it affect?" },
        { type: "p", text: "Every driver returns an 'affected rows' count. Use it — if your UPDATE was meant to change one row and changed 12, something is off." },

        { type: "h3", text: "Common mistakes" },
        { type: "callout", kind: "danger", title: "UPDATE without WHERE", body: "`UPDATE students SET gpa = 4.0;` changes every row. Most DB tools offer a 'safe updates' mode that refuses such statements. Turn it on." },
        { type: "callout", kind: "warn", title: "Non-existent column in SET", body: "You'll get an error, which is fine. Far worse: WHERE refers to a different column than you meant — silent damage." },
        { type: "callout", kind: "warn", title: "UPDATE with join that duplicates rows", body: "If your join produces multiple rows per target, each target gets one of them — usually the last one. Always verify with SELECT first." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [
          {
            q: "Which of these is safest in production?",
            options: [
              "UPDATE users SET active = false;",
              "BEGIN; UPDATE users SET active = false WHERE id = 7; -- check result -- COMMIT;",
              "DROP TABLE users;",
              "UPDATE users SET active = false WHERE 1=1;"
            ],
            answer: 1,
            explain: "Wrap in a transaction, filter specifically, verify before commit. This is the standard defensive pattern."
          }
        ]},

        { type: "h3", text: "Rules" },
        { type: "callout", kind: "rule", title: "Four UPDATE rules", body: "1. Always WHERE, unless you really mean every row.\n2. Always SELECT first with the same WHERE to see what you'll hit.\n3. Wrap destructive work in a transaction.\n4. Trust the affected-rows count — if it's surprising, roll back." },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "UPDATE + WHERE + preview is the three-part habit.",
          "Transactions let you roll back before COMMIT.",
          "UPDATE FROM / UPDATE JOIN lets you pull values from other tables.",
          "`RETURNING` confirms the new values in one trip."
        ]},
      ]
    },

    {
      id: "delete",
      title: "DELETE — Removing Rows (and Soft Delete)",
      slug: "delete",
      difficulty: "beginner",
      time: "10 min",
      objective: "Delete rows safely, understand TRUNCATE, and decide between hard and soft deletion.",
      bigIdea: "DELETE is surgical; TRUNCATE is nuclear. Most production systems prefer soft deletes — flag rather than destroy.",
      content: [
        { type: "h3", text: "DELETE FROM" },
        { type: "code", lang: "sql", code: "DELETE FROM students\nWHERE year < 2020;" },
        { type: "p", text: "Same defensive pattern as UPDATE: SELECT first, transaction, verify, commit." },

        { type: "h3", text: "DELETE vs TRUNCATE" },
        { type: "table", headers: ["", "DELETE", "TRUNCATE"], rows: [
          ["Speed", "Row-by-row, can be slow", "Instant — drops and recreates pages"],
          ["WHERE", "Yes (filtered)", "No — removes all rows"],
          ["Transactional", "Yes — can roll back", "Usually yes, but dialect-dependent"],
          ["Triggers", "Fires row-level triggers", "Does not fire row triggers"],
          ["Auto-increment", "Preserved", "Often reset"],
          ["Use case", "Selective deletion", "Empty a table fast (truncate test data)"],
        ]},
        { type: "callout", kind: "warn", title: "TRUNCATE is often non-transactional in production minds",
          body: "In PostgreSQL it participates in transactions; in MySQL it auto-commits (can't roll back). Know your engine before running TRUNCATE." },

        { type: "h3", text: "Cascading deletes" },
        { type: "p", text: "A foreign key with `ON DELETE CASCADE` automatically deletes child rows when the parent is deleted. This is convenient — and dangerous. Use only when the child rows truly cannot exist without the parent." },
        { type: "code", lang: "sql", code: "CREATE TABLE orders (\n  id INTEGER PRIMARY KEY,\n  customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE\n);\n\n-- Deleting a customer now also deletes their orders.\nDELETE FROM customers WHERE id = 9;" },

        { type: "h3", text: "Soft delete" },
        { type: "p", text: "In most production systems you do not actually delete rows. Instead you add `deleted_at TIMESTAMP NULL`, and filter it out in every query. This gives you: audit trail, undo, referential safety, analytics on churn." },
        { type: "code", lang: "sql", code: "-- Soft delete\nUPDATE users SET deleted_at = NOW() WHERE id = 7;\n\n-- Read only live rows\nSELECT * FROM users WHERE deleted_at IS NULL;" },
        { type: "callout", kind: "tip", title: "Trade-offs of soft delete", body: "Pros: undo, audit, analytics, no cascade surprises.\nCons: every query must filter; indexes grow; you still need a real purge policy for GDPR / retention." },

        { type: "h3", text: "Common mistakes" },
        { type: "callout", kind: "danger", title: "DELETE without WHERE", body: "`DELETE FROM users;` empties the table. Many teams disable `DELETE` without WHERE via a DB-level flag or review rule." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "Which approach gives you an undo path for accidental user deletion?",
          options: ["ON DELETE CASCADE", "TRUNCATE", "Soft delete (deleted_at)", "A daily VACUUM"],
          answer: 2,
          explain: "Soft deletes keep the row; you can unset deleted_at to restore."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "DELETE removes matching rows; TRUNCATE empties the table fast.",
          "ON DELETE CASCADE auto-removes children — powerful and risky.",
          "Prefer soft delete in user-facing systems; plan a purge policy separately."
        ]},
      ]
    },

    {
      id: "upsert",
      title: "UPSERT and MERGE — Insert or Update",
      slug: "upsert",
      difficulty: "beginner",
      time: "12 min",
      objective: "Handle the 'insert-or-update' pattern with the dialect-appropriate tool.",
      bigIdea: "Upsert atomically inserts a new row or updates the existing one — critical for idempotent writes.",
      content: [
        { type: "h3", text: "Why you need this" },
        { type: "p", text: "Imagine an API that receives user updates. You don't know whether the user exists yet. Doing SELECT-then-INSERT-or-UPDATE is racy — two requests can both SELECT 'no row' and both INSERT. The result: a duplicate key error or duplicated row." },
        { type: "p", text: "Upsert is the atomic solution." },

        { type: "h3", text: "PostgreSQL: INSERT ... ON CONFLICT" },
        { type: "code", lang: "sql", code: "INSERT INTO users (email, name, last_seen)\nVALUES ('ewa@x.io', 'Ewa', NOW())\nON CONFLICT (email) DO UPDATE\n  SET name = EXCLUDED.name,\n      last_seen = EXCLUDED.last_seen;" },
        { type: "p", text: "`EXCLUDED` is the would-be-inserted row. You can also say `DO NOTHING` to silently skip duplicates." },

        { type: "h3", text: "MySQL: INSERT ... ON DUPLICATE KEY UPDATE" },
        { type: "code", lang: "sql", code: "INSERT INTO users (email, name, last_seen)\nVALUES ('ewa@x.io', 'Ewa', NOW())\nON DUPLICATE KEY UPDATE\n  name = VALUES(name),\n  last_seen = VALUES(last_seen);" },

        { type: "h3", text: "Standard SQL: MERGE" },
        { type: "code", lang: "sql", code: "MERGE INTO users AS target\nUSING (SELECT 'ewa@x.io' AS email, 'Ewa' AS name) AS src\nON target.email = src.email\nWHEN MATCHED THEN UPDATE SET name = src.name\nWHEN NOT MATCHED THEN INSERT (email, name) VALUES (src.email, src.name);" },
        { type: "p", text: "`MERGE` is the SQL standard answer. Oracle, SQL Server, and PostgreSQL 15+ support it. Great for bulk merges, ETL." },

        { type: "h3", text: "Idempotency in APIs" },
        { type: "callout", kind: "tip", title: "Safe retries",
          body: "If a client retries a request (timeouts, unreliable network), upsert ensures the second attempt doesn't duplicate data. Combine with an `idempotency_key` column for strong guarantees." },

        { type: "h3", text: "Common mistakes" },
        { type: "callout", kind: "warn", title: "SELECT-then-INSERT race", body: "Under concurrency, SELECT-then-INSERT will eventually fail or duplicate. Use the dialect-appropriate UPSERT." },
        { type: "callout", kind: "warn", title: "Conflict target must match a constraint", body: "`ON CONFLICT (email)` requires a UNIQUE or PRIMARY KEY constraint on `email`. Otherwise Postgres cannot know what 'conflict' means." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "Which pattern is safe under concurrent requests?",
          options: [
            "SELECT; if none, INSERT; else UPDATE",
            "INSERT ... ON CONFLICT (email) DO UPDATE ...",
            "BEGIN; SELECT; INSERT; COMMIT;",
            "LOCK TABLE, SELECT, INSERT, UNLOCK"
          ],
          answer: 1,
          explain: "UPSERT is atomic — the database resolves the conflict in one statement."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "UPSERT = insert-or-update atomically.",
          "Postgres: `ON CONFLICT`; MySQL: `ON DUPLICATE KEY UPDATE`; standard: `MERGE`.",
          "Requires a UNIQUE / PRIMARY KEY to resolve conflicts.",
          "Essential for idempotent API writes and ETL loads.",
        ]},
      ]
    },

    {
      id: "safe-editing",
      title: "Safe Editing Habits — A Professional Playbook",
      slug: "safe-editing",
      difficulty: "beginner",
      time: "10 min",
      objective: "Adopt the habits that separate junior and senior engineers when modifying data in production.",
      bigIdea: "Safe editing is a culture, not a command. Build muscle memory around preview, transaction, verify.",
      content: [
        { type: "h3", text: "The six-step habit" },
        { type: "timeline", items: [
          { label: "Step 1", title: "Read the task", body: "Understand exactly which rows should change and why. Write it down in one sentence." },
          { label: "Step 2", title: "Write the WHERE", body: "Write the WHERE first, before the SET or DELETE. SELECT those rows. Verify the count." },
          { label: "Step 3", title: "BEGIN", body: "Open a transaction. You can always ROLLBACK." },
          { label: "Step 4", title: "Run the write", body: "UPDATE or DELETE with RETURNING if supported. Eyeball the affected rows." },
          { label: "Step 5", title: "Verify", body: "Re-SELECT the rows. Do they match the expected after-state?" },
          { label: "Step 6", title: "COMMIT or ROLLBACK", body: "Only COMMIT when you're confident. If anything looks off, ROLLBACK and investigate." },
        ]},

        { type: "h3", text: "Write-safe tools" },
        { type: "ul", items: [
          "Enable 'safe updates' mode in MySQL Workbench — refuses UPDATE/DELETE without WHERE on a key.",
          "Use read-only replicas for analytics. Your analyst's stray `DELETE` can't touch production.",
          "Separate DB users: app user has DML; migration user has DDL. Nobody has both in one session.",
          "Code reviews for every schema change and every manual production write.",
        ]},

        { type: "h3", text: "Backups are not optional" },
        { type: "callout", kind: "rule", title: "Restore before you need it",
          body: "An untested backup is not a backup. Run restore drills quarterly. The first time you restore should not be during the incident." },

        { type: "h3", text: "Audit trails" },
        { type: "p", text: "Most production tables should carry `created_at`, `updated_at`, `created_by`, `updated_by`. For truly sensitive data, shadow the table with a history table." },
        { type: "code", lang: "sql", code: "-- Trigger-based audit shadow\nCREATE TABLE users_history AS SELECT * FROM users WHERE 1=0;\n-- Then a trigger copies OLD rows on UPDATE/DELETE to users_history" },

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Every UPDATE/DELETE in prod: preview → transaction → verify → commit.",
          "Database-level safeguards beat individual discipline.",
          "Backups and audit trails are essential, not 'nice to have'.",
        ]},
      ]
    },
  ]
};
