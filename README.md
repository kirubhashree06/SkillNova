# SkillNova – Full-Stack LMS (React + Spring Boot + MySQL)

SkillNova is an interactive animation-learning platform with **Student**, **Instructor**, and **Admin** role-based dashboards, separate role login portals, REST APIs, JWT authentication, and a normalized MySQL 8 database.

## Project Structure

```text
SkillNova/
├── src/                  # React 18 + Vite frontend (existing root app)
│   ├── components/
│   ├── context/
│   ├── pages/            # Home, Courses, Learning, Role Logins, Unified Dashboards
│   ├── services/         # REST API client (api, auth, course, student, instructor, admin)
│   └── styles/
├── public/
├── backend/              # Java 17 + Spring Boot 3.2.5 + Spring Security + JWT
│   ├── src/main/java/com/skillnova/
│   │   ├── config/       # SecurityConfig, WebMvcConfig, DevDataSeeder (@Profile("dev"))
│   │   ├── controller/   # 7 REST controllers
│   │   ├── dto/
│   │   ├── entity/       # 16 JPA entities + 8 enums
│   │   ├── exception/    # GlobalExceptionHandler + custom exceptions
│   │   ├── mapper/
│   │   ├── repository/
│   │   ├── security/     # JwtTokenProvider, JwtAuthenticationFilter, UserPrincipal
│   │   └── service/
│   └── src/test/         # JUnit 5 + Mockito + Spring Boot MockMvc tests (H2)
├── database/
│   ├── schema.sql        # Normalized MySQL 8 schema (16 tables)
│   ├── seed-data.sql     # Idempotent category seeds
│   └── README.md
├── postman/
│   └── SkillNova_FullStack_API.postman_collection.json
├── .env.example
└── vite.config.js        # Proxies /api and /uploads to http://localhost:8080
```

## Tech Stack

- **Frontend:** React 18, Vite, JavaScript (ES6+), React Router DOM, React Icons, CSS3
- **Backend:** Java 17, Spring Boot 3.2.5, Spring Web, Spring Data JPA, Spring Security, Spring Validation, JJWT 0.12.5, Maven
- **Database:** MySQL 8 (`skillnova_db`), Hibernate ORM
- **Testing:** JUnit 5, Mockito, Spring Boot Test (`H2` MySQL-mode for CI/offline tests), Postman

## Prerequisites

- **Java 17** (JDK 17)
- **Apache Maven 3.8+**
- **MySQL 8.0** (running locally)
- **Node.js 18+** & **npm**

## 1. Database Setup (MySQL 8)

Run the schema and category seed scripts in **MySQL Workbench** or CLI:

```powershell
mysql -u root -p < database/schema.sql
mysql -u root -p skillnova_db < database/seed-data.sql
```

See [database/README.md](database/README.md) for more details.

## 2. Backend Setup (Spring Boot)

Set your environment variables (PowerShell example):

```powershell
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.21.9-hotspot"
$env:DB_URL = "jdbc:mysql://localhost:3306/skillnova_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
$env:JWT_SECRET = "change-this-to-a-long-random-secret-key-at-least-256-bits"
$env:SPRING_PROFILES_ACTIVE = "dev"
```

Run the backend:

```powershell
cd backend
mvn spring-boot:run
```

The API starts at `http://localhost:8080/api`.

> **Note:** Demo accounts are seeded **only** when the `dev` profile is active (`DevDataSeeder`). Never enable the `dev` profile or default credentials in production.

### Development Demo Credentials (`dev` profile)

| Role | Display Name | Email | Password | Login Route | Dashboard Route |
| --- | --- | --- | --- | --- | --- |
| **Admin** | Kirubhashree S | `admin@skillnova.io` | `SkillNova123` | `/login/admin` | `/admin/dashboard` |
| **Instructor** | Kaviyapriya S | `instructor@skillnova.io` | `SkillNova123` | `/login/instructor` | `/instructor/dashboard` |
| **Student** | Kumar P | `demo@skillnova.io` | `SkillNova123` | `/login/student` | `/student/dashboard` |

## 3. Frontend Setup (React + Vite)

Copy `.env.example` to `.env` if needed, then install dependencies and start Vite:

```powershell
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`. Vite proxies `/api` and `/uploads` to `http://localhost:8080`.

## 4. Testing

### Backend Automated Tests (JUnit 5 + Mockito + MockMvc)

```powershell
cd backend
mvn clean test
```

Tests run against an in-memory H2 database in MySQL compatibility mode, verifying authentication, role enforcement, course approval flow, quiz answer hiding before submission, and automatic certificate generation upon lesson completion.

### Frontend Production Build

```powershell
npm run build
```

### Postman API Testing

Import `postman/SkillNova_FullStack_API.postman_collection.json` into Postman. The login requests automatically save the JWT `accessToken` into the collection variable for subsequent authenticated calls.

## Troubleshooting

- **`JAVA_HOME is not defined correctly`:** Point `$env:JAVA_HOME` to JDK 17 before running `mvn`.
- **MySQL Access Denied:** Verify `DB_USERNAME` and `DB_PASSWORD` match your local MySQL 8 installation.
- **CORS / Cookie Refresh:** Ensure frontend origin (`http://localhost:5173`) is listed in `app.cors.allowed-origins`.
- **File Uploads:** Stored under `backend/uploads/` (ignored by git) and limited to 10MB for `png, jpg, jpeg, webp, pdf, zip`.
