/* =====================================================================
   GLOSSARY + RESOURCE HUB
   ===================================================================== */
window.GLOSSARY = {
  "database": { term: "Database", body: "An organized collection of data, managed by a DBMS, that enforces rules and supports concurrent access." },
  "dbms": { term: "DBMS", body: "Database Management System — the software (PostgreSQL, MySQL, SQLite) that hosts and serves one or many databases." },
  "relational": { term: "Relational model", body: "Data organized as tables (relations) of rows and columns, queried with set-based logic. Proposed by Codd, 1970." },
  "query": { term: "Query", body: "A declarative request for data. A SELECT is the canonical query." },
  "schema": { term: "Schema", body: "The structure — tables, columns, types, constraints — of a database." },
  "primary key": { term: "Primary key", body: "Column(s) whose value uniquely identifies each row. Cannot be NULL." },
  "foreign key": { term: "Foreign key", body: "Column(s) in table A that reference the primary key of table B, maintaining referential integrity." },
  "junction table": { term: "Junction table", body: "A table that stores pairs of foreign keys to model a many-to-many relationship." },
  "referential integrity": { term: "Referential integrity", body: "The guarantee that a foreign key value always points to an existing parent row." },
  "ddl": { term: "DDL", body: "Data Definition Language — CREATE, ALTER, DROP, TRUNCATE." },
  "dml": { term: "DML", body: "Data Manipulation Language — INSERT, UPDATE, DELETE." },
  "dql": { term: "DQL", body: "Data Query Language — SELECT." },
  "dcl": { term: "DCL", body: "Data Control Language — GRANT, REVOKE." },
  "tcl": { term: "TCL", body: "Transaction Control Language — BEGIN, COMMIT, ROLLBACK, SAVEPOINT." },
  "acid": { term: "ACID", body: "Atomicity, Consistency, Isolation, Durability — the four transactional guarantees." },
  "isolation level": { term: "Isolation level", body: "How much concurrent transactions see of each other's uncommitted changes. Levels: READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE." },
  "index": { term: "Index", body: "A data structure (usually B-tree) that speeds up lookups and ordering on columns." },
  "execution plan": { term: "Execution plan", body: "The database's chosen sequence of operations to execute a query. Inspected with EXPLAIN." },
  "join": { term: "Join", body: "An operation combining rows from two tables based on a condition." },
  "inner join": { term: "INNER JOIN", body: "Returns only rows where both sides match." },
  "left join": { term: "LEFT JOIN", body: "Returns all rows from the left table, plus matched columns from the right (NULL if none)." },
  "cross join": { term: "CROSS JOIN", body: "Cartesian product — every combination of rows." },
  "cte": { term: "CTE", body: "Common Table Expression — a named temporary result set declared with WITH. Great for readability." },
  "window function": { term: "Window function", body: "An aggregate that runs over a 'window' of rows without collapsing them — ROW_NUMBER, RANK, SUM OVER, LAG, LEAD." },
  "null": { term: "NULL", body: "The absence of a value — 'unknown.' Any comparison involving NULL yields UNKNOWN, which WHERE treats as false." },
  "normalization": { term: "Normalization", body: "The process of organizing tables to eliminate redundancy and update anomalies. Typical target: 3NF." },
  "denormalization": { term: "Denormalization", body: "Deliberately introducing redundancy for read performance (e.g., star schemas)." },
  "view": { term: "View", body: "A named saved query that behaves like a table when queried." },
  "materialized view": { term: "Materialized view", body: "A view whose results are physically stored and refreshed on demand." },
  "transaction": { term: "Transaction", body: "A unit of work treated atomically — all statements commit together or none do." },
  "deadlock": { term: "Deadlock", body: "Two transactions each waiting for a lock the other holds. The DB aborts one." },
  "n+1": { term: "N+1", body: "An anti-pattern where an app issues 1 query to fetch N parents, then N queries to fetch each parent's children." },
  "keyset pagination": { term: "Keyset pagination", body: "Pagination by passing the last seen row's key in WHERE, instead of OFFSET. Fast at any depth." },
  "soft delete": { term: "Soft delete", body: "Flagging a row deleted (e.g., setting deleted_at) instead of removing it." },
  "olap": { term: "OLAP", body: "Online Analytical Processing — analytical workloads against a warehouse." },
  "oltp": { term: "OLTP", body: "Online Transactional Processing — operational workloads behind an app." },
};

