import { todayStr } from './examUtils.js';

/** Date-only arithmetic: UTC is an ordinal, never the student's display timezone. */
export function calendarDay(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
        ? date.getTime() / 86400000 : null;
}

export function calculateSemesterTimeline(events = [], dates = {}, today = todayStr(), labelSpacing = 18) {
    const start = calendarDay(dates.semesterStartDate);
    const end = calendarDay(dates.semesterEndDate);
    const current = calendarDay(today);
    const state = !dates.semesterStartDate || !dates.semesterEndDate ? 'missing-dates'
        : start === null || end === null || end <= start ? 'invalid-dates' : 'ready';
    const empty = { state, events: [], elapsedPosition: null, studentPosition: null,
        latestEvent: null, overdue: [], attention: [], todayState: null };
    if (state !== 'ready') return empty;

    const ordered = events.filter(e => calendarDay(e.date) !== null)
        .slice().sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
    const latestEvent = ordered.findLast(e => e.completed) || null;
    const position = day => Math.max(0, Math.min(100, (day - start) / (end - start) * 100));
    const lanes = { lecture: [], assignment: [] };
    const annotated = ordered.map(event => {
        const point = position(calendarDay(event.date));
        const rowEnds = lanes[event.type] || (lanes[event.type] = []);
        let lane = rowEnds.findIndex(last => point - last >= labelSpacing);
        if (lane === -1) lane = rowEnds.length;
        rowEnds[lane] = point;
        const assignment = event.type === 'assignment' && !event.completed;
        return { ...event, position: point, lane,
            overdue: assignment && current !== null && calendarDay(event.date) < current,
            gap: assignment && latestEvent !== null && event.date <= latestEvent.date };
    });
    return { state, events: annotated, latestEvent,
        elapsedPosition: current === null ? null : position(current),
        studentPosition: latestEvent ? position(calendarDay(latestEvent.date)) : 0,
        overdue: annotated.filter(e => e.overdue),
        attention: annotated.filter(e => e.overdue || e.gap),
        todayState: current === null ? null : current < start ? 'before' : current > end ? 'after' : 'within' };
}
