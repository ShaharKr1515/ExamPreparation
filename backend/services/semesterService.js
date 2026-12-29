import { db } from '../db/database.js';
import { calendarDay } from '../../src/utils/semesterTimeline.js';

const invalid = message => { throw Object.assign(new Error(message), { status: 400 }); };
const mapEvent = row => ({ id:Number(row.id), subjectId:Number(row.subject_id), subject:row.subject,
    type:row.type, title:row.title, date:row.date, completed:!!row.completed });

export function listSemesterEvents() {
    return db.prepare(`SELECT e.*, s.name AS subject FROM semester_events e
        JOIN subjects s ON s.id = e.subject_id ORDER BY e.date, e.id`).all().map(mapEvent);
}

export function updateSemesterDates(subject, input) {
    const start = input?.semesterStartDate;
    const end = input?.semesterEndDate;
    if (!(start === '' && end === '')) {
        if (calendarDay(start) === null || calendarDay(end) === null) invalid('יש להזין תאריכי התחלה וסיום תקינים.');
        if (end <= start) invalid('סוף הסמסטר חייב להיות אחרי תחילתו.');
    }
    const outside = db.prepare('SELECT id FROM semester_events WHERE subject_id = ? AND (date < ? OR date > ?) LIMIT 1')
        .get(subject.id, start, end);
    if (outside) invalid('יש הרצאות או מטלות מחוץ לטווח החדש. יש לעדכן אותן לפני שינוי התאריכים.');
    db.prepare('UPDATE subjects SET semester_start_date = ?, semester_end_date = ? WHERE id = ?').run(start, end, subject.id);
    return {semesterStartDate:start, semesterEndDate:end};
}

function validateEvent(subject, input) {
    if (!['lecture','assignment'].includes(input.type)) invalid('יש לבחור הרצאה או מטלה.');
    if (typeof input.title !== 'string' || !input.title.trim() || input.title.trim().length > 160) invalid('יש להזין שם באורך של עד 160 תווים.');
    if (typeof input.completed !== 'boolean') invalid('סימון ההשלמה אינו תקין.');
    if (!subject.semester_start_date || !subject.semester_end_date) invalid('יש להגדיר תחילה את תאריכי הסמסטר.');
    if (calendarDay(input.date) === null) invalid('יש להזין תאריך תקין.');
    if (input.date < subject.semester_start_date || input.date > subject.semester_end_date) invalid('התאריך חייב להיות בטווח הסמסטר.');
    return {...input, title:input.title.trim()};
}

function getEvent(subject, id) {
    const row = Number.isSafeInteger(Number(id)) && db.prepare('SELECT * FROM semester_events WHERE subject_id = ? AND id = ?').get(subject.id, Number(id));
    if (!row) throw Object.assign(new Error('ההרצאה או המטלה לא נמצאה בקורס הזה.'), {status:404});
    return mapEvent({...row, subject:subject.name});
}

export function createSemesterEvent(subject, input) {
    const event = validateEvent(subject, {...input, completed:input?.completed === undefined ? false : input.completed});
    const result = db.prepare('INSERT INTO semester_events(subject_id,type,title,date,completed) VALUES (?,?,?,?,?)')
        .run(subject.id, event.type, event.title, event.date, Number(event.completed));
    return getEvent(subject, Number(result.lastInsertRowid));
}

export function updateSemesterEvent(subject, id, patch) {
    const existing = getEvent(subject, id);
    const keys = Object.keys(patch || {});
    if (!keys.length || keys.some(key => !['type','title','date','completed'].includes(key))) invalid('יש לשלוח שדות עדכון תקינים.');
    const event = validateEvent(subject, {...existing, ...patch});
    db.prepare('UPDATE semester_events SET type = ?, title = ?, date = ?, completed = ? WHERE id = ? AND subject_id = ?')
        .run(event.type, event.title, event.date, Number(event.completed), existing.id, subject.id);
    return getEvent(subject, existing.id);
}

export function deleteSemesterEvent(subject, id) {
    const event = getEvent(subject, id);
    db.prepare('DELETE FROM semester_events WHERE id = ? AND subject_id = ?').run(event.id, subject.id);
    return {ok:true};
}
