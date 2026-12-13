# EventHub - Event Ticket Booking System

A full-stack event ticket booking application developed for the
Incubyte Software Craftsperson Apprenticeship assessment.

EventHub enables users to discover upcoming events, search using
multiple filters, reserve tickets and manage their bookings.
Administrators can create, update and delete events and manage
seat availability.

The application emphasizes test-driven development, clean code,
data integrity, authentication and transactional consistency.

## Live Demo

- **Application:** https://eventhub-ticket-booking-system.netlify.app/
- **Backend API:** https://eventhub-backend-7byd.onrender.com
- **API Health Check:** https://eventhub-ticket-booking-system.netlify.app/api/health

### Cloud Deployment

| Component | Hosting Platform |
| --- | --- |
| Frontend | Netlify |
| Backend | Render |
| PostgreSQL Database | Neon |

The frontend forwards API requests to the Render backend
through Netlify proxy rules. The backend connects to Neon
PostgreSQL using Prisma ORM.

Both database migrations have been applied to the cloud
database.

Users can register a regular account to explore events,
book tickets and manage their bookings.

Administrator credentials are intentionally kept private.

### Hosting Limitations

The application uses free-tier cloud hosting. The Render
backend may experience cold-start delays after inactivity.
Please allow up to a minute for the initial request and
retry if necessary.

This deployment is intended for assessment and demonstration
purposes, not production use. No real payments are processed.

## Project Highlights

- 114 passing automated backend tests across 10 test suites.
- Test-driven development with Red-Green-Refactor commits.
- JWT authentication and role-based authorization.
- Transaction-safe ticket booking and cancellation.
- Protection against concurrent overbooking and double cancellation.
- PostgreSQL persistence with Prisma ORM and database migrations.
- Responsive React and Tailwind CSS frontend.
- Separate development and testing databases.
- Successful backend and frontend production builds.
- Frontend lint checks with zero warnings and zero errors.

## Features

### User Features

- Register and log in securely.
- Browse upcoming events.
- Search by event name, venue and category.
- Filter by price and date ranges.
- View ticket prices and available seats.
- Book tickets with quantity validation.
- View personal booking history.
- Cancel eligible bookings before an event starts.
- Retain cancelled bookings for historical reference.

### Administrator Features

- Create events with unique event codes.
- Update event details and ticket prices.
- Delete events without existing booking history.
- Add seats to existing events.
- View upcoming events and availability statistics.
- Access administrator-only functionality.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, Lucide React |
| Navigation | React Router |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL 16 (local), PostgreSQL 18 (Neon) |
| ORM | Prisma |
| Authentication | JWT, bcryptjs |
| Validation | Zod |
| Testing | Vitest, Supertest |
| Code Quality | TypeScript, Oxlint |
| Infrastructure | Docker Compose |
| Cloud Hosting | Netlify, Render, Neon |
| Version Control | Git |

## Architecture

The backend follows a layered architecture with separation of
HTTP handling, validation, authorization, business logic and
database persistence.

```mermaid
flowchart TD
    A[React Frontend] --> B[Typed API Client]
    B --> C[Express Routes]
    C --> D[Authentication and Authorization]
    D --> E[Controllers and Validation]
    E --> F[Business Services]
    F --> G[Prisma ORM]
    G --> H[(PostgreSQL)]
```

### Project Structure

