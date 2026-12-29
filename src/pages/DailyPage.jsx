import { useMemo, useRef, useState } from "react";
import { useExams } from "../context/ExamsContext.jsx";
import { useToday } from "../hooks/useToday.js";
import { dailyPlan, shiftDate, studyWeek } from "../utils/dailyPlan.js";
import { formatDisplayDate } from "../utils/examUtils.js";
import { SemesterCompletion } from "../components/SemesterTimeline.jsx";
import Icon from "../components/Icon.jsx";

const shortDays = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
const weekdays = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
const longDate = new Intl.DateTimeFormat("he-IL", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});
const labels = { assignment: "מטלה", lecture: "הרצאה", practice: "תרגול", review: "חזרה", final: "בחינה סופית" };
const icons = { assignment: "assignment", lecture: "book", practice: "play", review: "repeat", final: "final" };

function Week({ date, today, byDay, select }) {
    const week = studyWeek(date);
    const position = week.indexOf(date);
    return <nav className="week-strip" aria-label="בחירת יום" style={{ "--day": position }}>
        {week.map((day, index) => {
            const items = byDay.get(day) || [];
            const pending = items.filter(item => !item.completed).length;
            const done = items.length > 0 && !pending;
            const status = done ? "הכול הושלם" : pending ? (pending === 1 ? "משימה אחת" : `${pending} משימות`) : "אין משימות";
            return <button key={index} type="button" className="week-day"
                aria-current={day === today ? "date" : undefined} aria-pressed={day === date}
                aria-label={`${longDate.format(new Date(day))}, ${status}`} onClick={() => select(day)}>
                <span>{day === today ? "היום" : <><span className="long-weekday">{weekdays[index]}</span>
                    <span className="short-weekday">{shortDays[index]}</span></>}</span>
                <time dateTime={day}>{Number(day.slice(-2))}</time>
                <span className="day-load" aria-hidden="true">{done ? <Icon name="check" size={16} />
                    : items.filter(item => !item.completed).slice(0, 3).map((item, i) =>
                        <i key={i} className={`tone-${item.type}`} />)}
                    {pending > 3 && <small>+</small>}
                </span>
                <span className="day-count" aria-hidden="true">{items.length ? status : ""}</span>
            </button>;
        })}
    </nav>;
}

function Tasks({ items, earlier, onOpen, onToggle }) {
    return <ul className="agenda-tasks">{items.map(item => {
        const { type, subject, title, date, numbers, examId } = item;
        const semester = type === "lecture" || type === "assignment";
        const action = type === "review" ? "לחזרה" : type === "practice" ? "לתרגול" : "למקצוע";
        return <li key={`${type}-${item.id ?? examId ?? subject}-${date}`} className={item.completed ? "is-done" : ""}>
            <Icon name={icons[type]} size={22} className={`tone-${type}`} />
            <div className="task-copy">
                <strong>{numbers && <span className={`tone-${type}`}>{labels[type]} · </span>}<bdi>{title || labels[type]}</bdi></strong>
                <div><bdi>{subject}</bdi>{semester && <> · <span className={`tone-${type}`}>{labels[type]}</span></>}
                    {numbers && <> · <span className="question-numbers">{numbers.length === 1 ? "שאלה" : "שאלות"} <bdi dir="ltr">{numbers.join(", ")}</bdi></span></>}
                    {earlier && <> · <time dir="ltr" dateTime={date}>{formatDisplayDate(date)}</time></>}
                </div>
            </div>
            {semester ? <SemesterCompletion event={item} onToggle={onToggle} context={subject} />
                        : <button type="button" className={`agenda-action tone-${type}`} aria-label={`${action} · ${subject} · ${title || labels[type]}`}
                    onClick={() => onOpen(subject, "exam", examId)}>{action}<Icon name="arrow" size={16} /></button>}
        </li>;
    })}</ul>;
}

function CourseIndex({ courses, today, select, onOpen, onNew }) {
    return <section className="course-index" aria-labelledby="course-index-title">
        <h2 id="course-index-title">מקצועות פעילים <span>{courses.length}</span></h2>
        <ul>{courses.map(({ subject, next, undated, hasSemester }) => <li key={subject}>
            <div className="course-line">
                <button type="button" className="course-jump" onClick={() => onOpen(subject,
                    (next ? ["assignment", "lecture"].includes(next.type) : hasSemester && !undated) ? "semester" : "exam")}>
                    <span><strong>{subject}</strong>
                        <small>{next ? <>{labels[next.type]}{next.title && <> · <bdi>{next.title}</bdi></>}</>
                            : undated ? "הגדרת תאריכי תרגול" : "אין מועדים קרובים"}</small>
                    </span>
                </button>
                {next && <button className="date-jump" type="button" onClick={() => select(next.date, true)}
                    aria-label={`הצגת היום ביומן · ${subject} · ${formatDisplayDate(next.date)}`}>
                    <time dateTime={next.date}>{today === next.date ? "היום" : formatDisplayDate(next.date).slice(0, 5)}</time>
                    <Icon name="chevron" size={15} />
                </button>}
            </div>
            {!!undated && next && <button type="button" className="undated-link" onClick={() => onOpen(subject, "exam")}>
                {undated === 1 ? "בחינה אחת ללא תאריך" : `${undated} בחינות ללא תאריך`} · הגדרת תאריכים
            </button>}
        </li>)}</ul>
        <button className="agenda-action" type="button" onClick={onNew}><Icon name="plus" />מקצוע חדש</button>
    </section>;
}

