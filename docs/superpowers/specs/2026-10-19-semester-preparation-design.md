# Semester preparation

Status: implementation authorized on 2026-10-19 after the user approved the visual prototype.

## Intent

Give a student taking a course a semester view alongside the existing exam-preparation view. Show where calendar time has reached, where their most recent completed work falls, and which assignments remain unfinished. Preserve the existing Hebrew, RTL, single-user React/Express/SQLite application.

## Confirmed behavior

- One horizontal, date-proportional semester timeline runs from start on the right to end on the left.
- Assignment deadline arrows point down from above; lecture-date arrows point up from below.
- A striped fill measures elapsed semester time. A solid fill measures the date of the furthest completed lecture or assignment, not the proportion of tasks completed.
- Completing a later event advances the solid fill even when earlier work is incomplete. Earlier unfinished assignments remain visibly indicated.
- Clicking an event toggles completion. A native checkbox and the current status text appear together. Lecture labels are `נצפתה` / `טרם נצפתה`; assignment labels are `הושלמה` / `לא הושלמה`. Do not display a second completion/undo action line under the checkbox.
- The approved summary pairs each percentage with a solid/striped sample and an explanation. Student position includes the latest completed event and date; elapsed time includes today's date. An overdue-assignment link is separate from these measures.
- Keep the current graphite navigation, white working surfaces, blue controls, Heebo typography, and explicit keyboard focus.

## Implementation decisions made by the builder

These fill in unanswered setup details; they were not explicitly selected by the user.

- Each existing subject has `למידה בסמסטר` and `הכנה למבחן` views. Keep the current exam view as the initial default for existing users; the selection remains while switching subjects in the current session.
- One semester per subject in v1. Manually enter semester start/end and individually add, edit, or remove lectures and assignments. No recurring generator, imports, or semester history.
- Semester start/end are independent of study-start/final-exam dates. They may be unset together; otherwise require real calendar dates and end after start.
- Events have a required type, nonblank title (maximum 160 characters), calendar date, and completion boolean. Events must fall inside the semester, inclusive. Editing semester dates cannot strand existing events outside the range; reject that edit with a useful message.
- Assignment dates represent due dates; lecture dates represent the scheduled lecture date. Completion is a boolean, not a grade or submission integration. A future event may be completed in advance.
- An incomplete assignment is overdue when its date is strictly before local today. Due today is not overdue. Additionally, incomplete assignments at or before the solid-fill date are gaps, including same-day ties and future dates. The attention list is the union of overdue assignments and gaps, each shown once.
- Incomplete lectures retain unchecked state but do not create overdue-assignment warnings.
- Events on the same/nearby dates retain their true arrow positions. Stagger their labels into rows with leader lines. Provide horizontal scrolling as needed and a separate editable event list below the timeline.
- Deletion uses an explicit confirmation in the app; ordinary completion toggles remain immediately reversible.

## Calculations and edge states

Use date-only ISO strings and calendar-day arithmetic, independent of daylight-saving transitions. Read today from the browser's local calendar and refresh when the local day changes or the tab regains focus.

For valid start S and end E, position(date) = clamp((date - S) / (E - S), 0, 1) * 100, measured from the right. Elapsed position is position(today). Student position is position(the maximum date among completed events), or 0 with no completed events. Display rounded percentages but retain exact values for positioning. A tie selects a deterministic event by ID for summary text; every tied marker stays accessible.

Reversing completion, removing an event, or changing its date recalculates the solid fill from remaining completed events. Reaching the semester end does not assert that every task was completed. Keep striped and solid fills simultaneously visible by reserving the upper half of the track for stripes and the lower half for solid progress.

Before the semester, elapsed progress is 0; after it, 100. Show a clear before/after message. Missing semester dates show a setup prompt rather than percentages or fabricated progress. A valid semester with no events shows elapsed time and an invitation to add the first event. No completed events shows 0 and an explanatory label. An empty attention list shows a reassuring empty state.

## Persistence and integration

Add nullable-by-empty semester dates to subjects and a `semester_events` table linked by stable subject ID with cascade deletion. Additive, idempotent initialization preserves existing databases. A full state snapshot includes semester dates in subject metadata and `semesterEvents` with owning subject display names and IDs. Rename, delete-subject, and clear-all must handle new state coherently.

Expose subject-scoped semester-date and event CRUD API endpoints. Validate date ranges, types, title length, boolean completion, and ownership server-side. Return Hebrew validation messages for this new feature. Complete/uncomplete requests send the desired boolean, never a server-side toggle, so retries are safe. Use the existing save queue and visible save feedback. Event creation is non-retryable to avoid accidental duplicate POSTs. Keep form drafts on failure and prevent silent lost writes. Disable structural forms while requests are pending; failed retryable writes retain queue/retry feedback.

## Page and accessibility

The subject heading and mode navigation remain outside both views. The semester page contains a date setup/editor, timeline panel, compact summary, legend, assignment attention list, and manual event management. Reuse native controls, accessible names, validation feedback, local save feedback, and visible focus. Status is conveyed by text and checkboxes as well as color. Keep dates/percentages LTR within RTL copy. Timeline completion controls must work with Space and remain focused after updates. Narrow layouts wrap summary and forms; only the timeline scrolls horizontally.

## Non-goals and anti-goals

No accounts, cloud storage, LMS integration, grades, lecture media, notifications, new dependencies, or changes to exam pacing calculations. Do not confuse the solid percentage with the number of completed tasks. Do not hide missed assignments behind a continuous fill or restore the rejected second action line under event checkboxes.

## Acceptance

1. A course with zero exams can configure and use a semester; exam preparation remains accessible.
2. The approved RTL layout, arrow directions, two fills, checkbox status text, and summary are present.
3. Completing a later lecture advances progress past an unfinished earlier assignment, which remains flagged and listed.
4. Undoing the latest event moves progress back; completing the missed assignment clears its warning without moving past the latest event.
5. Same-day events, dense schedules, empty states, invalid dates, pre/post-semester dates, course switching, and reloads behave as defined.
6. API integration tests use in-memory SQLite and cover persistence, validation, ownership, rename/delete/clear, and unchanged exam metadata.
7. The full existing test suite and production build pass. Verify browser CRUD, toggling, keyboard behavior, save/reload, and mode switching against an isolated disposable database.

The prototype under `.superpowers/brainstorm/1302-1792407757/content/semester-timeline-v5.html` is visual evidence, not production source. The implementation may reorganize setup/edit controls while preserving the approved timeline.