```text
eventhub-ticket-booking-system/
|-- backend/
|   |-- prisma/
|   |   |-- migrations/
|   |   `-- schema.prisma
|   |-- scripts/
|   |   `-- seed-admin.ts
|   |-- src/
|   |   |-- config/
|   |   |-- constants/
|   |   |-- controllers/
|   |   |-- middleware/
|   |   |-- routes/
|   |   |-- services/
|   |   |-- types/
|   |   |-- utils/
|   |   |-- validators/
|   |   |-- app.ts
|   |   `-- server.ts
|   |-- tests/
|   |-- .env.example
|   `-- .env.test.example
|-- frontend/
|   |-- netlify.toml
|   `-- src/
|       |-- api/
|       |-- components/
|       |-- context/
|       |-- hooks/
|       |-- pages/
|       |-- types/
|       `-- utils/
|-- prompts/
|-- reports/
|-- screenshots/
|-- docker-compose.yml
`-- README.md
```

## Getting Started

### Prerequisites

- Node.js 22.19 or a compatible newer version.
- npm.
- Git.
- Docker Desktop or Docker Engine with Docker Compose.
- PowerShell for the Windows setup commands below.

### 1. Clone the repository

```powershell
git clone https://github.com/vrs2k5/eventhub-ticket-booking-system.git
cd eventhub-ticket-booking-system
```

### 2. Start PostgreSQL

From the project root:

```powershell
docker compose up -d
docker compose ps
```

Wait until the PostgreSQL container reports a healthy status.

PostgreSQL is exposed locally on port 5433 to avoid conflicts
with existing PostgreSQL installations.

### 3. Configure the backend

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Generate a secure random JWT secret:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Open the environment file:

```powershell
notepad .env
```

Replace the JWT_SECRET placeholder with the generated value.
The database connection settings are already configured for
the local Docker Compose environment.

Do not commit the .env file.

### 4. Apply database migrations

```powershell
npx prisma generate
npx prisma migrate deploy
```

### 5. Create an administrator account

Public registration always creates a regular USER account.
Administrator accounts are provisioned using a separate script.

In PowerShell:

```powershell
$env:ADMIN_EMAIL = Read-Host "Administrator email"

$securePassword = Read-Host "Administrator password" -AsSecureString

$env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password

npm run seed:admin

