
## 🔗 Live Demo
🌐 https://task-management-dun-chi.vercel.app/

---

## 🔐 Demo Credentials

### 👨‍🏫 Instructor
- **Email:** programming-hero@gmail.com  
- **Password:** 12345678  

### 🎓 Student
- **Email:** mdraselislam1944@gmail.com  
- **Password:** 12345678  



# Assignment and Learning Analytics Platform

A full-stack learning workflow platform for instructors and students.

Instructors can create assignments, review submissions, generate AI-assisted feedback, and analyze class performance. Students can submit work, get feedback, and track progress.

## Why This Project Exists

This project is designed to reduce instructor manual workload while keeping feedback quality high.

It combines:

1. Role-based teaching workflows.
2. Analytics for data-driven instruction.
3. Practical AI automation with safe fallback behavior.

## Core Features

### Authentication and Access Control

1. Credentials-based authentication with NextAuth.
2. Role-aware sessions for INSTRUCTOR and STUDENT.
3. Route-level protection for instructor and student areas.
4. Signup defaults to STUDENT role.

### Instructor Workflow

1. Create assignments with title, description, difficulty, and deadline.
2. Review submissions with status, score, and textual feedback.
3. Generate AI draft feedback for student submissions.
4. Improve assignment descriptions with AI from inside the form.
5. View analytics dashboard for submission health and assignment difficulty outcomes.

### Student Workflow

1. View available assignments.
2. Submit or update assignment links and notes.
3. Track latest status, score, and instructor feedback.

### Validation and Form Quality

1. All forms use React Hook Form + Zod + zodResolver.
2. Server actions re-validate payloads before persistence.

## The Smart Element (AI Implementation)

This repository includes two functional AI assistants that directly support teaching operations.

### 1) AI Draft Feedback for Submission Review

Purpose: Helps instructors produce first-pass feedback quickly.

Flow:

1. Instructor opens a submission in review page.
2. Clicks Generate AI draft feedback.
3. Server action builds context from assignment title, description, and student note.
4. AI returns concise feedback (Strengths, Improvements, Next Steps).
5. Draft is written into submission feedback for instructor editing.

Fallback behavior:

1. If OPENAI_API_KEY is not configured or API call fails, deterministic fallback feedback is generated.
2. This keeps the feature always functional for demos and offline evaluation.

### 2) AI Assignment Description Improver

Purpose: Reduces time spent manually rewriting assignment briefs and rubrics.

Flow:

1. Instructor enters title and difficulty in assignment form.
2. Clicks Improve description with AI.
3. Server action generates a classroom-ready draft with Objective, Requirements, and Submission Checklist.
4. Draft is injected back into the same form for review/edit.

Fallback behavior:

1. If live LLM is unavailable, a structured fallback description is generated.
2. Instructors can still complete assignment creation without interruption.

### AI Observability

1. Every AI generation event is logged in AIActivity with input/output snapshots.
2. Logged types include PRELIMINARY_FEEDBACK and ASSIGNMENT_DESCRIPTION_DRAFT.

## Bonus Logic (Implemented)

Beyond the base requirement, the project includes extra quality and automation logic:

1. Dual AI assistants instead of a single smart action.
2. AI usage logging for future auditing and prompt-quality analysis.
3. Automatic cache/path revalidation after create/update AI-assisted actions.
4. Student-safe default role on registration.
5. Instructor analytics using Recharts:
   1. Submission status distribution.
   2. Acceptance rate by difficulty.
   3. Assignments with highest needs-improvement ratios.
6. End-to-end server validation with typed parsing and guarded role checks.

## Tech Stack

1. Next.js 16 App Router
2. React 19 + TypeScript
3. Prisma 7 + PostgreSQL driver adapter
4. NextAuth v5 Credentials
5. React Hook Form + Zod
6. Tailwind CSS + shadcn/ui
7. OpenAI SDK (with fallback logic)
8. Biome for lint and formatting

## Project Structure

High-level structure:

1. src/app/login, src/app/signup: auth pages and actions.
2. src/app/instructor: assignment management, submission review, analytics, AI actions.
3. src/app/student: assignment submission and progress tracking.
4. src/lib/ai.ts: AI prompt logic and fallback generators.
5. src/lib/validation.ts and src/lib/form-schemas.ts: server and client schema validation.
6. prisma/schema.prisma and prisma/seed.ts: data model and demo seed data.

## Getting Started

### Prerequisites

1. Node.js 20+
2. pnpm 9+
3. PostgreSQL instance

### Environment Variables

Create a .env file in the project root with at least:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DB_NAME
AUTH_SECRET=replace-with-a-long-random-secret
OPENAI_API_KEY=optional-for-live-ai
OPENAI_MODEL=gpt-4.1-mini
```

Notes:

1. OPENAI_API_KEY is optional because fallback AI logic is implemented.
2. AUTH_SECRET should be set for stable auth encryption in non-dev setups.

### Install and Run

```bash
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

App runs on http://localhost:3000

### Demo Accounts (from seed)

1. Instructor: instructor@demo.com / Instructor123!
2. Student: student@demo.com / Student123!

## Useful Commands

```bash
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm format
pnpm db:studio
```

## Production Notes

1. Configure OPENAI_API_KEY for live LLM outputs in production.
2. Keep fallback behavior enabled for resiliency.
3. Rotate AUTH_SECRET and manage secrets via secure environment settings.
4. Enforce HTTPS and correct auth host configuration in deployment environments.

## Future Bonus Ideas (Brainstormed)

1. AI rubric-aware scoring suggestions with transparent criteria mapping.
2. AI summary digest for each instructor (weekly risk and improvement insights).
3. Prompt versioning dashboard from AIActivity logs.
4. Peer-review quality assistant for student note improvements.

---

If you are evaluating this repository for the Smart Element requirement, focus on:

1. Instructor AI feedback generation.
2. Instructor AI assignment description improvement.
3. Fallback-first reliability and AIActivity logging.