export default function DailyPage({ selectedDay, onSelect, onOpen, onNew }) {
    const { state, updateSemesterEvent, saveStatus, setSubjectArchived } = useExams();
    const today = useToday();
    const date = selectedDay || today;
    const [direction, setDirection] = useState(0);
    const [error, setError] = useState("");
    const header = useRef(null);
    const { courses, byDay, earlier } = useMemo(() => dailyPlan(state, today), [state, today]);
    const items = byDay.get(date) || [];
    const previous = date === today ? earlier : [];
    const upcoming = [...byDay.keys()].filter(day => day > date && byDay.get(day).some(item => !item.completed)).sort()[0];
    const next = byDay.get(upcoming)?.find(item => !item.completed);
    const completed = items.filter(item => item.completed).length;

    function select(day, jump = false) {
        setDirection(day > date ? -1 : 1);
        onSelect(day === today ? null : day);
        if (jump) {
            header.current.focus({ preventScroll: true });
            header.current.scrollIntoView({ block: "start" });
        }
    }
    async function toggle(item, completed) {
        setError("");
        try {
            await updateSemesterEvent(item.subject, item.id, { completed });
        } catch {
            setError("לא ניתן לשמור את הסימון. נסה שוב.");
        }
    }

    if (!courses.length) return <section className="empty-state">
        <Icon name="archive" size={36} /><h1>כל המקצועות בארכיון</h1>
        <p>החזרת מקצוע תציג שוב את המשימות שלו ביומן.</p>
        <ul className="restore-list">
            {state.subjects.map(subject => <li key={subject}>
                <bdi>{subject}</bdi>
                <button className="btn ghost" type="button" disabled={saveStatus.pending > 0}
                    aria-label={`החזרת ${subject} למקצועות הפעילים`} onClick={() => setSubjectArchived(subject, false)}>
                    <Icon name="repeat" size={16} />החזרה
                </button>
            </li>)}
        </ul>
        <button type="button" className="btn primary" onClick={onNew}><Icon name="plus" />מקצוע חדש</button>
    </section>;

    return <div className="daily-plan">
        <header className="agenda-heading" ref={header} tabIndex={-1}>
            <div><h1>יומן הלמידה</h1><p aria-live="polite">{longDate.format(new Date(date))}</p></div>
            <div className="week-controls">
                <button className="btn ghost" type="button" aria-label="השבוע הקודם" onClick={() => select(shiftDate(date, -7))}><Icon name="chevron" /></button>
                <button className="btn ghost" type="button" onClick={() => select(today)}>היום</button>
                <button className="btn ghost" type="button" aria-label="השבוע הבא" onClick={() => select(shiftDate(date, 7))}><Icon name="chevron" /></button>
            </div>
        </header>
        <Week date={date} today={today} byDay={byDay} select={select} />
        {error && <p className="semester-error" role="alert">{error}</p>}
        <div className="agenda-layout">
            <div className="day-list" key={date} style={{ "--direction": direction }}>
                <section aria-labelledby="agenda-title">
                    <h2 id="agenda-title">{date === today ? "מתוכנן להיום" : "מתוכנן ליום זה"}
                        {!!items.length && <span>{items.length}</span>}
                        {!!completed && <small><Icon name="check" size={16} />הושלמו {completed} מתוך {items.length}</small>}
                    </h2>
                    {items.length ? <Tasks items={items} onOpen={onOpen} onToggle={toggle} /> :
                        <div className="agenda-empty">
                            <p>אין משימות ליום הזה</p>
                            {next ? <button type="button" className="upcoming-jump" onClick={() => select(upcoming)}>
                                <Icon name="calendar" size={22} />
                                <span>המועד הבא · {longDate.format(new Date(upcoming))}
                                    <strong><bdi>{next.subject}</bdi> · {labels[next.type]} {next.title && <bdi>{next.title}</bdi>}</strong>
                                </span>
                                <Icon name="arrow" />
                            </button>
                                : <p>אפשר להוסיף הרצאות ומטלות או לקבוע תאריכי תרגול במקצועות הפעילים.</p>}
                        </div>}
                </section>
                {previous.length > 0 && <section aria-labelledby="earlier-title">
                    <h2 id="earlier-title"><Icon name="clock" />להשלמה מימים קודמים <span>{previous.length}</span></h2>
                    <Tasks items={previous} earlier onOpen={onOpen} onToggle={toggle} />
                </section>}
            </div>
            <CourseIndex courses={courses} today={today} select={select} onOpen={onOpen} onNew={onNew} />
        </div>
    </div>;
}
