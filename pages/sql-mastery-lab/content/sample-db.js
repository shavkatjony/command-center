/* =====================================================================
   SAMPLE DATABASES
   SQL scripts to seed in-browser sql.js databases for the Practice Lab
   ===================================================================== */
window.SAMPLE_DATABASES = {

  university: {
    id: "university",
    name: "University",
    description: "Students, courses, enrollments, grades. A 3NF schema used across beginner and intermediate lessons.",
    tables: ["students", "courses", "instructors", "enrollments", "grades"],
    setup: `
      CREATE TABLE students (
        id INTEGER PRIMARY KEY,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        year INTEGER NOT NULL,
        major TEXT,
        gpa NUMERIC
      );
      CREATE TABLE instructors (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        department TEXT NOT NULL,
        hired_on DATE NOT NULL
      );
      CREATE TABLE courses (
        id INTEGER PRIMARY KEY,
        code TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        credits INTEGER NOT NULL,
        instructor_id INTEGER REFERENCES instructors(id)
      );
      CREATE TABLE enrollments (
        id INTEGER PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES students(id),
        course_id INTEGER NOT NULL REFERENCES courses(id),
        enrolled_on DATE NOT NULL,
        UNIQUE(student_id, course_id)
      );
      CREATE TABLE grades (
        enrollment_id INTEGER PRIMARY KEY REFERENCES enrollments(id),
        letter TEXT NOT NULL,
        points NUMERIC NOT NULL
      );

      INSERT INTO students VALUES
        (1,'Amina','Hassan','amina@uni.edu',2026,'CS',3.91),
        (2,'Bernd','Kohler','bernd@uni.edu',2025,'Math',3.42),
        (3,'Chen','Wei','chen@uni.edu',2027,'CS',3.78),
        (4,'Dmitry','Ivanov','dmitry@uni.edu',2026,'CS',NULL),
        (5,'Ewa','Novak','ewa@uni.edu',2027,'Physics',3.65),
        (6,'Farah','Ahmed','farah@uni.edu',2024,'Biology',3.21),
        (7,'Gao','Lin','gao@uni.edu',2025,'CS',3.88),
        (8,'Hanna','Schmidt','hanna@uni.edu',2026,'Math',3.55),
        (9,'Ivan','Petrov','ivan@uni.edu',2027,'CS',2.91),
        (10,'Julia','Rossi','julia@uni.edu',2025,'Chemistry',3.72),
        (11,'Karim','Saleh','karim@uni.edu',2026,'CS',3.01),
        (12,'Lena','Weber','lena@uni.edu',2024,'Math',3.94),
        (13,'Marco','Bianchi','marco@uni.edu',2026,'Physics',NULL),
        (14,'Noor','Khan','noor@uni.edu',2027,'CS',3.66),
        (15,'Olga','Sokolova','olga@uni.edu',2025,'Biology',3.33);

      INSERT INTO instructors VALUES
        (1,'Dr. Alice Turing','CS','2010-09-01'),
        (2,'Dr. Bob Lovelace','CS','2015-01-15'),
        (3,'Dr. Carla Noether','Math','2008-03-20'),
        (4,'Dr. David Feynman','Physics','2012-08-10');

      INSERT INTO courses VALUES
        (1,'CS101','Intro to Computing',3,1),
        (2,'CS201','Data Structures',4,1),
        (3,'CS301','Databases',4,2),
        (4,'CS401','Distributed Systems',4,2),
        (5,'MA101','Calculus I',4,3),
        (6,'MA201','Linear Algebra',3,3),
        (7,'PH201','Classical Mechanics',4,4),
        (8,'CS250','Algorithms',4,1);

      INSERT INTO enrollments VALUES
        (1,1,1,'2024-09-01'),(2,1,2,'2024-09-01'),(3,1,3,'2025-09-01'),(4,1,8,'2025-09-01'),
        (5,2,5,'2023-09-01'),(6,2,6,'2024-09-01'),(7,2,3,'2025-09-01'),
        (8,3,1,'2025-09-01'),(9,3,2,'2026-01-15'),(10,3,3,'2026-01-15'),
        (11,4,1,'2024-09-01'),(12,4,3,'2025-09-01'),
        (13,5,7,'2025-09-01'),(14,5,5,'2024-09-01'),
        (15,6,1,'2022-09-01'),
        (16,7,2,'2023-09-01'),(17,7,3,'2024-09-01'),(18,7,4,'2025-09-01'),(19,7,8,'2025-01-15'),
        (20,8,5,'2024-09-01'),(21,8,6,'2025-09-01'),(22,8,3,'2025-09-01'),
        (23,9,1,'2025-09-01'),(24,9,2,'2026-01-15'),
        (25,10,5,'2023-09-01'),(26,10,6,'2024-09-01'),
        (27,11,1,'2024-09-01'),(28,11,3,'2025-09-01'),(29,11,8,'2025-01-15'),
        (30,12,5,'2022-09-01'),(31,12,6,'2023-09-01'),
        (32,14,1,'2025-09-01'),(33,14,2,'2026-01-15'),(34,14,3,'2026-01-15'),
        (35,15,5,'2023-09-01');

      INSERT INTO grades VALUES
        (1,'A',4.0),(2,'A-',3.7),(3,'A',4.0),(4,'B+',3.3),
        (5,'B',3.0),(6,'A-',3.7),(7,'B+',3.3),
        (8,'A',4.0),(9,'B+',3.3),
        (11,'B',3.0),(12,'A-',3.7),
        (14,'B+',3.3),
        (15,'B-',2.7),
        (16,'A',4.0),(17,'A',4.0),(18,'A-',3.7),(19,'A',4.0),
        (20,'B+',3.3),(21,'A-',3.7),
        (23,'C+',2.3),(24,'B',3.0),
        (25,'A-',3.7),(26,'B+',3.3),
        (27,'B',3.0),(28,'C+',2.3),
        (30,'A',4.0),(31,'A',4.0),
        (32,'A-',3.7),
        (35,'B+',3.3);
    `
  },

  ecommerce: {
    id: "ecommerce",
    name: "E-commerce",
    description: "Customers, products, orders, order_items. Used for aggregation, analytics, and backend lessons.",
    tables: ["customers", "products", "orders", "order_items"],
    setup: `
      CREATE TABLE customers (
        id INTEGER PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        country TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE products (
        id INTEGER PRIMARY KEY,
        sku TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price NUMERIC NOT NULL
      );
      CREATE TABLE orders (
        id INTEGER PRIMARY KEY,
        customer_id INTEGER NOT NULL REFERENCES customers(id),
        status TEXT NOT NULL,
        total NUMERIC NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE order_items (
        id INTEGER PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id),
        product_id INTEGER NOT NULL REFERENCES products(id),
        quantity INTEGER NOT NULL,
        unit_price NUMERIC NOT NULL
      );

      INSERT INTO customers VALUES
        (1,'a@x.io','Alice Adams','DE','2026-01-05'),
        (2,'b@x.io','Ben Bader','US','2026-01-12'),
        (3,'c@x.io','Carla Chen','US','2026-02-02'),
        (4,'d@x.io','Diego Diaz','ES','2026-02-15'),
        (5,'e@x.io','Eve Elster','DE','2026-02-20'),
        (6,'f@x.io','Fatima Farah','EG','2026-03-01'),
        (7,'g@x.io','Gabriel Gao','JP','2026-03-09'),
        (8,'h@x.io','Hana Horvat','HR','2026-03-15'),
        (9,'i@x.io','Ivo Ilic','HR','2026-03-20'),
        (10,'j@x.io','Julia Joon','KR','2026-04-01');

      INSERT INTO products VALUES
        (1,'SKU-001','Wireless Mouse','accessories',19.90),
        (2,'SKU-002','Mechanical Keyboard','accessories',89.00),
        (3,'SKU-003','27-inch Monitor','displays',329.00),
        (4,'SKU-004','USB-C Hub','accessories',39.00),
        (5,'SKU-005','Laptop Stand','accessories',49.00),
        (6,'SKU-006','Webcam HD','accessories',59.00),
        (7,'SKU-007','Notebook 14','computers',1199.00),
        (8,'SKU-008','Notebook 16','computers',1599.00),
        (9,'SKU-009','Tablet','computers',499.00),
        (10,'SKU-010','Headphones ANC','audio',249.00);

      INSERT INTO orders VALUES
        (1,1,'paid',109.90,'2026-01-10'),
        (2,1,'paid',329.00,'2026-02-05'),
        (3,2,'paid',89.00,'2026-01-15'),
        (4,2,'paid',1199.00,'2026-02-10'),
        (5,3,'cancelled',59.00,'2026-02-20'),
        (6,3,'paid',748.00,'2026-03-01'),
        (7,4,'paid',49.00,'2026-02-21'),
        (8,5,'paid',19.90,'2026-03-02'),
        (9,5,'paid',249.00,'2026-03-15'),
        (10,6,'paid',1599.00,'2026-03-10'),
        (11,7,'pending',39.00,'2026-03-11'),
        (12,7,'paid',159.00,'2026-03-20'),
        (13,8,'paid',49.00,'2026-03-18'),
        (14,9,'paid',89.00,'2026-03-22'),
        (15,10,'paid',499.00,'2026-04-05'),
        (16,10,'paid',249.00,'2026-04-08');

      INSERT INTO order_items VALUES
        (1,1,1,1,19.90),(2,1,2,1,89.00),
        (3,2,3,1,329.00),
        (4,3,2,1,89.00),
        (5,4,7,1,1199.00),
        (6,5,6,1,59.00),
        (7,6,3,1,329.00),(8,6,10,1,249.00),(9,6,5,1,49.00),(10,6,2,1,89.00),(11,6,1,1,19.90),
        (12,7,5,1,49.00),
        (13,8,1,1,19.90),
        (14,9,10,1,249.00),
        (15,10,8,1,1599.00),
        (16,11,4,1,39.00),
        (17,12,2,1,89.00),(18,12,10,1,249.00),
        (19,13,5,1,49.00),
        (20,14,2,1,89.00),
        (21,15,9,1,499.00),
        (22,16,10,1,249.00);
    `
  },

  employees: {
    id: "employees",
    name: "Employees",
    description: "Employees, departments, salaries, with manager hierarchies for self-joins.",
    tables: ["departments", "employees", "salary_history"],
    setup: `
      CREATE TABLE departments (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL UNIQUE
      );
      CREATE TABLE employees (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        department_id INTEGER NOT NULL REFERENCES departments(id),
        manager_id INTEGER REFERENCES employees(id),
        salary NUMERIC NOT NULL,
        hired_on DATE NOT NULL
      );
      CREATE TABLE salary_history (
        id INTEGER PRIMARY KEY,
        employee_id INTEGER NOT NULL REFERENCES employees(id),
        effective_on DATE NOT NULL,
        salary NUMERIC NOT NULL
      );

      INSERT INTO departments VALUES
        (1,'Engineering'),(2,'Sales'),(3,'Marketing'),(4,'Finance');

      INSERT INTO employees VALUES
        (1,'Alice Anders',1,NULL,220000,'2015-06-01'),
        (2,'Bob Brown',1,1,140000,'2018-02-15'),
        (3,'Cara Chen',1,1,150000,'2019-09-01'),
        (4,'Dan Diaz',1,2,105000,'2021-04-10'),
        (5,'Eva Erdem',1,2,98000,'2022-03-22'),
        (6,'Finn Fox',1,3,112000,'2020-11-11'),
        (7,'Gabi Gomez',2,NULL,190000,'2016-10-01'),
        (8,'Hana Hong',2,7,120000,'2019-07-14'),
        (9,'Ivo Ivic',2,7,118000,'2019-10-10'),
        (10,'Julia Jung',2,8,85000,'2022-08-01'),
        (11,'Kai Kim',3,NULL,175000,'2017-03-14'),
        (12,'Lena Lopez',3,11,95000,'2021-01-10'),
        (13,'Mo Maaty',4,NULL,180000,'2016-05-20'),
        (14,'Noa Ng',4,13,110000,'2021-09-01');

      INSERT INTO salary_history VALUES
        (1,1,'2015-06-01',120000),(2,1,'2020-06-01',180000),(3,1,'2024-06-01',220000),
        (4,2,'2018-02-15',90000),(5,2,'2021-02-15',120000),(6,2,'2024-02-15',140000),
        (7,3,'2019-09-01',95000),(8,3,'2022-09-01',130000),(9,3,'2025-09-01',150000);
    `
  },

  blog: {
    id: "blog",
    name: "Blog / Content",
    description: "Users, posts, comments, tags with many-to-many tagging.",
    tables: ["users", "posts", "comments", "tags", "post_tags"],
    setup: `
      CREATE TABLE users (
        id INTEGER PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL
      );
      CREATE TABLE posts (
        id INTEGER PRIMARY KEY,
        author_id INTEGER NOT NULL REFERENCES users(id),
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        published_at TEXT,
        deleted_at TEXT
      );
      CREATE TABLE comments (
        id INTEGER PRIMARY KEY,
        post_id INTEGER NOT NULL REFERENCES posts(id),
        author_id INTEGER NOT NULL REFERENCES users(id),
        body TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE tags (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL UNIQUE
      );
      CREATE TABLE post_tags (
        post_id INTEGER NOT NULL REFERENCES posts(id),
        tag_id INTEGER NOT NULL REFERENCES tags(id),
        PRIMARY KEY (post_id, tag_id)
      );

      INSERT INTO users VALUES
        (1,'amina','amina@blog.io','2026-01-01'),
        (2,'bernd','bernd@blog.io','2026-01-05'),
        (3,'chen','chen@blog.io','2026-01-12'),
        (4,'ewa','ewa@blog.io','2026-02-01'),
        (5,'gao','gao@blog.io','2026-02-20');

      INSERT INTO posts VALUES
        (1,1,'Indexing 101','Indexes are...','2026-02-10',NULL),
        (2,1,'SQL Injection','Never concat...','2026-03-01',NULL),
        (3,2,'Window Functions','OVER()...','2026-03-10',NULL),
        (4,3,'Joins Demystified','INNER vs LEFT...','2026-03-15',NULL),
        (5,3,'CTEs for Clarity','WITH...','2026-03-22',NULL),
        (6,4,'Dead post','drafty','2026-03-25','2026-03-26'),
        (7,5,'Execution Plans','Reading EXPLAIN','2026-04-01',NULL);

      INSERT INTO comments VALUES
        (1,1,2,'Great post!','2026-02-11'),
        (2,1,3,'Thanks for the examples','2026-02-11'),
        (3,2,3,'This saved my bacon','2026-03-02'),
        (4,3,4,'Finally understood windows','2026-03-11'),
        (5,4,1,'Clear explanation','2026-03-16'),
        (6,7,1,'PEV is also great','2026-04-02');

      INSERT INTO tags VALUES
        (1,'indexes'),(2,'performance'),(3,'security'),
        (4,'windows'),(5,'joins'),(6,'cte'),(7,'planner');

      INSERT INTO post_tags VALUES
        (1,1),(1,2),
        (2,3),(2,2),
        (3,4),(3,2),
        (4,5),
        (5,6),
        (7,7),(7,2);
    `
  },

  banking: {
    id: "banking",
    name: "Banking / Finance",
    description: "Accounts, transactions, transfers — used for transactions and concurrency lessons.",
    tables: ["accounts", "transactions", "transfers"],
    setup: `
      CREATE TABLE accounts (
        id INTEGER PRIMARY KEY,
        holder TEXT NOT NULL,
        balance NUMERIC NOT NULL CHECK (balance >= 0),
        opened_on DATE NOT NULL
      );
      CREATE TABLE transactions (
        id INTEGER PRIMARY KEY,
        account_id INTEGER NOT NULL REFERENCES accounts(id),
        kind TEXT NOT NULL,
        amount NUMERIC NOT NULL,
        occurred_at TEXT NOT NULL
      );
      CREATE TABLE transfers (
        id INTEGER PRIMARY KEY,
        from_account INTEGER NOT NULL REFERENCES accounts(id),
        to_account INTEGER NOT NULL REFERENCES accounts(id),
        amount NUMERIC NOT NULL,
        occurred_at TEXT NOT NULL
      );

      INSERT INTO accounts VALUES
        (1,'Alice Adams',5200.50,'2024-01-10'),
        (2,'Bob Bader',820.00,'2024-03-15'),
        (3,'Carla Chen',22400.75,'2022-09-01'),
        (4,'Diego Diaz',400.00,'2025-05-22'),
        (5,'Eve Elster',12900.00,'2023-11-30');

      INSERT INTO transactions VALUES
        (1,1,'deposit',5000.00,'2024-01-10'),
        (2,1,'deposit',300.50,'2024-02-01'),
        (3,1,'withdraw',100.00,'2024-02-05'),
        (4,2,'deposit',1000.00,'2024-03-15'),
        (5,2,'withdraw',180.00,'2024-04-10'),
        (6,3,'deposit',20000.00,'2022-09-01'),
        (7,3,'deposit',2500.75,'2023-01-15'),
        (8,3,'withdraw',100.00,'2023-03-01');

      INSERT INTO transfers VALUES
        (1,1,2,50.00,'2026-04-01'),
        (2,3,1,100.00,'2026-04-02'),
        (3,5,2,30.00,'2026-04-05');
    `
  },
};
