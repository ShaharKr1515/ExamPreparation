import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarDay, calculateSemesterTimeline } from '../src/utils/semesterTimeline.js';

const dates = { semesterStartDate: '2026-10-01', semesterEndDate: '2026-10-31' };
const event = (id, type, date, completed = false) => ({ id, type, date, completed, title: `אירוע ${id}` });

test('semester position follows the latest completed date, leaving earlier assignments visible', () => {
    const events = [event(1, 'assignment', '2026-10-07'), event(2, 'lecture', '2026-10-16', true)];
    const model = calculateSemesterTimeline(events, dates, '2026-10-19');
    assert.equal(model.studentPosition, 50);
    assert.equal(model.elapsedPosition, 60);
    assert.equal(model.latestEvent.id, 2);
    assert.deepEqual(model.attention.map(e => e.id), [1]);
    assert.equal(calculateSemesterTimeline(events.map(e => ({ ...e, completed: false })), dates, '2026-10-19').studentPosition, 0);
});

test('overdue excludes today and distinguishes future gaps while deduplicating attention', () => {
    const model = calculateSemesterTimeline([
        event(1, 'assignment', '2026-10-05'), event(2, 'assignment', '2026-10-19'),
        event(3, 'assignment', '2026-10-25'), event(4, 'lecture', '2026-10-25', true),
        event(5, 'lecture', '2026-10-04'), event(6, 'assignment', '2026-10-28'),
    ], dates, '2026-10-19');
    assert.deepEqual(model.overdue.map(e => e.id), [1]);
    assert.deepEqual(model.attention.map(e => e.id), [1, 2, 3]);
    assert.equal(model.events.find(e => e.id === 3).gap, true);
    assert.equal(model.events.find(e => e.id === 5).overdue, false);
});

test('completion, event date changes and deletion recompute progress from source events', () => {
    const first = event(1, 'lecture', '2026-10-07', true);
    const last = event(2, 'assignment', '2026-10-25', true);
    assert.equal(calculateSemesterTimeline([first, last], dates, '2026-10-19').studentPosition, 80);
    assert.equal(calculateSemesterTimeline([first], dates, '2026-10-19').studentPosition, 20);
    assert.equal(calculateSemesterTimeline([first, {...last, date:'2026-10-10'}], dates, '2026-10-19').studentPosition, 30);
    assert.equal(calculateSemesterTimeline([first, {...last, completed:false}], dates, '2026-10-19').studentPosition, 20);
});

test('elapsed time clamps outside the semester and no events means zero student progress', () => {
    const before = calculateSemesterTimeline([], dates, '2026-09-30');
    assert.equal(before.elapsedPosition, 0); assert.equal(before.todayState, 'before');
    const after = calculateSemesterTimeline([], dates, '2026-11-01');
    assert.equal(after.elapsedPosition, 100); assert.equal(after.todayState, 'after');
    assert.equal(after.studentPosition, 0); assert.equal(after.latestEvent, null);
});

test('missing and invalid semester dates do not fabricate geometry', () => {
    assert.equal(calculateSemesterTimeline([], {}, '2026-10-19').state, 'missing-dates');
    for (const range of [
        { semesterStartDate:'2026-02-30', semesterEndDate:'2026-03-30' },
        { semesterStartDate:'2026-10-01', semesterEndDate:'2026-10-01' },
        { semesterStartDate:'2026-10-31', semesterEndDate:'2026-10-01' },
    ]) assert.equal(calculateSemesterTimeline([], range, '2026-10-19').state, 'invalid-dates');
});

test('calendar arithmetic validates leap days and stays constant across daylight saving', () => {
    assert.equal(calendarDay('2026-02-29'), null);
    assert.equal(calendarDay('2028-02-29') - calendarDay('2028-02-28'), 1);
    assert.equal(calendarDay('2026-03-30') - calendarDay('2026-03-27'), 3);
    assert.equal(calendarDay('2026-2-01'), null);
});

test('same-day events get separate label lanes without changing their dates or arrow positions', () => {
    const model = calculateSemesterTimeline([
        event(3, 'lecture', '2026-10-16', true), event(2, 'lecture', '2026-10-16', true),
        event(1, 'assignment', '2026-10-16'), event(4, 'lecture', '2026-10-17'),
    ], dates, '2026-10-19');
    const lectures = model.events.filter(e => e.type === 'lecture');
    assert.equal(new Set(lectures.map(e => e.lane)).size, 3);
    assert.equal(model.events.find(e => e.id === 1).lane, 0);
    assert.equal(lectures.find(e => e.id === 2).position, 50);
    assert.equal(model.latestEvent.id, 3);
    assert.equal(calculateSemesterTimeline([...model.events].reverse(), dates, '2026-10-19').latestEvent.id, 3);
});
