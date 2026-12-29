import { calculateExamTargetDates, practiceQuestions, subjectKey } from "./examUtils.js";
import { calendarDay } from "./semesterTimeline.js";

export function shiftDate(date, days) {
    return new Date((calendarDay(date) + days) * 86400000).toISOString().slice(0, 10);
}

export function studyWeek(date) {
    const weekday = new Date(date).getUTCDay();
    return Array.from({ length: 7 }, (_, index) => shiftDate(date, index - weekday));
}

// Keep the original date for every item. Only today's agenda also shows unfinished earlier work.
export function dailyPlan({ subjects, subjectMeta, exams, semesterEvents = [] }, today) {
    const items = [];
    const active = subjects.filter(subject => !subjectMeta[subject]?.archived);
    const courses = active.map(subject => {
        const meta = subjectMeta[subject] || {};
        const belongs = item => subjectKey(item.subject) === subjectKey(subject);
        const practice = exams.filter(belongs);
        const targets = calculateExamTargetDates(meta.studyStartDate, meta.finalExamDate, practice.length);
        const scheduled = [];
        let undated = 0;
        for (const event of semesterEvents.filter(belongs)) {
            if (calendarDay(event.date) !== null) scheduled.push({ ...event, subject });
        }
        if (calendarDay(meta.finalExamDate) !== null) {
            scheduled.push({ subject, type: "final", date: meta.finalExamDate });
        }
        practice.forEach((exam, index) => {
            const details = { subject, examId: exam.id, title: exam.name || `בחינה ${index + 1}` };
            const { initial, reviews } = practiceQuestions(exam);
            if (initial.length && targets[index]) {
                scheduled.push({ ...details, type: "practice", date: targets[index], numbers: initial });
            } else if (initial.length) undated++;
            const byDate = new Map();
            for (const { number, date } of reviews) {
                if (!byDate.has(date)) byDate.set(date, []);
                byDate.get(date).push(number);
            }
            for (const [date, numbers] of byDate) scheduled.push({ ...details, type: "review", date, numbers });
        });
        scheduled.sort((a, b) => a.date.localeCompare(b.date));
        items.push(...scheduled);
        const next = scheduled.find(item => item.date >= today && !item.completed);
        return { subject, next, undated, hasSemester: !!meta.semesterStartDate };
    });
    const byDay = new Map();
    const earlier = [];
    for (const item of items) {
        if (!byDay.has(item.date)) byDay.set(item.date, []);
        byDay.get(item.date).push(item);
        if (item.date < today && !item.completed && item.type !== "final") earlier.push(item);
    }
    earlier.sort((a, b) => b.date.localeCompare(a.date));
    return { courses, byDay, earlier };
}
