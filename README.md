# TaskFlow AI

TaskFlow AI is a full-stack task and project management application designed to help users organize workspaces, projects, and tasks.

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- TanStack Query
- React Hook Form
- Zod
- ESLint
- Prettier

### Backend

- Python 3.12
- FastAPI
- SQLAlchemy (async)
- Alembic
- PostgreSQL 16
- asyncpg
- Pydantic
- Ruff
- Pytest

### Infrastructure

- Docker Compose
- GitHub Actions

## Project Structure

```text
taskflow-ai/
├── .github/
│   └── workflows/
├── backend/
│   ├── app/
│   ├── migrations/
│   ├── tests/
│   ├── .env.example
│   ├── requirements.txt
│   └── alembic.ini
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── adr/
│   ├── diagrams/
│   └── permissions.md
├── docker-compose.yml
└── README.md
```

## Prerequisites

Install the following tools:

- Python 3.12
- Node.js 22
- npm
- Docker Desktop
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/danilsavc/taskflow-ai
cd taskflow-ai
```

### 2. Start PostgreSQL

Start the PostgreSQL container:

```bash
docker compose up -d
```

### 3. Configure the backend

From the project root, create a virtual environment:

```powershell
python -m venv .venv
```

Activate it:

```powershell
.venv\Scripts\Activate.ps1
```

Install backend dependencies:

```powershell
pip install -r backend/requirements.txt
```

Create a `.env` file inside the `backend/` directory using `.env.example` as a template.

Configure the required environment variables before starting the backend.

### 4. Run database migrations

From the `backend/` directory:

```powershell
python -m alembic upgrade head
```

### 5. Start the backend

From the `backend/` directory:

```powershell
python -m uvicorn app.main:app --reload
```

Backend URLs:

- API: http://localhost:8000
- Swagger documentation: http://localhost:8000/docs
- Health check: http://localhost:8000/health
- Database readiness: http://localhost:8000/ready

### 6. Configure and start the frontend

From the `frontend/` directory, install dependencies:

```powershell
npm install
```

Create a `.env.local` file using `.env.example` as a template:

```powershell
Copy-Item .env.example .env.local
```

The frontend environment variables:

- `NEXT_PUBLIC_API_URL` — backend API URL used by the browser.
- `BACKEND_INTERNAL_URL` — backend API URL used by the Next.js server.

Start the frontend development server:

```powershell
npm run dev
```

Frontend URL: http://localhost:3000

## Authentication

The application currently supports:

- User registration
- User login
- User logout
- JWT authentication using HttpOnly cookies
- Server-side authentication checks
- Protected dashboard access

Available pages:

| Route        | Description              |
| ------------ | ------------------------ |
| `/register`  | User registration        |
| `/login`     | User login               |
| `/dashboard` | Protected user dashboard |

Users who are not authenticated are redirected to the login page when accessing the dashboard.

## Quality Checks

Backend tests require a separate PostgreSQL test database configured through the `TEST_DATABASE_URL` environment variable.

### Backend

From the project root:

```powershell
ruff check backend/
```

From the `backend/` directory:

```powershell
python -m pytest -v
```

### Frontend

From the `frontend/` directory:

```powershell
npm run lint
npx prettier --check .
npm run build
```

## Continuous Integration

GitHub Actions automatically runs backend and frontend checks on every push and pull request.

The CI workflow includes:

- Backend linting with Ruff
- Backend tests with PostgreSQL
- Frontend linting with ESLint
- Frontend formatting checks with Prettier
- Frontend production build

## Project Status

Currently implemented:

### Backend

- FastAPI application structure
- PostgreSQL database connection
- Asynchronous SQLAlchemy engine and sessions
- Alembic database migrations
- User registration and login
- Email normalization
- Password hashing and verification
- JWT-based authentication using HttpOnly cookies
- User logout and session validation
- Protected endpoint for retrieving the current user
- Authentication dependencies and services
- Automated tests with an isolated PostgreSQL test database
- Ruff code quality checks

### Frontend

- Next.js application setup
- TypeScript configuration
- Tailwind CSS
- ESLint and Prettier
- Shared authentication form for login and registration
- API client with centralized error handling
- Zod request and response validation
- Server-side authentication checks
- Protected dashboard page
- Logout functionality

### Infrastructure

- Docker Compose configuration
- GitHub Actions CI workflow
- Git attributes for consistent line endings

## Architecture

TaskFlow AI follows a Modular Monolith architecture.

The frontend and backend are separate applications:

- Next.js handles the user interface and server-side rendering.
- FastAPI provides the REST API and application logic.
- PostgreSQL stores application data.

Architecture decisions are documented in the `docs/adr/` directory.

## Future Development

Planned features include:

- Workspaces and workspace memberships
- Role-based access control (RBAC)
- Projects and task management
- Task assignment and status tracking
- Collaboration features
- Additional security improvements