window.RESOURCES = {
  docs: [
    { name: "PostgreSQL Official Docs", url: "https://www.postgresql.org/docs/", description: "The canonical reference — exhaustive and surprisingly readable." },
    { name: "MySQL Reference Manual", url: "https://dev.mysql.com/doc/refman/8.0/en/", description: "MySQL / MariaDB reference." },
    { name: "SQLite Documentation", url: "https://www.sqlite.org/docs.html", description: "Minimal and clear; great for learning." },
    { name: "SQL Server Docs (Microsoft)", url: "https://learn.microsoft.com/en-us/sql/", description: "T-SQL and SQL Server reference." },
    { name: "Oracle SQL Reference", url: "https://docs.oracle.com/en/database/oracle/oracle-database/", description: "For enterprise Oracle DBs." },
    { name: "ANSI / ISO SQL Standard", url: "https://en.wikipedia.org/wiki/SQL", description: "The standard all dialects diverge from." }
  ],
  tutorials: [
    { name: "Mode SQL Tutorial", url: "https://mode.com/sql-tutorial/", description: "Practical SQL for analytics." },
    { name: "PostgreSQL Exercises", url: "https://pgexercises.com/", description: "Hands-on browser exercises." },
    { name: "Use the Index, Luke!", url: "https://use-the-index-luke.com/", description: "The classic guide to indexes and performance." },
    { name: "The Art of PostgreSQL", url: "https://theartofpostgresql.com/", description: "Book-length deep dive into Postgres features." },
    { name: "SQLZoo", url: "https://sqlzoo.net/", description: "Guided beginner-friendly browser practice." },
  ],
  videos: [
    { name: "freeCodeCamp — SQL Tutorial (4h)", url: "https://www.youtube.com/watch?v=HXV3zeQKqGY", description: "Solid full-length beginner walkthrough." },
    { name: "Andreas Kretz — Data Engineering videos", url: "https://www.youtube.com/@andreaskretz", description: "Real-world data engineering." },
    { name: "Database Internals (Alex Petrov talk)", url: "https://www.youtube.com/results?search_query=database+internals+alex+petrov", description: "How engines really work." },
  ],
  interviews: [
    { name: "LeetCode SQL", url: "https://leetcode.com/problemset/database/", description: "Interview-style SQL problems, graded." },
    { name: "StrataScratch", url: "https://www.stratascratch.com/", description: "Analytics interview questions from real companies." },
    { name: "DataLemur", url: "https://datalemur.com/", description: "Interview questions by an ex-FAANG DS." },
    { name: "HackerRank SQL", url: "https://www.hackerrank.com/domains/sql", description: "Beginner-friendly graded practice." },
  ],
  cheatsheets: [
    { name: "SQL Cheat Sheet (PostgreSQL)", url: "https://www.postgresqltutorial.com/postgresql-cheat-sheet/", description: "One-page syntax reference." },
    { name: "SQL Dialect Differences", url: "https://en.wikibooks.org/wiki/SQL_Dialects_Reference", description: "Feature-by-feature comparison." },
  ],
  tools: [
    { name: "DBeaver", url: "https://dbeaver.io/", description: "Universal DB client (free, multi-DB)." },
    { name: "pgAdmin", url: "https://www.pgadmin.org/", description: "PostgreSQL administration." },
    { name: "explain.dalibo.com / PEV2", url: "https://explain.dalibo.com/", description: "Visualize Postgres execution plans." },
    { name: "sqlfluff", url: "https://sqlfluff.com/", description: "SQL linter and formatter." },
    { name: "dbt", url: "https://www.getdbt.com/", description: "Transform data in your warehouse." },
  ]
};
