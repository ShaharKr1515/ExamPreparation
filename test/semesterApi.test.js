import './setup.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../backend/app.js';
import * as svc from '../backend/services/examService.js';

async function fixture(t) {
    svc.clearEverything();
    svc.createSubject('קורס א', { examCount: 1, studyStartDate:'2026-12-01', finalExamDate:'2027-02-01' });
    svc.createSubject('קורס ב');
    const server = createApp().listen(0, '127.0.0.1');
    await once(server, 'listening');
    t.after(() => new Promise(resolve => server.close(resolve)));
    const request = async (url, method = 'GET', body) => {
        const response = await fetch(`http://127.0.0.1:${server.address().port}${url}`, {
            method, headers:{'Content-Type':'application/json'}, ...(body ? {body:JSON.stringify(body)} : {}),
        });
        const text = await response.text();
        return {status:response.status, body:text.startsWith('{') || text.startsWith('[') ? JSON.parse(text) : text};
    };
    const base = `/api/subjects/${encodeURIComponent('קורס א')}/semester`;
    return {request, base};
}
const dates = {semesterStartDate:'2026-10-01', semesterEndDate:'2027-01-31'};

test('archive and restore survive reload and rename without altering exams or events', async t => {
    const { request, base } = await fixture(t);
    const subject = base.slice(0, -'/semester'.length);
    await request(base, 'PATCH', dates);
    await request(`${base}/events`, 'POST', { type:'lecture', title:'מבוא', date:'2026-10-20' });
    const before = (await request('/api/state')).body;
    assert.equal((await request(`${subject}/archive`, 'PATCH', { archived: 'false' })).status, 400);
    assert.equal((await request('/api/subjects/missing/archive', 'PATCH', { archived: true })).status, 404);
    assert.equal((await request(`${subject}/archive`, 'PATCH', { archived: true })).status, 200);
    const saved = (await request('/api/state')).body;
    assert.equal(saved.subjectMeta['קורס א'].archived, true);
    assert.equal(saved.activeSubject, 'קורס ב');
    assert.deepEqual(saved.exams, before.exams);
    assert.deepEqual(saved.semesterEvents, before.semesterEvents);
    await request(subject, 'PATCH', { name: 'Renamed' });
    assert.equal((await request('/api/state')).body.subjectMeta.Renamed.archived, true);
    await request('/api/subjects/Renamed/archive', 'PATCH', { archived: false });
    const restored = (await request('/api/state')).body;
    assert.deepEqual(restored.subjectMeta.Renamed, before.subjectMeta['קורס א']);
    assert.equal(restored.semesterEvents[0].id, before.semesterEvents[0].id);
});

test('semester CRUD persists explicit completion independently of exam metadata', async t => {
    const {request, base} = await fixture(t);
    assert.equal((await request(base, 'PATCH', dates)).status, 200);
    const added = await request(`${base}/events`, 'POST', {type:'lecture',title:'הרצאה 1',date:'2026-10-20'});
    assert.equal(added.status, 201);
    assert.equal(added.body.completed, false);
    const id = added.body.id;
    for (let i=0;i<2;i++) assert.equal((await request(`${base}/events/${id}`, 'PATCH', {completed:true})).body.completed, true);
    assert.equal((await request(`${base}/events/${id}`, 'PATCH', {title:'עודכנה',date:'2026-11-02',completed:false})).status, 200);
    const state = (await request('/api/state')).body;
    assert.equal(state.semesterEvents.length, 1);
    assert.equal(state.semesterEvents[0].title, 'עודכנה');
    assert.equal(state.semesterEvents[0].completed, false);
    assert.equal(state.semesterEvents[0].subject, 'קורס א');
    assert.deepEqual(state.subjectMeta['קורס א'], {...dates, archived:false, studyStartDate:'2026-12-01', finalExamDate:'2027-02-01', plannedExamCount:1});
    assert.equal((await request(`${base}/events/${id}`, 'DELETE')).status, 200);
    assert.equal((await request('/api/state')).body.semesterEvents.length, 0);
});

test('semester API validates dates, ranges, titles, event types and completion booleans', async t => {
    const {request, base} = await fixture(t);
    for (const invalid of [
        {...dates,semesterStartDate:'2026-02-30'}, {...dates,semesterEndDate:'2026-09-01'},
        {...dates,semesterEndDate:dates.semesterStartDate}, {semesterStartDate:dates.semesterStartDate},
    ]) assert.equal((await request(base,'PATCH',invalid)).status,400);
    assert.equal((await request(`${base}/events`, 'POST', {type:'lecture',title:'א',date:'2026-10-20'})).status, 400);
    await request(base,'PATCH',dates);
    const valid = {type:'assignment',title:'מטלה',date:'2026-10-20'};
    for (const invalid of [
        {type:'exam'}, {title:'  '}, {title:'a'.repeat(161)}, {date:'2026-02-30'},
        {date:'2026-09-30'}, {date:'2027-02-01'}, {completed:'false'}, {completed:1}, {completed:null},
    ]) assert.equal((await request(`${base}/events`,'POST',{...valid,...invalid})).status,400);
    const added = await request(`${base}/events`,'POST',valid);
    assert.equal((await request(base,'PATCH',{...dates,semesterStartDate:'2026-11-01'})).status,400);
    assert.equal((await request(base,'PATCH',{semesterStartDate:'',semesterEndDate:''})).status,400);
    assert.equal((await request(`${base}/events/${added.body.id}`,'PATCH',{completed:'yes'})).status,400);
    assert.equal((await request(`${base}/events/${added.body.id}`,'PATCH',{date:'2027-02-01'})).status,400);
    assert.equal((await request(`${base}/events/${added.body.id}`,'PATCH',{})).status,400);
});

test('semester event ownership survives rename and cascades on deletion and clear-all', async t => {
    const {request, base} = await fixture(t);
    await request(base,'PATCH',dates);
    const added = await request(`${base}/events`,'POST',{type:'assignment',title:'מטלה',date:'2026-10-01'});
    assert.equal(added.status,201);
    const other = `/api/subjects/${encodeURIComponent('קורס ב')}/semester/events/${added.body.id}`;
    assert.equal((await request(other,'PATCH',{completed:true})).status,404);
    assert.equal((await request(other,'DELETE')).status,404);
    assert.equal((await request(`${base}/events/nope`,'PATCH',{completed:true})).status,404);
    assert.equal((await request('/api/subjects/missing/semester','PATCH',dates)).status,404);
    await request(`/api/subjects/${encodeURIComponent('קורס א')}`,'PATCH',{name:'שם חדש'});
    assert.equal((await request('/api/state')).body.semesterEvents[0].subject,'שם חדש');
    await request(`/api/subjects/${encodeURIComponent('שם חדש')}`,'DELETE');
    assert.equal((await request('/api/state')).body.semesterEvents.length,0);
    const secondBase = `/api/subjects/${encodeURIComponent('קורס ב')}/semester`;
    await request(secondBase,'PATCH',dates);
    await request(`${secondBase}/events`,'POST',{type:'lecture',title:'הרצאה',date:'2027-01-31',completed:true});
    await request('/api/clear-all','POST',{});
    const state = (await request('/api/state')).body;
    assert.equal(state.semesterEvents.length,0); assert.equal(state.subjects.length,0);
});
