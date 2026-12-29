---
name: ExamPreparation
description: Hebrew RTL exam study workspace
colors:
  accent: "#1545ce"
  accent-hover: "#10349f"
  accent-light: "#e1eaff"
  accent-ring: "#5371c7"
  bg: "#e9eef6"
  card: "#ffffff"
  card-subtle: "#f1f4fa"
  sidebar: "#111a2c"
  sidebar-ink: "#ffffff"
  sidebar-muted: "#c4cfe4"
  nav-selected: "#2d57d3"
  nav-hover: "#272f40"
  nav-ink: "#d9dfed"
  nav-focus: "#b7c9ff"
  ink: "#10192d"
  ink-secondary: "#2c3b55"
  muted: "#45546d"
  line: "#ccd5e3"
  line-strong: "#a3b1c7"
  control-line: "#707e95"
  ok-bg: "#dcf4e6"
  ok-ink: "#105534"
  bad-bg: "#ffe3e1"
  bad-ink: "#982820"
  half-bg: "#ffedc9"
  half-ink: "#754307"
  stale-bg: "#ebe3ff"
  stale-ink: "#533189"
  ok-border-indicator: "#208052"
  half-border-indicator: "#9a610f"
typography:
  headline:
    fontFamily: "\"Heebo\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"Noto Sans Hebrew\", Arial, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-.025em"
  section-title:
    fontFamily: "\"Heebo\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"Noto Sans Hebrew\", Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.5
  exam-title:
    fontFamily: "\"Heebo\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"Noto Sans Hebrew\", Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "\"Heebo\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"Noto Sans Hebrew\", Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  control:
    fontFamily: "\"Heebo\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"Noto Sans Hebrew\", Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "\"Heebo\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"Noto Sans Hebrew\", Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
  question:
    fontFamily: "\"Heebo\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"Noto Sans Hebrew\", Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
  data-small:
    fontFamily: "\"Heebo\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"Noto Sans Hebrew\", Arial, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "6px"
  md: "8px"
  lg: "14px"
spacing:
  field-gap: "7px"
  control-gap: "6px"
  panel-inline: "24px"
  panel-block: "20px"
  exam-gap: "20px"
  summary-gap: "32px"
  workspace-inline: "40px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.card}"
    typography: "{typography.control}"
    rounded: "{rounded.sm}"
    padding: "8px 15px"
    height: "38px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-ghost:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.control}"
    rounded: "{rounded.sm}"
    padding: "8px 15px"
    height: "38px"
  button-ghost-hover:
    backgroundColor: "{colors.card-subtle}"
    textColor: "{colors.ink}"
  input-planning:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
    height: "38px"
    width: "174px"
  subject-navigation:
    backgroundColor: "{colors.sidebar}"
    textColor: "{colors.nav-ink}"
    rounded: "{rounded.md}"
    padding: "13px 10px"
  subject-navigation-selected:
    backgroundColor: "{colors.nav-selected}"
    textColor: "{colors.card}"
  chip-countdown:
    backgroundColor: "{colors.accent-light}"
    textColor: "{colors.accent}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  card-exam:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
  outcome-success:
    backgroundColor: "{colors.ok-bg}"
    textColor: "{colors.ok-ink}"
    typography: "{typography.question}"
    rounded: "{rounded.sm}"
    height: "32px"
  dialog-subject:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "30px"
    width: "min(480px, 100%)"
---

# Design System: ExamPreparation

## Overview

**Creative North Star: "Graphite navigation and white working surfaces"**

Graphite navigation, a cool light canvas, white working panels, and vivid blue actions define the interface. Heebo carries headings, labels, controls, and study data; compact typography and hairline separators organize the dense workspace.

Hebrew RTL determines alignment and reading order. Numeric dates, scores, and timers remain LTR where needed. Soft outcome washes fill main and sub-question rows, with matching semantic ink for readable study data and text-labeled controls.

**Key Characteristics:**

- Dark right sidebar with a blue selected subject.
- White panels and flat question rows on a cool light canvas.
- Heebo throughout with compact controls and clear keyboard focus.
- Soft semantic row washes with matching ink, text-labeled outcomes, and restrained controls.

## Colors

The frontmatter is normative. The palette uses blue actions and graphite navigation with cool neutral working surfaces.

### Primary

- **Action blue:** primary actions, links, and general keyboard focus; the darker hover tone supplies feedback.
- **Blue wash and ring:** countdowns, selected copy targets, and input or linked-exam focus.
- **Selected navigation blue:** the active subject against the graphite sidebar.

### Secondary

- **Success green:** successful outcomes and high scores.
- **Failure red:** failed outcomes, low scores, and destructive feedback.
- **Partial amber:** partial outcomes, medium scores, and paused timers.
- **Review violet:** retry or stale outcome feedback.

### Neutral

- **Graphite:** sidebar background; pale text and muted labels maintain hierarchy within it.
- **Cool canvas, white, and subtle white:** page background, working panels, and subdued sub-question surfaces.
- **Ink, secondary ink, and muted ink:** primary content, supporting data, and labels.
- **Hairline and stronger line:** row separators and panel or field boundaries.

