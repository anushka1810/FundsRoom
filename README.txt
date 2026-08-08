##initializing the git repo

## Architecture

This project follows a layered, feature-based modular architecture:

Request → Route → Controller → Service → Repository → Database

- **Controller**: handles only HTTP request/response, no business logic
- **Service**: contains all business logic (e.g. stock validation on challan confirm)
- **Repository**: handles only database access, isolated behind an interface

This separation follows SOLID principles — particularly Single Responsibility
(each layer has one job) and Dependency Inversion (services depend on
repository interfaces, not concrete database implementations).

## Tech Decisions

- **TypeScript** (strict mode) for compile-time type safety across backend and frontend
- **PostgreSQL via Neon** for a free, serverless relational database
- **Prisma ORM** for type-safe queries and migrations
- **JWT** for stateless authentication; **bcrypt** for password hashing
- **Zod** for request validation before data reaches business logic


-TypeScript is used across backend and frontend to catch type errors at compile time, especially important for business logic like stock and challan calculations.
-Passwords are hashed with bcrypt before storage. Authentication uses stateless JWTs. All incoming request bodies are validated with Zod schemas before reaching business logic.
-The backend follows a feature-based modular structure with clear separation between Controller (HTTP), Service (business logic), and Repository (data access) layers, so persistence and business logic remain independently testable and swappable.
-Copy .env.example to .env and fill in your own database URL and JWT secret before running the project.
-PostgreSQL is used via Neon's free serverless tier. Prisma ORM provides type-safe database access and manages schema migrations.

