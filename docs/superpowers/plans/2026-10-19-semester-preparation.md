# Semester Preparation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Add a persistent semester workspace beside the existing exam workspace.

**Architecture:** Add a subject-owned semester service and REST API, extend the existing state/save queue, and render a focused React semester page. Calculate date geometry and attention states in a pure utility shared with the server's date validation.

**Tech Stack:** React 18, Vite, Express 5, Node 24 SQLite, Node test runner; no dependencies added.

**Spec:** `docs/superpowers/specs/2026-10-19-semester-preparation-design.md`

## Global Constraints

- Hebrew-only UI; RTL timeline runs from right to left.
- Single-user local SQLite; preserve exam data and date calculations.
- Solid progress is the latest completed event date, not task completion percentage.
- Native completion checkbox with adjacent status text; no second action line.
- Manual entry; one semester per subject; independent semester dates.
- Continue implementation in the existing `dev` checkout under the user's explicit go-ahead. Keep changes reviewable and uncommitted in this restricted workspace.

## Review Focus

- Date changes cannot leave existing events outside the semester.
- Completion retries must set explicit state and preserve later queued edits.
- Renames/deletions cannot leak semester events into another subject.
- Overdue and progress-gap assignments are distinct sets with a deduplicated attention list.
- Dense/same-day events must remain individually reachable without moving arrow dates.

## Task 1: Date geometry and attention rules

**Files:** create `src/utils/semesterTimeline.js`, `test/semesterTimeline.test.js`.

**Interfaces:** `calendarDay(value): number|null`; `calculateSemesterTimeline(events, {semesterStartDate, semesterEndDate}, today): {state, events, elapsedPosition, studentPosition, latestEvent, overdue, attention, todayState}`. Annotated events include exact right-based `position` and collision `lane`; layout lane assignment accepts minimum percent spacing.

- [x] Write tests for latest-date completion, reversal, date proportionality, missing dates, DST/date-only arithmetic, pre/post semester, ties, overdue vs future gaps, and dense lane assignment.
- [x] Run `node --import ./test/setup.js --test test/semesterTimeline.test.js`; expect missing module/function failure before implementation.
- [x] Implement pure date calculations and deterministic label lane assignment.
- [x] Run focused tests; expect all pass.

## Task 2: Persistent semester CRUD

**Files:** create `backend/services/semesterService.js`, `backend/routes/semester.routes.js`, `test/semesterApi.test.js`; modify `backend/db/database.js`, `backend/app.js`, `backend/services/examService.js`, `src/services/api.js`.

**Interfaces:** `PATCH /api/subjects/:name/semester` accepts `{semesterStartDate,semesterEndDate}`; `POST /api/subjects/:name/semester/events` accepts `{type,title,date,completed?}`; `PATCH /api/subjects/:name/semester/events/:id` accepts changed event fields; `DELETE` same URL. Return updated event/date metadata. Full state adds `semesterEvents` and independent semester dates in `subjectMeta`.

- [x] Write API tests for creation, update, explicit completion, reload/full snapshot, invalid calendar dates/types/booleans/title, cross-subject IDs, range changes, rename, cascade/clear, and preserved exam dates.
- [x] Run focused API tests; expect missing endpoint failures.
- [x] Implement additive migration, validation, service, routes, snapshot and client functions.
- [x] Run full `npm test`; expect all pass.

## Task 3: Semester page and state integration

**Files:** create `src/pages/SemesterPage.jsx`, `src/components/SemesterTimeline.jsx`, `src/components/SemesterEventForm.jsx`, `src/styles/semester.css`; modify `src/App.jsx`, `src/context/ExamsContext.jsx`, `src/styles.css`, `src/components/Icon.jsx`, `src/components/NewSubjectModal.jsx`.

**Interfaces:** provider exposes `updateSemesterDates(name,dates)`, `addSemesterEvent(name,event)`, `updateSemesterEvent(name,id,patch)`, `deleteSemesterEvent(name,id)` via the existing queue. Date/create/update form helpers resolve boolean success, keep drafts on failure, and report local errors. Completion is optimistic with explicit desired state and failure recovery. Timeline takes annotated model plus toggle callbacks. Forms use native calendar controls with range constraints.

- [x] Connect both modes to the existing shell; default exam mode, session-preserved mode choice.
- [x] Add semester dates and event CRUD with inline validation, pending states, and edit/cancel controls; permit creating a subject with zero initial exams from the existing dialog.
- [x] Implement approved summary, arrow geometry, stacked labels, two fill layers, overdue/gap list, native checkbox plus status, empty states, and local-day refresh.
- [x] Verify the production build with `npm run build`; expect success.
- [x] Browser-test isolated fixture CRUD, checkbox/Space toggling, latest-event rollback, overdue removal, mode/course switching, reload persistence, same-day crowded labels, and compact layout.

## Task 4: Verification and documentation

**Files:** update `PRODUCT.md`, `DESIGN.md`, `README.md`, this plan; store execution ledger and browser evidence under ignored `.superpowers/`.

- [x] Run the full suite and production build after final changes.
- [x] Request a fresh whole-change review against the spec and Review Focus; resolve material findings with regression tests.
- [x] Document the actual page and APIs and mark plan tasks complete.
- [x] Leave the tested implementation in the shared checkout and report checks and any limitations.
