# Exam Preparation Tracker

A small, single-user study tracker for planning practice exams and recording question-level progress. It is designed for local use or simple self-hosting: there are no accounts, authentication flows, or multi-user features.

## Highlights

- React 18 interface with a Vite development and production build
- Express 5 REST API backed by Node's built-in SQLite module
- Derived practice-exam scheduling based on study dates and planned exam counts
- Question and sub-question tracking, including outcomes, points, attempt dates, and retry counts
- Per-question timers that persist with the rest of the study data
- A semester workspace for lecture and assignment dates, completion, elapsed time, and unfinished assignments
- A daily plan across active subjects with a Sunday–Saturday week selector and direct links to practice questions
- Reversible subject archiving, responsive phone layouts, and reduced-motion support
- Node test suite for scheduling, countdowns, layout copying, and retry behavior
- Multi-stage Docker image with persistent SQLite storage
- GitHub Actions publishing to the GitHub Container Registry (GHCR) after tests and a production build pass

The interface is in Hebrew and uses a right-to-left layout.

## Daily plan

With subjects saved, the app opens on **יומן הלמידה**. Choose a day to see its lectures, assignments, practice exams, reviews, and finals. Today's list also includes unfinished work from earlier days. Mark semester events complete directly in the list. Practice and review entries update when you record answers in the linked exam.

The active subject index shows each subject's next scheduled item. Select its date to jump to that day or its name to open the subject. In the subject settings menu, use **העברה לארכיון** to hide a subject from the plan. Open **ארכיון** to restore it. Existing subjects start active and archiving keeps all study data.

Restart the Express server after updating so the SQLite migration and archive endpoint are available.

## Architecture

The React frontend calls an Express REST API. During development, Vite serves the frontend on port 5173 and proxies `/api` requests to Express on port 3000. In production, Express serves the compiled `dist/` assets and the API from one process.

SQLite data is stored in `data/exampreparation.db` by default. Recommended practice-exam dates are derived from each subject's study start date, final exam date, and planned exam count rather than stored as duplicate state.

This is intentionally a single-user application. Run it on your computer or behind the access controls of a trusted self-hosted environment; it does not implement application-level authentication or user isolation.

## Requirements

- Node.js 24 or newer
- npm

Node 24 is required because the backend uses `node:sqlite`.

## Development

Install dependencies:

```bash
npm ci
```

Run the Express API with file watching in one terminal:

```bash
npm run server:dev
```

Run Vite in a second terminal:

```bash
npm run dev
```

Open `http://localhost:5173`. Vite provides frontend hot module replacement and proxies API calls to `http://localhost:3000`.

## Tests and production build

```bash
npm test
npm run build
```

`npm test` always uses an isolated in-memory SQLite database; integration tests never use the application's stored study data.

## Production

Install exactly the locked dependencies, build the frontend, and start Express:

```bash
npm ci
npm run build
npm start
```

Open `http://localhost:3000` unless `PORT` is set to a different value.

### Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Port used by the production Express server |
| `DATABASE_PATH` | `./data/exampreparation.db` | SQLite database file; `:memory:` is also supported for temporary runs and tests |

The directory containing `DATABASE_PATH` is created automatically.

## Docker

Build the image:

```bash
docker build -t exam-preparation .
```

Run it with `/data` persisted in a named volume:

```bash
docker volume create exam-preparation-data
docker run --rm \
  -p 3000:3000 \
  -v exam-preparation-data:/data \
  exam-preparation
```

The container sets `DATABASE_PATH=/data/exampreparation.db`. Mounting `/data` keeps the SQLite database when the container is replaced.

Pushes to `main` run the test suite and production build before publishing `ghcr.io/shaharkr1515/exampreparation:latest` to GHCR.

## Project structure

```text
backend/             Express app, routes, services, and SQLite access
public/              Static assets copied by Vite
src/                 React components, state, API client, and styles
test/                Node test suite
data/                Local SQLite storage (ignored by Git and Docker)
Dockerfile           Multi-stage production image
vite.config.js       Vite configuration and development API proxy
```

## Main API routes

- `GET /api/state` returns the complete application state.
- `/api/subjects` provides subject create, update, and delete operations.
- `/api/exams` provides exam and question operations, including layout copying and timer updates.
- `PATCH /api/subjects/:name/semester` saves independent semester start/end dates.
- `/api/subjects/:name/semester/events` creates lecture or assignment events; `PATCH` and `DELETE` on `/:id` edit or remove them.
- `POST /api/clear-all` clears all stored study data.

## Semester learning

Select a subject, then choose **למידה בסמסטר**. Set its semester dates and add lectures or assignment deadlines manually. Semester dates are separate from exam-study dates; subjects can use the semester view with zero practice exams.

The timeline runs right to left. Assignment arrows sit above it and lecture arrows below. Stripes show calendar time elapsed; the solid fill reaches the date of the latest completed event, even when earlier assignments remain unfinished. This percentage represents a position in the semester, not the share of tasks completed. Toggle the checkbox or its event label to complete/uncomplete it. Current status text stays beside the checkbox.

Overdue assignments and unfinished assignments behind the student's position remain visible in the attention list. Same-day events use stacked labels while arrows keep their true dates. Use the editable list below the timeline to change titles/dates or delete events. Everything persists in the same local SQLite database. Existing databases are upgraded automatically without changing exam plans.
