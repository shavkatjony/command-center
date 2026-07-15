/* =====================================================================
   CAPSTONE PROJECTS
   ===================================================================== */
window.CAPSTONES = [
  {
    id: "student-records",
    title: "Student Records System",
    difficulty: "intermediate",
    description: "Design a university-grade student records system. Model students, courses, enrollments, grades, prerequisites, and GPA calculation.",
    sampleDb: "university",
    objectives: [
      "Design a normalized schema for students, courses, and enrollments",
      "Implement prerequisite checks as a constraint + validation",
      "Calculate semester and cumulative GPA with window functions",
      "Produce a transcript view grouped by term"
    ],
    tasks: [
      { q: "Return the top 5 students by GPA with their major and year." },
      { q: "Find courses with average grade points above 3.5 (honor-teaching)." },
      { q: "List students who have completed all prerequisite courses of 'CS301'." },
      { q: "Compute semester GPA per student (grouping by term)." },
      { q: "Show students enrolled in more than 4 courses (full load check)." },
      { q: "Find courses with declining enrollment year-over-year." },
      { q: "Students with a rising GPA trend across the last 3 terms." },
    ],
    challenges: [
      "Build a waitlist model. Ensure a student moves from waitlist to enrollment only when capacity is free.",
      "Design a schedule-conflict detector: no two courses at overlapping times for the same student.",
      "Produce a transcript table grouped by term, including term GPA, cumulative GPA, and course history."
    ]
  },

  {
    id: "ecommerce-analytics",
    title: "E-commerce Order Analytics",
    difficulty: "advanced",
    description: "Analyze a running e-commerce store. Revenue, average order value, cohort retention, funnel, country splits.",
    sampleDb: "ecommerce",
    objectives: [
      "Compute MoM revenue and MoM growth",
      "Cohort retention: % of new users in month N who ordered again in month N+1",
      "Top-spender per country",
      "Product share of revenue by category"
    ],
    tasks: [
      { q: "Monthly revenue (paid orders) and MoM growth % using LAG." },
      { q: "Top product by revenue in each category." },
      { q: "% of customers with ≥ 2 orders." },
      { q: "Average order value by country." },
      { q: "Customers whose second order was greater than their first (upgrade pattern)." },
      { q: "Detect orders with suspicious total (deviation > 3 σ from mean of that customer)." },
    ],
    challenges: [
      "Build a retention cohort table: cohort_month × month_since_signup → active-user count.",
      "Compute RFM (Recency/Frequency/Monetary) scores 1–5 for each customer.",
      "Produce a forecast of next month's revenue using a simple moving-average baseline."
    ]
  },

  {
    id: "library",
    title: "Library Management Database",
    difficulty: "intermediate",
    description: "Books, members, loans, reservations, fines — and an overdue report.",
    sampleDb: null,
    objectives: [
      "Design a schema for books, copies, members, loans, reservations, fines",
      "Enforce 'one active loan per copy' constraint",
      "Produce an overdue report with fine calculation"
    ],
    tasks: [
      { q: "List members with overdue loans." },
      { q: "Top 10 most-loaned books of the year." },
      { q: "Books currently available (no active loan + no active reservation)." },
      { q: "Compute fines: $0.50/day overdue, capped at $20." },
    ],
    challenges: [
      "Handle book copies vs titles distinctly; a title may have many copies.",
      "Implement reservations that auto-assign the next-available copy when returned.",
      "Build a recommender: members who borrowed X often also borrowed …"
    ]
  },

  {
    id: "employee-mgmt",
    title: "Employee Management Database",
    difficulty: "intermediate",
    description: "Hierarchies, payroll, leave balances.",
    sampleDb: "employees",
    objectives: [
      "Use recursive CTE to walk the org chart",
      "Compute salary histories and current take-home",
      "Implement a leave-balance system with carryover rules"
    ],
    tasks: [
      { q: "Every employee and their manager's name." },
      { q: "Every employee with the full manager chain to the top." },
      { q: "Average salary per department (and per sub-tree under a given manager)." },
      { q: "Second highest salary per department." },
      { q: "Employees whose current salary is less than their previous salary (demotions)." }
    ],
    challenges: [
      "Display a textual org chart (indented) for a given top-level manager.",
      "Detect salary-outliers within each department (z-score > 2).",
      "Model dotted-line reporting (employee reports to multiple managers)."
    ]
  },

  {
    id: "movie-watchlist",
    title: "Movie Recommendation / Watchlist",
    difficulty: "advanced",
    description: "Movies, users, ratings, watchlists, genres (N:M). Produce similarity-based recommendations.",
    sampleDb: null,
    objectives: [
      "Design movies, users, ratings, genres, and watchlist tables",
      "Compute average rating and recency-weighted rating",
      "Generate recommendations: items rated high by similar users"
    ],
    tasks: [
      { q: "Top-rated movies in each genre with at least 50 ratings." },
      { q: "Users who rated 10+ movies and their favorite genre by average rating." },
      { q: "Find the nearest 5 users to user X by Pearson-style similarity (sql-level)." },
      { q: "Movies on user's watchlist that are rated 4.5+ by similar users (simple recommender)." }
    ],
    challenges: [
      "Collaborative filtering by user-item matrix entirely in SQL.",
      "Detect rating bots: users giving 1000 ratings in a week with variance < 0.1.",
      "Trending: movies with biggest jump in weekly rating count."
    ]
  },

  {
    id: "sales-dashboard",
    title: "Sales Dashboard Queries",
    difficulty: "intermediate",
    description: "Daily/weekly/monthly KPIs, targets, and anomaly detection.",
    sampleDb: "ecommerce",
    objectives: [
      "Daily/weekly/monthly rollups using DATE_TRUNC",
      "Compare vs target; compute attainment %",
      "Detect anomalies with rolling z-score"
    ],
    tasks: [
      { q: "Daily revenue, weekly rolling 7-day average, weekly rolling 30-day average." },
      { q: "Attainment % vs a monthly target (store target in a table)." },
      { q: "Detect days where revenue deviates > 2σ from the last 28 days." }
    ],
    challenges: [
      "Build a star-schema view (fact_sales + dim_product + dim_customer + dim_date).",
      "Compute YTD and prior-year YTD in one query with window frames."
    ]
  },

  {
    id: "login-audit",
    title: "Login and Session Audit",
    difficulty: "advanced",
    description: "Auth logging, suspicious activity detection, MFA events.",
    sampleDb: null,
    objectives: [
      "Design events, sessions, and devices tables",
      "Detect suspicious patterns: rapid geo changes, brute force",
      "Compute session durations and churn"
    ],
    tasks: [
      { q: "Users with 5+ failed logins in 10 minutes (brute-force signal)." },
      { q: "Sessions from new devices in the last 24 hours." },
      { q: "Users with login from two countries within 1 hour (impossible travel)." }
    ],
    challenges: [
      "Detect credential stuffing: same IP trying many emails.",
      "Produce a per-user security score based on events."
    ]
  },

  {
    id: "hospital-booking",
    title: "Hospital Booking System",
    difficulty: "advanced",
    description: "Patients, doctors, rooms, appointments with capacity and overlap constraints.",
    sampleDb: null,
    objectives: [
      "Design patients, doctors, rooms, appointments, treatments",
      "Prevent double-booking with exclusion constraints",
      "Produce capacity-utilization reports"
    ],
    tasks: [
      { q: "Doctors with > 20 appointments this week." },
      { q: "Rooms available at 14:00–15:00 next Tuesday." },
      { q: "Patients with > 3 no-shows in 90 days." }
    ],
    challenges: [
      "Use PostgreSQL exclusion constraints to forbid overlapping appointments per doctor.",
      "Model recurring appointments (weekly follow-ups) without row explosion.",
      "Billing: compute charges from treatments + insurance coverage rules."
    ]
  },
];
