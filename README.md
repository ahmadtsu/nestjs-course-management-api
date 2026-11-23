# NestJS Course Management Backend

A NestJS + TypeORM + PostgreSQL backend for managing courses, students, admins, enrollments, authentication (JWT access & refresh tokens), role-based permissions, database migrations, seeders, indexes, and transactions.

---

## Project Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables in .env
# JWT_SECRET=super-secret-jwt-key-change-in-prod
# ADMIN_EMAIL=admin@example.com
# ADMIN_PASSWORD=admin12345
```

## Compile and Run the Project

```bash
# development
npm run start

# watch mode
npm run start:dev

# production mode
npm run start:prod
```

---

## Database Layer

### 1. How to Run Migrations from Scratch and Roll One Back

This project uses TypeORM migrations (`synchronize: false`) to build and manage the PostgreSQL schema in dependency order:
1. `CreateRolesAndPermissions` (`permission`, `role`, `role_permissions_permission`)
2. `CreateAdmins` (`admin`)
3. `CreateStudents` (`student`)
4. `CreateCourses` (`course`)
5. `CreateEnrollments` (`enrollment`)

```bash
# Check status of all migrations ([X] = applied, [ ] = pending)
npm run migration:show

# Run all pending migrations from scratch (builds the full schema)
npm run migration:run
# Or directly with TypeORM CLI:
npx typeorm migration:run -d dist/data-source.js

# Roll back (revert) the most recently executed migration step
npm run migration:revert
# Or directly with TypeORM CLI:
npx typeorm migration:revert -d dist/data-source.js
```

---

### 2. How to Run the Seeder and What It Creates

Run the idempotent database seed script after running migrations:

```bash
npm run seed
```

Running `npm run seed` populates the database in foreign-key dependency order (`roles → permissions → role_permissions → admin → students → courses → enrollments`) and is safe to run multiple times without creating duplicate rows:

- **Roles (2):** `admin` and `student`.
- **Permissions (18):** All 18 route permission strings (`course:*`, `student:*`, `admin:*`, `enrollment:*`) linked to `admin` (all 18) and `student` (6 permissions).
- **Admin (1):** Initial admin account using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env` (defaults to `admin@example.com` / `admin12345`).
- **Students (3):**
  - `Sara Mohammad` (`sara@example.com`) — has an `ACTIVE` enrollment.
  - `Omar Hassan` (`omar@example.com`) — has a `CANCELLED` enrollment.
  - `Lina Kareem` (`lina@example.com`) — has no enrollments.
- **Courses (4):**
  - `TypeScript Fundamentals` (`price: 100`, `discountType: NONE`, `isActive: true`).
  - `NestJS Backend Mastery` (`price: 150`, `discountType: PERCENTAGE`, `discountValue: 20`, `isActive: true`).
  - `PostgreSQL Deep Dive` (`price: 125`, `discountType: FIXED`, `discountValue: 25`, `isActive: true`).
  - `Legacy PHP Archive` (`price: 80`, `discountType: NONE`, `isActive: false`).
- **Enrollments (3 cases):**
  - 1 `ACTIVE` enrollment for Sara on `NestJS Backend Mastery` (`priceAtEnrollment: 120`).
  - 1 `CANCELLED` enrollment for Omar on `PostgreSQL Deep Dive` (`priceAtEnrollment: 100`).
  - 1 attempted enrollment on the inactive course `Legacy PHP Archive`, which is blocked and logged by the seeder.

---

### 3. Indexes Added

| Index Name | Table | Column(s) | Type | Why We Chose It |
| :--- | :--- | :--- | :--- | :--- |
| `IDX_admin_email` | `admin` | `email` | Unique Index | Speeds up `POST /api/auth/login` and email uniqueness checks by jumping directly to the matching admin row while enforcing uniqueness at the database level. |
| `IDX_student_email` | `student` | `email` | Unique Index | Speeds up `POST /api/auth/login`, student registration, and email uniqueness checks across students while preventing duplicate student emails. |
| `IDX_enrollment_student_course` | `enrollment` | `(studentId, courseId)` | Composite Index | Accelerates the duplicate-enrollment check (`WHERE "studentId" = $1 AND "courseId" = $2`) on every `POST /api/enrollments` call and also covers `GET /api/students/:id/enrollments` via the leftmost prefix (`studentId`). |
| `IDX_enrollment_courseId` | `enrollment` | `courseId` | Regular Index | Speeds up `GET /api/courses/:id/enrollments` (`WHERE "courseId" = $1`), which cannot use the `(studentId, courseId)` composite index efficiently because `courseId` is the second column. |

---

### 4. Candidate Indexes Deliberately Skipped

- **`studentId` (standalone index on `enrollment`):** Skipped because `studentId` is already the leading (leftmost) column of the composite index `IDX_enrollment_student_course (studentId, courseId)`, so PostgreSQL automatically uses that composite index for `WHERE "studentId" = $1` queries and a second standalone index would only add redundant write overhead.
- **`status` (on `enrollment`):** Skipped because `status` has extremely low cardinality (only two possible enum values: `'ACTIVE'` and `'CANCELLED'`), meaning a standalone index is not selective enough to beat a sequential scan and is primarily queried together with `studentId` and `courseId` (already narrowed down by `IDX_enrollment_student_course`).
- **`isActive` (on `course`):** Skipped because `isActive` is a low-cardinality boolean (`true` / `false`) where most courses are active, and the application checks `course.isActive` only after fetching a single course by its already-indexed primary key (`WHERE id = $1`).
