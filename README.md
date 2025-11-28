# 日本語マスタリー | Nihongo Mastery

A comprehensive Japanese language learning application with interactive lessons, spaced repetition flashcards, and progress tracking.

![Nihongo Mastery](https://img.shields.io/badge/Japanese-Learning-ff6b6b)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![NestJS](https://img.shields.io/badge/NestJS-10.3-e0234e)
![React](https://img.shields.io/badge/React-18.2-61dafb)

## ✨ Features

- 📚 **Structured Lessons** - Learn Japanese systematically from hiragana to advanced kanji
- 🧠 **Spaced Repetition** - Scientifically proven algorithm for optimal memorization
- 🎯 **Interactive Quizzes** - Test your knowledge with engaging exercises
- 🔥 **Daily Streaks** - Build habits and track your learning consistency
- 📊 **Progress Tracking** - Visualize your learning journey with detailed stats
- 🌸 **Beautiful UI** - Modern, Japanese-inspired design

## 🛠️ Tech Stack

- **Monorepo**: pnpm workspaces + Turborepo
- **Backend**: NestJS, Prisma, PostgreSQL
- **Frontend**: React, Vite, TailwindCSS, Framer Motion
- **State Management**: Zustand, TanStack Query

## 📦 Project Structure

```
nihongo-mastery/
├── apps/
│   ├── backend/       # NestJS backend
│   └── frontend/      # React frontend
├── packages/
│   ├── shared/        # Shared types and utilities
│   └── tsconfig/      # Shared TypeScript configurations
├── docker-compose.yml # PostgreSQL database
├── turbo.json         # Turborepo configuration
└── pnpm-workspace.yaml
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 20
- pnpm >= 10
- Docker & Docker Compose

### Installation

1. **Clone and install dependencies**

```bash
git clone <repo-url>
cd nihongo-mastery
pnpm install
```

### Option A: Full Docker Setup (Recommended)

Run both PostgreSQL and backend in Docker:

```bash
# Start all services
pnpm docker:up

# Push database schema
pnpm db:push

# View logs
pnpm docker:logs
```

### Option B: Local Development with Docker DB

Run only PostgreSQL in Docker, backend locally:

```bash
# Start only the database
pnpm docker:db

# Push database schema
pnpm db:push

# Start backend locally
pnpm dev:backend
```

### Seed Initial Data (Optional)

```bash
# The API has seed endpoints for vocabulary, lessons, and quizzes
curl -X POST http://localhost:3001/api/vocabulary/seed
curl -X POST http://localhost:3001/api/lessons/seed
curl -X POST http://localhost:3001/api/quiz/seed
```

### Start Frontend

```bash
pnpm dev:frontend
```

This will start:
- API server at `http://localhost:3001`
- Web app at `http://localhost:5173`

## 📝 Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in development mode |
| `pnpm dev:backend` | Start only the backend (local) |
| `pnpm dev:frontend` | Start only the frontend |
| `pnpm build` | Build all apps |
| `pnpm lint` | Lint all apps |
| `pnpm format` | Format all code with Prettier |
| `pnpm format:check` | Check code formatting |
| `pnpm db:push` | Push Prisma schema to database |
| `pnpm db:migrate` | Run database migrations |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm db:generate` | Generate Prisma client |

### Docker Commands

| Command | Description |
|---------|-------------|
| `pnpm docker:up` | Start all Docker services (db + backend) |
| `pnpm docker:down` | Stop all Docker services |
| `pnpm docker:db` | Start only PostgreSQL container |
| `pnpm docker:backend` | Start only backend container |
| `pnpm docker:build` | Build Docker images |
| `pnpm docker:logs` | View Docker logs |

## 🔧 Environment Variables

### Backend (`apps/backend/.env`)

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:55432/nihongo_mastery?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV=development
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/stats` - Get user statistics
- `PATCH /api/users/profile` - Update profile

### Vocabulary
- `GET /api/vocabulary` - List vocabulary (with filters)
- `GET /api/vocabulary/:id` - Get vocabulary item
- `GET /api/vocabulary/hiragana` - Get hiragana characters
- `GET /api/vocabulary/katakana` - Get katakana characters

### Lessons
- `GET /api/lessons` - List lessons
- `GET /api/lessons/:id` - Get lesson detail
- `POST /api/lessons/:id/start` - Start a lesson
- `POST /api/lessons/:id/complete` - Complete a lesson

### Progress
- `GET /api/progress` - Get user progress
- `GET /api/progress/stats` - Get progress statistics
- `GET /api/progress/review-queue` - Get items due for review
- `POST /api/progress/update` - Update vocabulary progress

### Quiz
- `GET /api/quiz` - List quizzes
- `GET /api/quiz/:id` - Get quiz
- `GET /api/quiz/practice` - Generate practice quiz
- `POST /api/quiz/:id/submit` - Submit quiz answers

## 🎨 Design

The UI features a beautiful Japanese-inspired dark theme with:
- Sakura (cherry blossom) pink accents
- Matcha green for success states
- Traditional indigo tones
- Custom Noto Sans JP typography
- Smooth Framer Motion animations

## 📄 License

MIT

---

日本語を楽しく学ぼう！ (Let's have fun learning Japanese!)
