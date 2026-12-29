import './setup.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

test('legacy SQLite data survives semester migration and reopening', t => {
    const folder = mkdtempSync(join(tmpdir(),'semester-migration-'));
    t.after(() => {
        const withinTemp = relative(tmpdir(),folder);
        assert.ok(withinTemp.startsWith('semester-migration-') && !withinTemp.includes('..'));
        rmSync(folder,{recursive:true,force:true});
    });
    const filename = join(folder,'legacy.db');
    const legacy = new DatabaseSync(filename);
    legacy.exec(`CREATE TABLE subjects(id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE,
        study_start_date TEXT NOT NULL DEFAULT '', final_exam_date TEXT NOT NULL DEFAULT '', planned_exam_count INTEGER NOT NULL DEFAULT 0);
        CREATE TABLE exams(id INTEGER PRIMARY KEY,subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,name TEXT NOT NULL);
        CREATE TABLE questions(id INTEGER PRIMARY KEY,exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,position INTEGER NOT NULL,
        success TEXT NOT NULL DEFAULT '',last_date TEXT NOT NULL DEFAULT '',points TEXT NOT NULL DEFAULT '',is_sub INTEGER NOT NULL DEFAULT 0,
        timer_seconds INTEGER NOT NULL DEFAULT 0,fail_count INTEGER NOT NULL DEFAULT 0, UNIQUE(exam_id,position));
        INSERT INTO subjects VALUES(1,'legacy','2026-10-01','2027-01-31',1);
        INSERT INTO exams VALUES(1,1,'practice');
        INSERT INTO questions VALUES(1,1,0,'yes','2026-10-18','20',0,72,2);`);
    legacy.close();
    const script = `import {db} from ${JSON.stringify(new URL('../backend/db/database.js',import.meta.url).href)};
        const result={subject:db.prepare('SELECT * FROM subjects').get(),question:db.prepare('SELECT * FROM questions').get(),events:db.prepare('SELECT COUNT(*) AS count FROM semester_events').get().count};
        db.close(); console.log(JSON.stringify(result));`;
    const read = () => JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',script],{
        env:{...process.env,DATABASE_PATH:filename},encoding:'utf8',windowsHide:true,
    }).trim().split(/\r?\n/).at(-1));
    const first = read();
    assert.equal(first.subject.archived,0);
    assert.equal(first.subject.semester_start_date,''); assert.equal(first.subject.semester_end_date,'');
    assert.equal(first.subject.study_start_date,'2026-10-01'); assert.equal(first.subject.final_exam_date,'2027-01-31');
    assert.equal(first.question.success,'yes'); assert.equal(first.question.timer_seconds,72); assert.equal(first.question.fail_count,2);
    assert.equal(first.events,0);
    assert.deepEqual(read(),first);
});
