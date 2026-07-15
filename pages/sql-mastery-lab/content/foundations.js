/* =====================================================================
   SECTION 1 — FOUNDATIONS
   From zero to "I understand what SQL is and why it exists"
   ===================================================================== */
window.SECTION_FOUNDATIONS = {
  id: "foundations",
  index: 1,
  title: "Foundations",
  subtitle: "What databases and SQL actually are",
  blurb: "Before any syntax, understand the world SQL lives in: what a database is, why relational databases dominate, and how rows and tables map to real information.",
  difficulty: "beginner",
  time: "2–3 hours",
  icon: "database",
  prerequisites: [],
  keyConcepts: ["Database", "Schema", "Relation", "Row", "Column", "Primary key", "Foreign key", "Constraint"],

  lessons: [
    {
      id: "what-is-a-database",
      title: "What is a Database?",
      slug: "what-is-a-database",
      difficulty: "beginner",
      time: "12 min",
      objective: "Understand what a database is, why it is different from files, and where SQL fits.",
      bigIdea: "A database is an organized collection of data that can be queried, updated, and protected by rules.",
      content: [
        { type: "h3", text: "The big idea" },
        { type: "p", text: "Everywhere you look — banking apps, social networks, airline bookings, supermarkets — there is a database behind the scenes. A database is simply an organized system for storing information so that it can be reliably retrieved, updated, and protected." },
        { type: "p", text: "You could try to store information in text files or spreadsheets. That works for a while, but as the data grows, as many people start using it at once, as the rules of the business grow more complex, and as correctness becomes critical, text files and spreadsheets collapse. Databases were invented to solve that." },

        { type: "h3", text: "Why databases exist" },
        { type: "ul", items: [
          "**Speed at scale.** Databases can find a row among billions in milliseconds.",
          "**Concurrency.** Many users can read and write at the same time without corrupting data.",
          "**Integrity.** The database enforces rules ('email must be unique', 'age must be ≥ 0').",
          "**Durability.** If the power goes out mid-transaction, committed work is not lost.",
          "**Security.** Users only see what they are authorized to see.",
          "**Queryability.** You can ask *questions* of the data, not just read it row by row."
        ]},

        { type: "callout", kind: "info", title: "Mental model",
          body: "Think of a database as a library with a librarian. The librarian enforces rules, indexes books for fast lookup, tracks who has what, and never lets two people check out the same copy at once." },

        { type: "h3", text: "Files vs spreadsheets vs databases" },
        { type: "diagram", kind: "files-vs-db" },
        { type: "p", text: "A spreadsheet is great for one person with one small dataset. A database is built for thousands of users, millions of rows, and years of evolving requirements." },

        { type: "h3", text: "Where SQL fits" },
        { type: "p", text: "SQL (Structured Query Language) is the language you use to talk to relational databases. You write a SQL query that says *what* you want, and the database engine figures out *how* to get it." },
        { type: "code", lang: "sql", code: "SELECT name, email FROM students WHERE graduation_year = 2026;" },
        { type: "p", text: "This one line can run over a billion rows and return the answer in milliseconds. That is the power of SQL." },

        { type: "h3", text: "Common types of databases" },
        { type: "table", headers: ["Type", "Examples", "Best for"], rows: [
          ["Relational (SQL)", "PostgreSQL, MySQL, SQLite, Oracle, SQL Server", "Structured data, transactions, reporting"],
          ["Document", "MongoDB, CouchDB", "Flexible schemas, nested objects"],
          ["Key-value", "Redis, DynamoDB", "Caching, very fast lookups"],
          ["Graph", "Neo4j", "Networks, relationships (social, fraud)"],
          ["Columnar / OLAP", "BigQuery, Snowflake, ClickHouse", "Analytics over billions of rows"],
          ["Search", "Elasticsearch", "Full-text search, ranking"],
        ]},
        { type: "p", text: "Most production systems today combine *several* of these. Still, the relational SQL database remains the bedrock — it is where the source of truth lives." },

        { type: "h3", text: "Common mistakes beginners make" },
        { type: "callout", kind: "warn", title: "Confusing 'database' and 'database management system'",
          body: "A *database* is the actual data. A *DBMS* (like PostgreSQL) is the software that manages databases. One DBMS server can host many databases." },
        { type: "callout", kind: "warn", title: "Thinking SQL = databases",
          body: "SQL is a *language*. Many databases speak it (PostgreSQL, MySQL, SQLite…), each with small dialect differences. We will point those out throughout the course." },

        { type: "h3", text: "Critical rules" },
        { type: "callout", kind: "rule", title: "Three rules for the rest of your career", body: "1. **Data outlives code.** Your table will still be there in 10 years. Design carefully.\n2. **Every query is a question.** Learn to think in questions, not commands.\n3. **Trust the engine.** Databases are decades of optimization. Work with them, not against them." },

        { type: "h3", text: "Quick self-check" },
        { type: "quiz", questions: [
          {
            q: "Which of the following is the clearest definition of a database?",
            options: [
              "A file full of data",
              "A spreadsheet stored on a server",
              "An organized system for storing, retrieving, and protecting data",
              "The Excel tab that holds your data"
            ],
            answer: 2,
            explain: "A database is an organized system — not just storage. The system enforces rules, handles concurrency, and ensures durability."
          },
          {
            q: "SQL is:",
            options: [
              "A specific database product",
              "A programming language like Python",
              "A declarative query language for relational databases",
              "Only used for reading data"
            ],
            answer: 2,
            explain: "SQL describes *what* you want, and the engine decides *how* to get it. It handles reads, writes, and schema changes."
          }
        ]},

        { type: "h3", text: "Practice tasks" },
        { type: "ol", items: [
          "Open the Practice Lab (from the top nav), pick the **University** database, and run `SELECT * FROM students LIMIT 5;`",
          "Identify five applications you used today that must have a database behind them. For each, write one sentence about what the database probably stores.",
          "Write a short paragraph (in Notes) describing the difference between a database and a DBMS in your own words.",
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "A database is an organized system for data — not just storage.",
          "Relational databases are the default starting point for most business systems.",
          "SQL is the declarative language for asking questions of relational databases.",
          "Different database types exist for different problems; relational is the default.",
        ]},

        { type: "h3", text: "Glossary" },
        { type: "glossary", terms: ["database", "dbms", "relational", "query", "schema"] },

        { type: "h3", text: "External resources" },
        { type: "ul", items: [
          "**Docs:** [PostgreSQL: What is a database](https://www.postgresql.org/docs/current/tutorial-concepts.html)",
          "**Reading:** Codd's 1970 paper, 'A Relational Model of Data for Large Shared Data Banks' (the foundation)",
          "**Video:** freeCodeCamp — *SQL Tutorial - Full Database Course for Beginners*"
        ]},
      ]
    },

    {
      id: "why-sql-exists",
      title: "Why SQL Exists",
      slug: "why-sql-exists",
      difficulty: "beginner",
      time: "8 min",
      objective: "Appreciate why a declarative, set-based query language was invented — and why it is still dominant 50 years later.",
      bigIdea: "SQL lets you describe what data you want, not how to find it. That separation is why SQL still dominates.",
      content: [
        { type: "h3", text: "The problem SQL solved" },
        { type: "p", text: "In the 1960s, querying data meant writing low-level procedural code: open file, seek byte, read record, compare field, loop. Any change to the data layout broke every program that touched it." },
        { type: "p", text: "Edgar F. Codd proposed a *relational model* in 1970: organize data as tables (relations) with rows and columns, and query them with *set-based* logic. SQL was born from this." },

        { type: "h3", text: "Declarative vs procedural" },
        { type: "ba", left: { title: "Procedural (what we had before)", code: "open file students.dat\nfor each record r:\n  if r.year == 2026 and r.gpa > 3.5:\n    print r.name" }, right: { title: "Declarative SQL", code: "SELECT name\nFROM students\nWHERE year = 2026 AND gpa > 3.5;" }},
        { type: "p", text: "The SQL version is shorter, safer, easier to read — and crucially, the database can decide *how* to execute it. It might use an index, parallelize, or read from cache. You just say what you want." },

        { type: "h3", text: "Why SQL won" },
        { type: "ul", items: [
          "**Standardized.** ANSI SQL means skills transfer across products.",
          "**Declarative.** Shorter, clearer, safer than procedural code.",
          "**Set-oriented.** Think in sets, not loops — the engine optimizes.",
          "**Mature.** 50+ years of optimization in engines like PostgreSQL and Oracle.",
          "**Universal.** Every backend, ETL tool, and analytics platform speaks SQL.",
        ]},

        { type: "callout", kind: "tip", title: "Why this matters",
          body: "You will learn many languages in your career. SQL is one you will never stop using. It outlives frameworks, languages, and fashions." },

        { type: "h3", text: "Common mistakes" },
        { type: "callout", kind: "warn", title: "Writing SQL as if it were a for-loop", body: "New learners often want to 'step through rows one by one.' Don't. Think in sets: 'the set of students where year = 2026.' That is the SQL mindset." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "What does 'declarative' mean in SQL?",
          options: ["You must declare every variable first", "You describe what you want, not how to get it", "You must declare a procedure before calling it", "You write in uppercase only"],
          answer: 1,
          explain: "SQL is declarative: you specify the result; the engine chooses the execution plan."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "SQL separates *what* from *how* — you declare, the engine executes.",
          "Set-based thinking is the core mental shift for writing good SQL.",
          "SQL is standardized, mature, and ubiquitous — an unusually durable skill.",
        ]},
      ]
    },

    {
      id: "tables-rows-columns",
      title: "Tables, Rows, and Columns",
      slug: "tables-rows-columns",
      difficulty: "beginner",
      time: "10 min",
      objective: "Understand the anatomy of a relational table and the vocabulary used to describe it.",
      bigIdea: "A relational table is a set of rows sharing the same columns. Every column has a type; every row represents one entity.",
      content: [
        { type: "h3", text: "The anatomy of a table" },
        { type: "p", text: "A *table* is a grid. Each *column* has a name and a type. Each *row* is one entity (one student, one order, one transaction). A *cell* is where a row meets a column." },
        { type: "diagram", kind: "anatomy" },

        { type: "h3", text: "Vocabulary" },
        { type: "table", headers: ["Informal", "Formal", "Meaning"], rows: [
          ["Table", "Relation", "A named collection of rows with the same columns"],
          ["Row", "Tuple / record", "One instance — one student, one order"],
          ["Column", "Attribute / field", "A named typed property of the rows"],
          ["Cell", "Value", "A single piece of data"],
          ["Type", "Domain", "The set of allowed values (e.g., INTEGER, TEXT, DATE)"],
        ]},

        { type: "h3", text: "Example: the `students` table" },
        { type: "sqltable", headers: ["id", "first_name", "last_name", "email", "year", "gpa"], rows: [
          [1, "Amina", "Hassan", "amina@uni.edu", 2026, 3.91],
          [2, "Bernd", "Kohler", "bernd@uni.edu", 2025, 3.42],
          [3, "Chen", "Wei", "chen@uni.edu", 2027, 3.78],
          [4, "Dmitry", "Ivanov", "dmitry@uni.edu", 2026, "NULL"],
        ]},
        { type: "p", text: "Observe:" },
        { type: "ul", items: [
          "Each column has a specific type (`id` is INTEGER, `gpa` is numeric, `year` is INTEGER).",
          "Every row has the *same columns* — none can skip one.",
          "Some cells may be `NULL`, meaning 'unknown / not applicable.' This is not zero. We will cover NULL thoroughly.",
          "Rows have no inherent order. If you want order, you must ask for it with `ORDER BY`.",
          "No two rows are exactly the same — a primary key guarantees uniqueness.",
        ]},

        { type: "callout", kind: "rule", title: "The zero-order rule",
          body: "Do not rely on the physical order of rows. A table is a *set*. If you want a particular order, you must specify it with `ORDER BY`." },

        { type: "h3", text: "Row vs column — what goes where?" },
        { type: "ul", items: [
          "**Rows** = different things of the same kind. Each student is a row.",
          "**Columns** = different properties of that kind of thing. Name, email, gpa are columns."
        ]},
        { type: "callout", kind: "warn", title: "Common beginner mistake", body: "Storing multiple values in one cell ('email1, email2, email3'). That breaks the relational model — each cell should hold *one* value. If a student can have multiple emails, you need another table (we will cover this in 'Relationships')." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "Which statement is true about a relational table?",
          options: ["Rows are ordered by insertion time", "Every row has the same columns", "A cell can hold multiple values", "NULL is equal to zero"],
          answer: 1,
          explain: "By definition, every row has the same set of columns. Rows are unordered, cells hold atomic values, and NULL is not zero."
        }]},

        { type: "h3", text: "Practice" },
        { type: "ol", items: [
          "In the Practice Lab, run `SELECT * FROM students LIMIT 10;` and identify the columns and their apparent types.",
          "Write down what each row of the `orders` table represents in the e-commerce database.",
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "A table is a set of rows with the same columns.",
          "Each column has a name and a type.",
          "Rows are unordered — use `ORDER BY` for order.",
          "Each cell holds one atomic value; NULL is its own idea (not zero, not empty string).",
        ]},
      ]
    },

    {
      id: "keys-and-relationships",
      title: "Keys and Relationships",
      slug: "keys-and-relationships",
      difficulty: "beginner",
      time: "15 min",
      objective: "Understand primary keys, foreign keys, and the three core relationship types.",
      bigIdea: "Relationships are the whole point of relational databases. Keys are how tables refer to each other.",
      content: [
        { type: "h3", text: "Primary key" },
        { type: "p", text: "A *primary key* is a column (or set of columns) that uniquely identifies each row. It is the row's passport. Two students cannot share the same `id`." },
        { type: "code", lang: "sql", code: "CREATE TABLE students (\n  id         INTEGER PRIMARY KEY,\n  first_name TEXT    NOT NULL,\n  last_name  TEXT    NOT NULL,\n  email      TEXT    UNIQUE NOT NULL\n);" },
        { type: "callout", kind: "rule", title: "Every table should have a primary key", body: "Without one, you cannot reliably update or delete a specific row. Natural keys (like `email`) can change; prefer *synthetic* keys like auto-incrementing `id` or UUID for most systems." },

        { type: "h3", text: "Foreign key" },
        { type: "p", text: "A *foreign key* is a column in table A that points to the primary key of table B. It says: 'this row in A is connected to that row in B.'" },
        { type: "code", lang: "sql", code: "CREATE TABLE enrollments (\n  id         INTEGER PRIMARY KEY,\n  student_id INTEGER NOT NULL REFERENCES students(id),\n  course_id  INTEGER NOT NULL REFERENCES courses(id)\n);" },
        { type: "p", text: "Now the database will *refuse* to insert an enrollment that refers to a nonexistent student. This is *referential integrity*." },

        { type: "h3", text: "The three relationship types" },
        { type: "diagram", kind: "relationships" },

        { type: "h4", text: "One-to-One (1:1)" },
        { type: "p", text: "Each row in A matches exactly one row in B, and vice versa. Example: `user` ↔ `user_profile` (one profile per user)." },

        { type: "h4", text: "One-to-Many (1:N)" },
        { type: "p", text: "One row in A has many rows in B. Example: one `customer` has many `orders`. The 'many' side holds the foreign key." },
        { type: "code", lang: "sql", code: "CREATE TABLE orders (\n  id          INTEGER PRIMARY KEY,\n  customer_id INTEGER NOT NULL REFERENCES customers(id),\n  total       NUMERIC(10,2) NOT NULL,\n  created_at  TIMESTAMP NOT NULL DEFAULT now()\n);" },

        { type: "h4", text: "Many-to-Many (N:M)" },
        { type: "p", text: "Many rows in A connect to many rows in B. You model this with a *junction table* that holds foreign keys to both." },
        { type: "code", lang: "sql", code: "-- One student takes many courses; one course has many students.\nCREATE TABLE enrollments (\n  student_id INTEGER REFERENCES students(id),\n  course_id  INTEGER REFERENCES courses(id),\n  enrolled_on DATE NOT NULL,\n  PRIMARY KEY (student_id, course_id)\n);" },
        { type: "callout", kind: "tip", title: "Junction tables are not noise", body: "They are a first-class part of your schema. Name them after the relationship they model (`enrollments`, `memberships`, `tags_for_post`) — not `student_course_join`." },

        { type: "h3", text: "Common mistakes" },
        { type: "callout", kind: "warn", title: "Storing lists of IDs in one cell", body: "`members: '3,7,12'` is an anti-pattern. Use a junction table. You cannot index inside a comma-separated string; you cannot join on it; every query becomes painful." },
        { type: "callout", kind: "warn", title: "Forgetting the foreign key constraint", body: "Declaring the column `customer_id INTEGER` is not the same as `REFERENCES customers(id)`. Without the constraint, you can insert orders for customers that don't exist." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [
          {
            q: "Many-to-many relationships are modeled with:",
            options: ["A single foreign key", "A JOIN statement only", "A junction/associative table with foreign keys to both sides", "A comma-separated list in one column"],
            answer: 2,
            explain: "A junction table is the standard way to model N:M — one row per pairing, with a composite primary key."
          },
          {
            q: "Why is `email UNIQUE NOT NULL` useful even if `id` is the primary key?",
            options: [
              "Because you can have two primary keys",
              "To prevent two users from sharing the same email address",
              "To make queries faster",
              "To enforce the foreign key rule"
            ],
            answer: 1,
            explain: "A UNIQUE constraint enforces a business rule — no duplicate emails. It is independent of the primary key."
          }
        ]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "Primary key = unique identifier for each row.",
          "Foreign key = pointer from one table to another.",
          "1:1 is rare; 1:N is the most common; N:M needs a junction table.",
          "Always declare foreign-key constraints — the database enforces integrity for you.",
        ]},

        { type: "h3", text: "Glossary" },
        { type: "glossary", terms: ["primary key", "foreign key", "junction table", "referential integrity"] },
      ]
    },

    {
      id: "schemas-constraints",
      title: "Schemas, Constraints, and the SQL Statement Categories",
      slug: "schemas-constraints",
      difficulty: "beginner",
      time: "14 min",
      objective: "Understand what a schema is, what constraints guarantee, and how SQL statements are categorized.",
      bigIdea: "A schema is the shape of your data; constraints are the rules that keep it honest. SQL has five statement categories — know which is which.",
      content: [
        { type: "h3", text: "Schema" },
        { type: "p", text: "A *schema* is the blueprint: the tables, their columns, their types, and the rules connecting them. Change the schema = change the shape. This is done with *DDL* statements (Data Definition Language)." },
        { type: "code", lang: "sql", code: "CREATE TABLE courses (\n  id       INTEGER PRIMARY KEY,\n  code     TEXT    NOT NULL UNIQUE,\n  title    TEXT    NOT NULL,\n  credits  INTEGER NOT NULL CHECK (credits BETWEEN 1 AND 6)\n);" },

        { type: "h3", text: "Constraints" },
        { type: "table", headers: ["Constraint", "What it guarantees"], rows: [
          ["NOT NULL", "Value must be present"],
          ["UNIQUE", "No two rows share the same value"],
          ["PRIMARY KEY", "Unique + not null + indexed"],
          ["FOREIGN KEY", "Value must exist in referenced table"],
          ["CHECK", "Custom rule evaluated on every insert/update"],
          ["DEFAULT", "Value used when none provided"],
        ]},
        { type: "callout", kind: "rule", title: "Validate at the database, not just the app",
          body: "Applications come and go; your data lives forever. Enforce critical rules at the database layer so no buggy app, script, or admin console can insert bad data." },

        { type: "h3", text: "The five SQL statement categories" },
        { type: "diagram", kind: "categories" },
        { type: "table", headers: ["Category", "Purpose", "Examples"], rows: [
          ["DDL — Data Definition", "Define the structure", "CREATE, ALTER, DROP, TRUNCATE"],
          ["DML — Data Manipulation", "Change data", "INSERT, UPDATE, DELETE, MERGE"],
          ["DQL — Data Query", "Read data", "SELECT"],
          ["DCL — Data Control", "Grant/revoke permissions", "GRANT, REVOKE"],
          ["TCL — Transaction Control", "Group statements", "BEGIN, COMMIT, ROLLBACK, SAVEPOINT"],
        ]},
        { type: "callout", kind: "info", title: "Why these labels matter",
          body: "Knowing the category lets you reason about risk (DDL changes structure; DML changes data; DQL is read-only), plan migrations, and predict what locks are taken." },

        { type: "h3", text: "How this fits into your job" },
        { type: "ul", items: [
          "**Analyst / data scientist:** mostly DQL (and some DML on your own tables).",
          "**Backend engineer:** heavy DQL and DML, careful DDL via migrations, TCL in every business operation.",
          "**DBA / platform engineer:** all five — especially DCL and DDL."
        ]},

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "Which constraint lets you enforce 'credits must be between 1 and 6'?",
          options: ["NOT NULL", "UNIQUE", "CHECK", "DEFAULT"],
          answer: 2,
          explain: "CHECK constraints evaluate an arbitrary boolean expression for each row."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "A schema defines the shape of the database.",
          "Constraints guarantee the data's honesty — enforce them at the DB layer.",
          "Five SQL categories: DDL, DML, DQL, DCL, TCL. Know the label of every statement you write.",
        ]},
      ]
    },

    {
      id: "sql-in-systems",
      title: "How SQL Fits into Real Systems",
      slug: "sql-in-systems",
      difficulty: "beginner",
      time: "10 min",
      objective: "See how SQL connects to backend APIs, ORMs, analytics tools, and dashboards in production.",
      bigIdea: "SQL is not used directly by end users. It runs inside backends, data pipelines, and analytics layers — often invisibly. Knowing SQL lets you see and influence the whole stack.",
      content: [
        { type: "h3", text: "The stack" },
        { type: "diagram", kind: "system-stack" },
        { type: "ul", items: [
          "**Client app** (web, mobile) sends an HTTP request to the backend.",
          "**Backend API** validates, authenticates, and issues SQL queries to the database.",
          "**Database** stores the source of truth; returns rows.",
          "**ETL / analytics pipeline** periodically extracts data into a warehouse for reporting.",
          "**Dashboard / BI tool** runs SQL against the warehouse for metrics.",
        ]},
        { type: "p", text: "The end user never sees SQL. But behind every button they click, someone wrote a SQL query. That someone could be you." },

        { type: "h3", text: "ORMs and SQL" },
        { type: "p", text: "An *Object-Relational Mapper* (Prisma, Sequelize, Django ORM, ActiveRecord, SQLAlchemy, Hibernate) translates code like `User.findWhere(email: ...)` into SQL. ORMs are helpful for common cases — but when performance, correctness, or complex queries are on the line, you must drop down to SQL." },
        { type: "callout", kind: "warn", title: "The N+1 problem", body: "Naive ORM code often loops and issues one query per row — 101 queries to list 100 users and their posts. A single JOIN does the same in one query. We cover this in 'Real-world backend SQL.'" },

        { type: "h3", text: "Analytics vs transactional workloads" },
        { type: "table", headers: ["", "OLTP (transactional)", "OLAP (analytics)"], rows: [
          ["Purpose", "Running the app", "Understanding the business"],
          ["Queries per second", "High (thousands)", "Low (dozens)"],
          ["Typical query", "Fetch one user", "Sum revenue by country by month"],
          ["Row count touched", "1–100", "Millions"],
          ["Database", "PostgreSQL, MySQL", "BigQuery, Snowflake, Redshift"],
          ["Schema style", "Normalized", "Denormalized / star schema"],
        ]},
        { type: "p", text: "SQL is the same language in both worlds, but the habits, indexes, and design choices differ. We will cover both." },

        { type: "h3", text: "Self-check" },
        { type: "quiz", questions: [{
          q: "An ORM is:",
          options: ["A faster alternative to SQL", "Software that translates object-style code into SQL", "A kind of NoSQL database", "A graphical query builder"],
          answer: 1,
          explain: "ORMs map objects to database rows and generate SQL for you — but the SQL is still there."
        }]},

        { type: "h3", text: "Summary" },
        { type: "ul", items: [
          "SQL is the connective tissue between apps, backends, databases, and analytics.",
          "Knowing SQL lets you debug the full stack, not just your layer.",
          "Transactional and analytics workloads share the language but require different habits.",
        ]},
      ]
    },
  ]
};
