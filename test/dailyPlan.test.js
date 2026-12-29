import test from "node:test";
import assert from "node:assert/strict";
import { dailyPlan, studyWeek, shiftDate } from "../src/utils/dailyPlan.js";

const today = "2026-12-29";
const meta = { studyStartDate: "2026-12-26", finalExamDate: "2027-01-13" };

test("the local study week runs Sunday to Saturday across year and DST boundaries", () => {
    assert.deepEqual(studyWeek(today), [
        "2026-12-27", "2026-12-28", today, "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02",
    ]);
    assert.equal(shiftDate("2026-03-26", 1), "2026-03-27");
    assert.equal(shiftDate("2028-03-01", -1), "2028-02-29");
});

test("daily plan joins active subjects, retaining semester-only and undated courses", () => {
    const state = {
        subjects: ["A", "B", "C", "Old"],
        subjectMeta: { A: meta, Old: { ...meta, archived: true } },
        semesterEvents: [
            { subject: "B", id: 1, type: "lecture", date: today, completed: true },
            { subject: "B", id: 2, type: "assignment", date: "2026-12-30" },
            { subject: "Old", id: 3, type: "assignment", date: today },
        ],
        exams: [
            { id: 1, subject: "a", questions: [{}, { success: "yes" }] },
            { id: 2, subject: "C", questions: [{}] },
            { id: 3, subject: "Old", questions: [{}] },
        ],
    };
    const { byDay, courses } = dailyPlan(state, today);
    assert.deepEqual(courses.map(course => course.subject), ["A", "B", "C"]);
    assert.deepEqual(byDay.get(today).map(item => item.type), ["practice", "lecture"]);
    assert.deepEqual(byDay.get(today)[0].numbers, [1]);
    assert.equal(courses[1].next.id, 2);
    assert.equal(courses[2].undated, 1);
    assert.deepEqual(byDay.get(meta.finalExamDate), [{ type: "final", subject: "A", date: meta.finalExamDate }]);
    assert.equal(dailyPlan({ ...state, subjects: ["Old"] }, today).byDay.size, 0);
});

test("reviews group by eligible date, exclude mastered questions and deduplicate subquestions", () => {
    const state = {
        subjects: ["A"], subjectMeta: { A: meta },
        exams: [{ id: 42, subject: "A", questions: [
            { success: "yes" },
            {}, { sub: true, success: "no", date: "2026-12-26" }, { sub: true, success: "half", date: "2026-12-27" },
            { success: "no", date: "2026-12-26" },
            { success: "no", date: "2026-12-28" },
        ] }],
    };
    const { byDay } = dailyPlan(state, today);
    assert.deepEqual(byDay.get(today).map(item => item.numbers), [[2, 3]]);
    assert.deepEqual(byDay.get("2026-12-31")[0].numbers, [4]);
    state.exams[0].questions[2].success = "yes";
    assert.deepEqual(dailyPlan(state, today).byDay.get("2026-12-30")[0].numbers, [2]);
});

test("carryover retains original dates and excludes completed events and past finals", () => {
    const state = {
        subjects: ["A"], subjectMeta: { A: { ...meta, finalExamDate: "2026-12-28" } },
        exams: [{ id: 42, subject: "A", questions: [{}] }],
        semesterEvents: [
            { subject: "A", id: 1, type: "lecture", date: "2026-12-28", completed: true },
            { subject: "A", id: 2, type: "assignment", date: "2026-12-28" },
        ],
    };
    const { earlier, byDay } = dailyPlan(state, today);
    assert.deepEqual(earlier.map(item => item.type), ["assignment", "practice"]);
    assert.equal(byDay.get("2026-12-27")[0].examId, 42);
    assert.equal(byDay.has(today), false);
    assert.equal(dailyPlan(state, "2026-12-27").earlier.length, 0);
});
