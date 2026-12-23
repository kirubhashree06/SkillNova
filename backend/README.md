# SkillNova Backend (Spring Boot 3 + Java 25 + MySQL 8 + JWT)

Complete REST API backend for the **SkillNova** React + Vite Learning Management System.

## Tech Stack

- **Java:** 25 (latest LTS)
- **Spring Boot:** 3.5.16 (Spring Web, Spring Data JPA, Spring Security, Spring Validation)
- **Database:** MySQL 8 (`skillnova_db`) with Hibernate ORM
- **Auth:** BCrypt password hashing + JWT access token + HttpOnly refresh-token cookie (JJWT 0.12.5)
- **Testing:** JUnit 5, Mockito, Spring Boot Test (H2 MySQL-mode for offline tests)

## Project Structure

```text
backend/
├── pom.xml
├── .env.example
├── src/main/java/com/skillnova/
│   ├── config/       # SecurityConfig, WebMvcConfig, DevDataSeeder (@Profile("dev"))
│   ├── controller/   # Auth, PublicCourse, Student, Instructor, Admin, Message, FileUpload
│   ├── dto/
│   ├── entity/       # 16 JPA entities + 8 enums
│   ├── exception/    # GlobalExceptionHandler + custom exceptions
│   ├── mapper/
│   ├── repository/   # 15 Spring Data JPA repositories
│   ├── security/     # JwtTokenProvider, JwtAuthenticationFilter, UserPrincipal
│   └── service/
├── src/main/resources/
│   ├── application.properties
│   └── application-dev.properties
└── src/test/
```

## 1. Connect MySQL 8

Create the database and load the schema + seed categories using **MySQL Workbench** or CLI:

```powershell
mysql -u root -p < ..\database\schema.sql
mysql -u root -p skillnova_db < ..\database\seed-data.sql
```

## 2. Run the Backend (VS Code PowerShell Terminal)

```powershell
cd "C:\Users\kesav\Downloads\SkillNova\backend"
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-25.0.5.8-hotspot"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
$env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"
$env:JWT_SECRET = "replace-with-a-strong-random-secret-key-at-least-32-chars"
mvn spring-boot:run
```

API base URL: `http://localhost:8080/api`

## 3. Run Tests & Build

```powershell
cd "C:\Users\kesav\Downloads\SkillNova\backend"
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-25.0.5.8-hotspot"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
mvn clean test
mvn clean package -DskipTests
```

## 4. Development Demo Accounts (`dev` profile only)

| Role | Name | Email | Password |
| --- | --- | --- | --- |
| `ADMIN` | Kirubhashree S | `admin@skillnova.io` | `SkillNova123` |
| `INSTRUCTOR` | Kaviyapriya S | `instructor@skillnova.io` | `SkillNova123` |
| `STUDENT` | Kumar P | `demo@skillnova.io` | `SkillNova123` |