**The Outcome Color Rule.** Use the shared success, failure, partial, and review washes across the full question row. Tint its supporting data from the matching outcome ink, retain explicit status labels, and leave unattempted rows neutral.

## Typography

**Font:** Heebo with system, Segoe UI, Noto Sans Hebrew, and Arial fallbacks. There is no separate display or monospaced family.

- **Headline:** subject heading; the compact-width fallback reduces it to 26px.
- **Section title:** exam-list heading.
- **Exam title:** editable exam name.
- **Body:** general workspace text.
- **Control:** main actions; ordinary date and number fields use the same size at weight 400.
- **Label and question:** supporting text and inline question controls.
- **Small data:** table headings, dates, timers, and exam metadata.

Tabular figures are used for dates, counts, scores, points, and timers where the existing components specify them. Preserve Hebrew text and LTR numeric strings.

## Layout

Desktop uses an RTL grid with a sticky right sidebar (224px) and a flexible working area. The working area is at most 1500px wide with 26px top, 40px inline, and 72px bottom padding. At widths 1101–1359px the sidebar is 208px and inline workspace padding is 32px; at 1100px and below these become 200px and 28px.

Panels use compact internal spacing. The study summary uses equal columns separated by a hairline. Exam panels use an auto-fit grid with a 510px minimum column and a 20px gap, moving to one column when space is insufficient.

At 800px and below, a graphite header keeps the daily plan and collapsible subject menu accessible. At 580px and below, question controls reflow into labeled rows with larger touch targets. Planning controls wrap separately from the horizontally scrollable timelines. Timelines initially position the current date or pace target in view.

### Daily plan and subject archive

`יומן הלמידה` opens on the local day. A seven-day RTL strip starts on Sunday. The selected day has a solid blue fill with white text and a 230ms sliding wash. The new agenda enters from the side of the chosen day over 190ms. Reduced motion switches immediately. Completed semester events retain a visible checkbox and status. The active subject index sits beside the daily list, stacking below it at 1070px and narrower. Subject names open the workspace and dates jump to the corresponding day.

The navigation separates active subjects from the collapsible archive. Subject options allow archiving or restoring. An archived subject retains its data and shows a restore action when opened.

## Elevation & Depth

Working panels and question groups are flat at rest and on hover. Surface contrast, borders, and separators provide structure. Dialogs use the modal shadow and a dark translucent scrim without background blur.

**The Flat Workspace Rule.** Use surface contrast and hairline borders for workspace structure; reserve substantial elevation for dialogs.

## Shapes

Controls are rectangular with small corners; subject navigation and countdowns use medium corners; outer planning, exam, and dialog panels use large corners. Small metadata badges retain 4–5px corners. Circular status dots are indicators, not navigation containers.

## Components

### Buttons

Primary buttons are blue with white text; hover darkens the background. Ghost buttons are white with a stronger hairline and secondary ink; hover uses the subtle surface. Both use small corners, 38px minimum height, and a 2px blue keyboard outline offset by 3px. Disabled primary actions use 50% opacity.

### Inputs / Fields

Planning dates are 174px wide and 38px high; count fields are 84px wide. White fields have a stronger border, small corners, and 6px 10px padding. Dates read LTR. Focus adds a 2px blue ring with 1px offset. Question fields are 32px high; date and point fields remain transparent until hover or focus.

### Navigation

Subject rows occupy the graphite sidebar. Selection fills the whole row, including the settings button, with navigation blue. Hover and keyboard focus tint the whole row: lighter graphite for unselected subjects and darker blue for the selected subject. The settings button adds a subtle light hover surface within the row. Row spacing stays the same across selection states. The subject name wraps, with the exam count on a second line. A sliders button opens subject options. Selection and options remain independent controls. Sidebar keyboard focus uses a pale blue 2px outline with 2px offset.

### Chips

The countdown uses blue ink on a blue wash with medium corners and 12px 16px padding. Today uses success colors; past dates use muted ink and the neutral line surface. Metadata counts and choice labels stay compact.

### Cards / Containers

Exam panels are white with large corners, clipped content, and a stronger border. Hover only strengthens the border. A compact numeric index accompanies the editable title. The due-date line keeps its date neutral and shows the relative deadline in a semantic badge. A subtle full-width strip groups score, answered count, and total time above the question table. Question groups use large rounded outer corners with an 8px gap between groups and hairline separators only between their nested rows. Main and sub-question rows share the outcome wash when attempted; unattempted sub-questions use the subtle neutral surface. The number column reserves space for the subquestion tree, Hebrew label, attempt badge, and retry action; longer label/action combinations wrap inside that column. Compact cards reserve column widths for complete status labels and native dates. The list heading carries the add-exam action.

### Question outcomes

The complete row uses the existing success green, failure red, partial amber, or review violet wash. Dates, points, timers, and question labels use the corresponding semantic ink. Editable date and point fields retain fine borders, and rows have consistent spacing. On narrow layouts the outcome wash covers the whole wrapped row, including the spaces between cells. Outcome selects retain their text labels and a fine semantic border; timer buttons use white surfaces for a clear affordance. Hover gently deepens the same wash. Unattempted rows stay neutral, and questions excluded from choice scoring retain their existing neutral treatment.

