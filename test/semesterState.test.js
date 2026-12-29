import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeSemesterEventResponse } from '../src/utils/semesterState.js';

test('a late title-edit response preserves a newer queued completion and subject rename', () => {
    const current = [{id:1,title:'ישן',date:'2026-10-10',completed:true,subject:'שם חדש'}];
    const saved = {id:1,title:'חדש',date:'2026-10-12',completed:false,subject:'שם קודם'};
    const next = mergeSemesterEventResponse(current,1,{title:'חדש',date:'2026-10-12'},saved);
    assert.deepEqual(next[0],{id:1,title:'חדש',date:'2026-10-12',completed:true,subject:'שם חדש'});
    assert.equal(current[0].title,'ישן');
});

test('event edit responses use normalized server values without resurrecting deleted events', () => {
    assert.deepEqual(mergeSemesterEventResponse([],1,{title:'  חדש  '},{title:'חדש'}),[]);
    assert.equal(mergeSemesterEventResponse([{id:1,title:'ישן'}],1,{title:'  חדש  '},{title:'חדש'} )[0].title,'חדש');
});