Remove-Item Env:ADMIN_EMAIL
Remove-Item Env:ADMIN_PASSWORD
Remove-Variable securePassword
```

Choose a password containing at least 12 characters and no more
than 72 UTF-8 bytes.

The seed script does not overwrite existing administrator
passwords or promote existing regular users.

### 6. Start the backend

```powershell
npm run dev
```

Backend URL: http://localhost:3000

Health endpoint: http://localhost:3000/api/health

### 7. Start the frontend

Open a second terminal in the project root:

```powershell
cd frontend
npm ci
npm run dev
```

Frontend URL: http://localhost:5173

The Vite development proxy forwards /api requests to the backend.

### 8. Explore the application

1. Log in using the administrator account.
2. Open the Admin dashboard.
3. Create an event with a future date and available seats.
4. Log out and register a regular user.
5. Search for the event and book tickets.
6. Open My Bookings and cancel the booking.
7. Verify that the cancelled tickets return to seat availability.

## API Documentation

All protected endpoints require the following header:

```text
Authorization: Bearer <JWT_TOKEN>
```

### Authentication

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | /api/health | Public |
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |

Registration request:

```json
{
  "name": "Demo User",
  "email": "demo@example.com",
  "password": "DemoUser@123"
}
```

Login request:

```json
{
  "email": "demo@example.com",
  "password": "DemoUser@123"
}
```

Successful login returns a JWT token and user details.

### Events

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | /api/events | Authenticated |
| GET | /api/events/search | Authenticated |
| POST | /api/events | Admin |
| PUT | /api/events/:id | Admin |
| DELETE | /api/events/:id | Admin |
| POST | /api/events/:id/add-seats | Admin |
| POST | /api/events/:id/book | Authenticated |

Supported search parameters:

- name
- venue
- category
- minPrice
- maxPrice
- fromDate
- toDate

Date filters use ISO 8601 timestamps.

Example event creation request:

```json
{
  "eventCode": "EVT-001",
  "name": "Technology Conference",
  "venue": "Hyderabad",
  "category": "Technology",
  "dateTime": "2027-12-20T10:00:00+05:30",
  "ticketPrice": 500,
  "seatsAvailable": 100
}
```

Book tickets:

```json
{
  "tickets": 2
}
```

Add seats:

```json
{
  "seats": 10
}
```

### Bookings

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | /api/bookings/me | Authenticated |
| POST | /api/bookings/:id/cancel | Booking owner |

### HTTP Status Codes

| Code | Meaning |
| --- | --- |
| 200 | Successful request |
| 201 | Resource created |
| 204 | Resource deleted |
| 400 | Invalid input |
| 401 | Authentication required or invalid token |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Business rule or resource conflict |
| 500 | Unexpected server error |

## Database Design

```mermaid
erDiagram
    USER ||--o{ BOOKING : makes
    EVENT ||--o{ BOOKING : receives

    USER {
        string id PK
        string name
        string email UK
        string passwordHash
        enum role
    }

    EVENT {
        string id PK
        string eventCode UK
        string name
        string venue
        string category
        datetime dateTime
        decimal ticketPrice
        int seatsAvailable
    }

    BOOKING {
        string id PK
        string userId FK
        string eventId FK
        int tickets
        decimal totalPrice
        enum status
        datetime bookedAt
        datetime cancelledAt
    }
```

## Business Rules and Data Integrity

- Event codes and user email addresses are unique.
- Passwords are hashed using bcrypt before persistence.
- Ticket quantities must be positive integers.
- Ticket quantities cannot exceed available seats.
- Past events cannot be booked.
- Invalid booking requests do not reduce available seats.
- Booking totals are calculated on the server.
- Original booking totals are retained after price changes.
- Only booking owners can cancel their reservations.
- Cancellation is permitted only before the event starts.
- Cancelled bookings cannot be cancelled again.
- Cancellation restores the original ticket quantity.
- Seat additions must be positive integers.
- Database constraints protect against invalid numeric values.
- Events with booking history cannot be deleted.

### Transaction Safety

Booking uses a conditional database update to deduct seats
only when sufficient availability exists and the event has
not started.

Seat deduction and booking creation occur within the same
database transaction. If either operation fails, the
transaction is rolled back.

Cancellation similarly restores seats and updates the
booking status within a transaction. Conditional status
updates prevent concurrent double cancellation.

Automated integration tests verify these concurrent
operations against PostgreSQL.

## Test-Driven Development

The backend was developed incrementally using the
Red-Green-Refactor workflow.

1. RED: Write a test describing the expected behaviour.
2. GREEN: Implement the functionality required to pass the test.
3. REFACTOR: Improve code structure while preserving behaviour.

The Git history contains separate test-first and
implementation commits for major backend features.

Examples include authentication, event creation, event
search, event management, ticket booking, seat addition
and booking cancellation.

Refactoring includes shared constants, reusable query
construction and frontend time-based eligibility logic.

## Running Automated Tests

The automated tests use a separate PostgreSQL database.
They must never be run against the development database.

From the project root, create the test database once:

```powershell
docker exec event-booking-postgres createdb -U booking_user event_booking_test
```

If the database already exists, skip the creation step.

Configure the test environment:

```powershell
cd backend
Copy-Item .env.test.example .env.test
```

Apply migrations to the test database:

```powershell
$env:DATABASE_URL = "postgresql://booking_user:booking_dev_password@localhost:5433/event_booking_test?schema=public&connection_limit=5"

npx prisma migrate deploy

Remove-Item Env:DATABASE_URL
```

Run the tests:

```powershell
npm test
```

Run tests with coverage:

```powershell
npm run test:coverage
```

The test setup checks that the configured database is the
dedicated event_booking_test database.

### Test Results

| Test Suite | Tests Passed |
| --- | ---: |
| Health endpoint | 1 |
| User registration | 8 |
| User login | 7 |
| Authentication and authorization | 11 |
| Event creation | 10 |
| Event listing and search | 16 |
| Event update and deletion | 16 |
| Ticket booking | 17 |
| Administrator seat addition | 13 |
| Booking history and cancellation | 15 |
| Total | 114 |

Latest backend verification: 114 of 114 tests passed
across 10 test files.

### Recorded Code Coverage

| Metric | Coverage |
| --- | ---: |
| Statements | 82.32% |
| Branches | 82.27% |
| Functions | 90.32% |
| Lines | 82.32% |

The recorded coverage report is available in
[reports/backend-test-report.txt](reports/backend-test-report.txt).

A 100% test pass rate does not imply 100% code coverage.

### Build and Lint Verification

Backend:

```powershell
cd backend
npm run build
```

Frontend, from the project root:

```powershell
cd frontend
npm run build
npm run lint
```

Both production builds passed. The final frontend lint
check reported zero warnings and zero errors.

### Manual Integration Testing

Manual browser testing was performed for administrator
operations, user registration, authentication, event
search, ticket booking, booking history, cancellation
and role-based navigation.

Automated frontend and browser tests are not included.

## Design Decisions and Known Limitations

- PostgreSQL was selected for relational integrity and
  transactional consistency.
- Prisma provides typed database access and migrations.
- Decimal database fields preserve monetary values.
- Backend validation remains authoritative.
- Seat availability is refreshed after booking.
- Cancelled bookings remain available for historical reference.
- Existing bookings prevent event deletion.
- The administrator interface currently lists upcoming events.
- JWT sessions expire after one hour.
- Session storage is used for frontend authentication state.
- JWT revocation, refresh tokens and rate limiting are not
  implemented.
- Search results are not paginated.
- Event codes are case-sensitive.
- Dates are displayed in the browser's local timezone.
- Ticket prices are displayed in INR.
- No payment gateway is included.
- A cloud-hosted assessment demo is available using
  Netlify, Render and Neon.
- Free-tier hosting may introduce cold-start delays.
- Additional security hardening and dependency remediation
  are required before production use.

## Dependency Security and Reproducibility

See the [Dependency Security Report](reports/dependency-security-report.md) for detailed advisory references, dependency exposure, and remediation recommendations.

A fresh repository clone was independently verified using Node.js 22.19.0, npm 10.9.3, and an isolated PostgreSQL 16 container.

Both database migrations were successfully applied to fresh application and test databases.

All 114 automated tests passed across 10 test files.

Statement coverage: 82.32%.

Branch coverage: 82.27%.

Function coverage: 90.32%.

Backend and frontend production builds completed successfully.

Frontend lint completed with zero warnings and zero errors.

The frontend dependency audit reported zero vulnerabilities. The backend npm audit reported 11 dependency vulnerabilities (5 moderate, 4 high, and 2 critical), associated with the Prisma and Vitest dependency chains. Four high-severity findings remained when development dependencies were omitted.

The tested dependency versions have been retained for assessment reproducibility because the suggested fixes require breaking major-version upgrades. These findings remain unresolved and should be remediated and regression-tested before production deployment.
## Screenshots

Application screenshots are stored in the screenshots
directory.

## My AI Usage

### Tools Used

ChatGPT was used extensively as an AI-assisted development
partner throughout this assessment.

### How AI Was Used

- Interpreting assessment requirements.
- Planning the application architecture.
- Selecting the technology stack.
- Generating initial test cases and implementation code.
- Designing the database schema and API contracts.
- Identifying concurrency and data integrity concerns.
- Debugging TypeScript, Prisma and React issues.
- Building frontend components and API integration.
- Reviewing test results and code quality.
- Preparing documentation and setup instructions.
- Configuring cloud deployment using Neon, Render and Netlify.
- Troubleshooting database connectivity and deployment issues.
- Configuring API proxy rules and client-side routing.
- Assisting with administrator credential security and JWT
  secret rotation.

### Reflection

AI assistance accelerated development and helped identify
edge cases that could otherwise have been overlooked,
particularly concurrent ticket booking and cancellation.

The development process involved executing the suggested
commands locally, inspecting failing and passing test
results, resolving errors and manually verifying the
application workflows.

AI-generated code was not assumed to be correct merely
because it was generated. Compilation, automated tests,
linting and manual verification were used to evaluate
the implementation.

Examples of issues discovered during development include
database transaction acquisition timeouts, TypeScript
constructor syntax incompatibility, frontend route
integration problems and React render purity warnings.

These issues reinforced the importance of verifying
generated code against actual runtime behaviour.

### AI Attribution

AI-assisted Git commits include the following attribution:

```text
Co-authored-by: ChatGPT <chatgpt@ai-assistance.invalid>
```

AI conversation records are maintained in the [prompts directory](prompts/README.md) for transparency and assessment review.

## Author

Venkata Ramana Sai Nimmakanti

Developed for the Incubyte Software Craftsperson
Apprenticeship assessment.

**Note on AI attribution:** All project commits were authored under my GitHub account (vrs2k5). ChatGPT assistance is acknowledged through Git co-author trailers. The AI co-author email uses a non-routable placeholder to avoid incorrectly attributing contributions to unrelated GitHub accounts. It does not represent an official OpenAI email address.

## Application Gallery

### Login

![Login](screenshots/01-login.png)

### Register

![Register](screenshots/02-register.png)

### Event Search Interface

![Event Search Interface](screenshots/03-event-search-interface.png)

### Booking Confirmed

![Booking Confirmed](screenshots/05-booking-confirmed.png)

### Booking Cancelled

![Booking Cancelled](screenshots/06-booking-cancelled.png)

### Admin Dashboard

![Admin Dashboard](screenshots/07-admin-dashboard.png)

### Empty Bookings

![Empty Bookings](screenshots/09-empty-bookings.png)

### Event Created

![Event Created](screenshots/10-event-created.png)