### Study summary and linked exam

The learning plan and study summary share one white planning panel. The unchanged timeline sits above two compact practice and review lanes, separated by fine rules. One compact footer at the bottom combines colored outcome counts, the ready-review count, and the completed-exam total. It retains the former mastery strip’s subtle background, small stroke icons, and 11px text; there is no duplicate summary or aggregate progress bar. Practice links use 40px minimum height and inline exam, question, and count text; lane icons have no enclosing tiles. The two lanes have equally sized sections with the same heading hierarchy. The next-exam link uses action blue; its destination gets a blue border and ring through the native target state.

### Dialogs

Creation and copy-layout flows use native modal dialogs with labeled headings, white panels, large corners, and modal elevation. The creation panel is at most 480px wide; panel padding is 30px. The background becomes inert while open and focus returns to the launcher on close. Motion is brief: ordinary control color transitions take 160ms, new exam reveals take 200ms, and dialogs enter or exit in 180–240ms. Reduced-motion overrides minimize animation and transition durations.

## Do's and Don'ts

### Do:

- Do preserve Hebrew RTL flow and logical inline spacing.
- Do keep dates, timers, and score strings readable in LTR order.
- Do preserve visible keyboard focus and explicit control labels.
- Do use white panels, soft outcome row washes, and matching semantic ink.
- Do keep subject selection and subject options as separate controls.

### Don't:

- Don't restore the rejected warm-white and deep-green identity.
- Don't use saturated row fills or thick colored outlines around questions.
- Don't use pill-shaped subject navigation or decorative card lift.
- Don't invent logos, imagery, or branding claims.
- Don't replace outcome text with color alone.

### Learning plan

The desktop learning plan uses one organized toolbar: an 18px section heading, grouped date and exam-count fields, and the visible blue pace message צריך להשלים מבחן כל X ימים. Everything stays vertically centered in one RTL row. The start date sits to the right of the final date with a left-pointing arrow between them; dates retain accessible names without visible captions. The exam-count label sits beside its input. Matching bordered inputs are 36px high; date inputs are 148px wide and the count is 64px wide. A fine vertical rule separates the pace message. Containers at most 900px wide use tighter gaps and 136px date fields. The toolbar scrolls horizontally only when its compact controls cannot fit. The continuous 20px outcome bar has centered exam separators and rounded line ends. A blue tab sits centered over the exam whose deadline is next, snapping between exam columns as deadlines pass. The tab reads להשלמה / לשמירה על הקצב, with 12px semibold primary text and 11px supporting text; completed targets read היעד הושלם. It is 42px high and touches the bar, with small rounded top corners (6px) and square bottom corners. It belongs to its exam column and scrolls with that exam. After the last deadline it remains on the final exam; shared deadlines target the last exam due that day. Empty or invalid plans have no target marker. There is no stem, divider, or pointer, and the progress segments remain unobscured. Exam names use 14px semibold type; dates and completion labels use 12px type. Fine neutral rules group the details below each exam without competing with the outcome bar. Each exam gets at least 120px of reading space, with horizontal scrolling for dense plans. The timeline grows with its content; its minimum height is 148px. Legend labels and the completion total use 12px type, with a semibold completed-exam count. Exam links have an explicit blue keyboard outline; reduced-motion preferences disable local transitions.

Implementation sources: `src/styles/variables.css`, the final overrides in `src/styles/workspace.css`, `src/styles/question-workspace.css`, `src/styles/learning-plan.css`, and the existing base/component styles imported before them. Full preview snippets, focus, motion, and breakpoint extensions live in `.impeccable/design.json`.

### Semester workspace

The course has text-button navigation for `למידה בסמסטר` and `הכנה למבחן`, with an accent underline on the selected view. The semester surface inherits the existing tokens and typography. Its styles live in `src/styles/semester.css` and `src/styles/compact.css`.

A white timeline panel has a compact heading and an independent date editor. Its summary pairs normal-size labels and 18px tabular percentages with solid/striped samples; the student's latest event and today's date sit on supporting lines. A separate text link calls out overdue assignments. Fine rules organize the summary; there are no metric cards.

The timeline starts on the right. Assignment arrows approach from above and lecture arrows from below. The 28px neutral track dedicates 14px to striped elapsed progress and 14px to solid blue student position, so both remain visible regardless of which is further ahead. Dense events use staggered label lanes with 120px vertical pitch. Arrows retain date-proportional positions. Event labels include a native checkbox and adjacent current status text, with success ink on completed items and explicit warnings for overdue/gap assignments. Do not add a second completion/undo action line below the checkbox.

An attention list below the legend keeps unfinished assignments findable. The event management list and inline create/edit forms sit beneath the panel. On narrow viewports summary/form controls wrap and management rows stack; only the timeline scrolls horizontally. Focus stays visible on checkbox labels, controls, the scroll region, and the attention destination. Reduced motion removes local transitions.
