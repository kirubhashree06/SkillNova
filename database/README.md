# SkillNova Database Setup (`skillnova_db`)

## Option 1: Using MySQL Workbench
1. Open **MySQL Workbench** and connect to your local MySQL 8 instance.
2. Open and execute `database/schema.sql`.
3. Optionally execute `database/seed-data.sql` to populate the 8 animation categories.
4. Start the Spring Boot backend with the `dev` profile (`mvn spring-boot:run`). The `DevDataSeeder` automatically seeds BCrypt-hashed demo users, courses, lessons, enrollments, assignments, quizzes, messages, notifications, and instructor applications without creating duplicates on restart.

## Option 2: Using MySQL CLI
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed-data.sql
```

## Development Demo Accounts (seeded only in `dev` profile)
| Role | Name | Email | Password |
|---|---|---|---|
| ADMIN | Kirubhashree S | `admin@skillnova.io` | `SkillNova123` |
| INSTRUCTOR | Kaviyapriya S | `instructor@skillnova.io` | `SkillNova123` |
| STUDENT | Kumar P | `demo@skillnova.io` | `SkillNova123` |

> Never enable `spring.profiles.active=dev` in production.
