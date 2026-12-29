import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import * as api from "../services/api.js";
import { createSaveQueue } from "../services/saveQueue.js";
import { subjectKey, todayStr, daysSince } from "../utils/examUtils.js";
import { mergeSemesterEventResponse } from '../utils/semesterState.js';

const ExamsContext = createContext(null);

// State shape:
//   exams: [{ id, name, subject (display string), questions: [{ success, date, points, failCount }] }]
//   subjects: [name strings]          activeSubject: string | null  (pure UI state)
//   subjectMeta: { [subjectName]: { studyStartDate, finalExamDate, plannedExamCount } }
//     (subject-level data; due dates are derived from these, never stored)
function emptyState() {
    return { exams: [], subjects: [], activeSubject: null, subjectMeta: {}, semesterEvents: [] };
}

export function ExamsProvider({ children }) {
    const [state, setState] = useState(emptyState());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [loadError, setLoadError] = useState(false);
    const [loadAttempt, setLoadAttempt] = useState(0);
    const [saveQueue] = useState(createSaveQueue);
    const semesterVersions = useRef(new Map());
    const saveStatus = useSyncExternalStore(saveQueue.subscribe, saveQueue.getSnapshot);

    // Hydrate from the backend on mount.
    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setLoadError(false);
        setError(null);
        (async () => {
            try {
                const data = await api.fetchState();
                const linked = data.exams.find(exam => window.location.hash === `#exam-${exam.id}`);
                if (!cancelled) setState({ ...data, activeSubject: linked?.subject ?? null });
            } catch (e) {
                console.error("Failed to load state", e);
                if (!cancelled) setLoadError(true);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [loadAttempt]);

    useEffect(() => {
        if (saveStatus.status !== "saved") return;
        let cancelled = false;
        api.fetchState().then((data) => {
            if (cancelled || saveQueue.getSnapshot() !== saveStatus) return;
            setState((current) => ({
                ...data,
                activeSubject: data.subjects.find((name) => subjectKey(name) === subjectKey(current.activeSubject))
                    || null,
            }));
        }).catch(() => { /* The write succeeded; keep the current view if reconciliation is unavailable. */ });
        return () => { cancelled = true; };
    }, [saveStatus, saveQueue]);

    // Optimistic edits remain visible; failed writes pause the queue until retry.

    async function updateSemesterDates(name, dates) {
        const saved = await saveQueue.run(() => api.updateSemesterDates(name, dates), {retryable:false});
        setState(s => ({...s, subjectMeta:{...s.subjectMeta, [name]:{...s.subjectMeta[name], ...saved}}}));
        return saved;
    }

    async function addSemesterEvent(name, event) {
        const saved = await saveQueue.run(() => api.addSemesterEvent(name, event), {retryable:false});
        setState(s => ({...s, semesterEvents:[...(s.semesterEvents || []), saved]}));
        return saved;
    }

    async function updateSemesterEvent(name, id, patch) {
        const optimistic = Object.keys(patch).length === 1 && typeof patch.completed === 'boolean';
        const previous = state.semesterEvents?.find(e => e.id === id);
        const version = (semesterVersions.current.get(id) || 0) + 1;
        semesterVersions.current.set(id, version);
        if (optimistic) setState(s => ({...s, semesterEvents:(s.semesterEvents || []).map(e => e.id === id ? {...e,...patch} : e)}));
        try {
            const saved = await saveQueue.run(() => api.updateSemesterEvent(name, id, patch), {retryable:optimistic});
            if (!optimistic) setState(s => ({...s, semesterEvents:mergeSemesterEventResponse(s.semesterEvents || [],id,patch,saved)}));
            return saved;
        } catch (e) {
            if (optimistic && semesterVersions.current.get(id) === version && previous) {
                setState(s => ({...s, semesterEvents:(s.semesterEvents || []).map(event => event.id === id ? {...event,completed:previous.completed} : event)}));
            }
            throw e;
        }
    }

    async function deleteSemesterEvent(name, id) {
        await saveQueue.run(() => api.deleteSemesterEvent(name, id), {retryable:false});
        setState(s => ({...s, semesterEvents:(s.semesterEvents || []).filter(e => e.id !== id)}));
    }

    async function addExam(name) {
        const subject = state.activeSubject;
        if (!subject) return; // no subjects → the add row can't be open anyway
        try {
            const exam = await saveQueue.run(() => api.addExam(subject, name), { retryable: false });
            setState((s) => {
                const metaKey = Object.keys(s.subjectMeta || {}).find(
                    (k) => subjectKey(k) === subjectKey(subject),
                ) || subject;
                const currentMeta = s.subjectMeta[metaKey] || {};
                const currentCount = s.exams.filter((e) => subjectKey(e.subject) === subjectKey(subject)).length;
                return {
                    ...s,
                    exams: [...s.exams, exam],
                    subjectMeta: {
                        ...s.subjectMeta,
                        [metaKey]: {
                            ...currentMeta,
                            plannedExamCount: currentCount + 1,
                        },
                    },
                };
            });
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    async function removeExam(id) {
        try {
            await saveQueue.run(() => api.removeExam(id));
            setState((s) => {
                const exam = s.exams.find((e) => e.id === id);
                let nextMeta = s.subjectMeta;
                if (exam) {
                    const metaKey = Object.keys(s.subjectMeta || {}).find(
                        (k) => subjectKey(k) === subjectKey(exam.subject),
                    );
                    if (metaKey) {
                        const currentMeta = s.subjectMeta[metaKey] || {};
                        const currentCount = s.exams.filter((e) => subjectKey(e.subject) === subjectKey(exam.subject)).length;
                        nextMeta = {
                            ...s.subjectMeta,
                            [metaKey]: {
                                ...currentMeta,
                                plannedExamCount: Math.max(0, currentCount - 1),
                            },
                        };
                    }
                }
                return {
                    ...s,
                    exams: s.exams.filter((e) => e.id !== id),
                    subjectMeta: nextMeta,
                };
            });
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    async function copyExamLayout(sourceExamId, targetExamIds) {
        try {
            const updated = await saveQueue.run(() => api.copyExamLayout(sourceExamId, targetExamIds));
            const updatedMap = new Map((updated || []).map((e) => [e.id, e]));
            setState((s) => ({
                ...s,
                exams: s.exams.map((e) =>
                    updatedMap.has(e.id)
                        ? { ...updatedMap.get(e.id), subject: e.subject }
                        : e
                ),
            }));
            return updated;
        } catch (e) {
            console.error("Failed to copy exam layout:", e);
            setError(e.message);
            throw e;
        }
    }

    // Bring the subject's exam total to `target` (server creates/deletes as needed).
    // Resolves true on success, false on failure.
    async function adjustExamCount(subjectName, target) {
        try {
            const updated = await saveQueue.run(() => api.adjustExamCount(subjectName, target));
            setState((s) => {
                const metaKey = Object.keys(s.subjectMeta || {}).find(
                    (k) => subjectKey(k) === subjectKey(subjectName),
                ) || subjectName;
                const currentMeta = s.subjectMeta[metaKey] || {};
                return {
                    ...s,
                    exams: [
                        // Keep every exam of other subjects in place…
                        ...s.exams.filter((e) => subjectKey(e.subject) !== subjectKey(subjectName)),
                        // …and swap in the server's fresh list for this subject.
                        ...updated,
                    ],
                    subjectMeta: {
                        ...s.subjectMeta,
                        [metaKey]: {
                            ...currentMeta,
                            plannedExamCount: target,
                        },
                    },
                };
            });
            return true;
        } catch (e) {
            console.error(e);
            setError(e.message);
            return false;
        }
    }

    // Wipe every exam AND subject — back to the "create your first subject" screen.
    async function clearAll() {
        try {
            await saveQueue.run(() => api.clearAll());
            setState(emptyState());
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    async function renameExam(id, name) {
        // Optimistic so the inline input stays responsive while typing.
        setState((s) => ({ ...s, exams: s.exams.map((e) => (e.id === id ? { ...e, name } : e)) }));
        try {
            await saveQueue.run(() => api.renameExam(id, name));
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    async function updateQuestion(examId, qi, field, value) {
        const questionId = state.exams.find((exam) => exam.id === examId)?.questions[qi]?.id;
        if (questionId == null) return;
        setState((s) => ({
            ...s,
            exams: s.exams.map((exam) => {
                if (exam.id !== examId || !exam.questions[qi]) return exam;
                const questions = exam.questions.slice();
                const q = { ...questions[qi] };
                // First touch on an empty row stamps today's date automatically.
                if ((field === "success" || field === "points") && !q.date) {
                    q.date = todayStr();
                }
                q[field] = value;
                questions[qi] = q;
                return { ...exam, questions };
            }),
        }));
        try {
            await saveQueue.run(() => api.updateQuestionById(examId, questionId, field, value));
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    // Record an unsuccessful retry (stamps date to today and increments failCount).
    async function retryQuestion(examId, qi) {
        const questionId = state.exams.find((exam) => exam.id === examId)?.questions[qi]?.id;
        if (questionId == null) return;
        const today = todayStr();
        setState((s) => ({
            ...s,
            exams: s.exams.map((exam) => {
                if (exam.id !== examId || !exam.questions[qi]) return exam;
                const questions = exam.questions.slice();
                const targetQ = questions[qi];

                // If target is a parent question with sub-questions
                const subQuestions = [];
                if (!targetQ.sub) {
                    for (let i = qi + 1; i < questions.length; i++) {
                        if (questions[i].sub) {
                            subQuestions.push({ q: questions[i], idx: i });
                        } else {
                            break;
                        }
                    }
                }

                if (subQuestions.length > 0) {
                    let updatedAny = false;
                    for (const { q: sq, idx } of subQuestions) {
                        const days = daysSince(sq.date);
                        if (days !== null && days >= 3 && sq.success !== "yes") {
                            questions[idx] = {
                                ...sq,
                                date: today,
                                failCount: (sq.failCount || 0) + 1,
                            };
                            updatedAny = true;
                        }
                    }
                    if (!updatedAny) {
                        for (const { q: sq, idx } of subQuestions) {
                            if (sq.success !== "yes") {
                                questions[idx] = {
                                    ...sq,
                                    date: today,
                                    failCount: (sq.failCount || 0) + 1,
                                };
                            }
                        }
                    }
                    questions[qi] = {
                        ...targetQ,
                        date: today,
                        failCount: (targetQ.failCount || 0) + 1,
                    };
                } else {
                    questions[qi] = {
                        ...targetQ,
                        date: today,
                        failCount: (targetQ.failCount || 0) + 1,
                    };
                }

                return { ...exam, questions };
            }),
        }));

        try {
            const updated = await saveQueue.run(() => api.retryQuestionById(examId, questionId), { retryable: false });
            if (updated) {
                setState((s) => ({
                    ...s,
                    exams: s.exams.map((e) => (e.id === examId ? { ...updated, subject: e.subject } : e)),
                }));
            }
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    // Add an empty sub-question to an exam (after index `afterIndex`, or at the end when null).
    async function addQuestion(examId, afterIndex) {
        const afterQuestionId = afterIndex == null ? null : state.exams.find((exam) => exam.id === examId)?.questions[afterIndex]?.id;
        if (afterIndex != null && afterQuestionId == null) return;
        try {
            const updated = await saveQueue.run(() => api.addQuestionById(examId, afterQuestionId), { retryable: false });
            setState((s) => ({
                ...s,
                exams: s.exams.map((e) => (e.id === examId ? { ...updated, subject: e.subject } : e)),
            }));
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    // Add a new main question to an exam (at the end).
    async function addMainQuestion(examId) {
        try {
            const updated = await saveQueue.run(() => api.addMainQuestion(examId), { retryable: false });
            setState((s) => ({
                ...s,
                exams: s.exams.map((e) => (e.id === examId ? { ...updated, subject: e.subject } : e)),
            }));
            return updated;
        } catch (e) {
            console.error(e);
            setError(e.message);
            throw e;
        }
    }

    // Remove the last main question (and its sub-questions) from an exam.
    async function removeLastMainQuestion(examId) {
        try {
            const updated = await saveQueue.run(() => api.removeLastMainQuestion(examId), { retryable: false });
            setState((s) => ({
                ...s,
                exams: s.exams.map((e) => (e.id === examId ? { ...updated, subject: e.subject } : e)),
            }));
            return updated;
        } catch (e) {
            console.error(e);
            setError(e.message);
            throw e;
        }
    }

    // Delete a question (e.g. sub-question) by question ID.
    async function deleteQuestion(examId, questionId) {
        try {
            const updated = await saveQueue.run(() => api.deleteQuestionById(examId, questionId));
            setState((s) => ({
                ...s,
                exams: s.exams.map((e) => (e.id === examId ? { ...updated, subject: e.subject } : e)),
            }));
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    // Duplicate names are handled consistently: an existing subject is never duplicated —
    // we just switch to it. Creates `examCount` exams under the new subject.
    async function addSubject(name, { examCount = 0, studyStartDate = "", finalExamDate = "" } = {}) {
        const trimmed = String(name || "").trim();
        if (!trimmed) return;
        try {
            // The current API returns { subject, exams }; tolerate the legacy
            // bare-subject shape too so a stale backend can't crash the UI.
            const res = await saveQueue.run(() => api.createSubject(trimmed, { examCount, studyStartDate, finalExamDate }));
            const subject = (res && res.subject) || res;
            const createdExams = Array.isArray(res?.exams)
                ? res.exams.map((e) => ({ ...e, subject: e.subject || subject.name }))
                : [];
            setState((s) => {
                const existing = s.subjects.find((x) => x.toLowerCase() === subject.name.toLowerCase());
                if (existing) return { ...s, activeSubject: existing };
                return {
                    ...s,
                    subjects: [...s.subjects, subject.name],
                    exams: [...s.exams, ...createdExams],
                    activeSubject: subject.name,
                    subjectMeta: {
                        ...s.subjectMeta,
                        [subject.name]: {
                            archived: Boolean(subject.archived),
                            studyStartDate: subject.study_start_date || "",
                            finalExamDate: subject.final_exam_date || "",
                            plannedExamCount: Number(subject.planned_exam_count) || 0,
                            semesterStartDate: subject.semester_start_date || '',
                            semesterEndDate: subject.semester_end_date || '',
                        },
                    },
                };
            });
            return true;
        } catch (e) {
            console.error(e);
            setError(e.message);
            return false;
        }
    }

    // Update the study start / final exam dates of a subject (subject-level data).
    async function updateSubjectDates(name, { studyStartDate = "", finalExamDate = "" } = {}) {
        setState((s) => ({
            ...s,
            // Preserve plannedExamCount — only the dates change.
            subjectMeta: {
                ...s.subjectMeta,
                [name]: { ...(s.subjectMeta[name] || {}), studyStartDate, finalExamDate },
            },
        }));
        try {
            await saveQueue.run(() => api.updateSubjectDates(name, { studyStartDate, finalExamDate }));
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    // Rename a subject; every reference to the old name is updated in place.
    async function renameSubject(oldName, newName) {
        const trimmed = String(newName || "").trim();
        if (!trimmed || subjectKey(trimmed) === subjectKey(oldName)) return;
        setState((s) => {
            const meta = {};
            for (const [k, v] of Object.entries(s.subjectMeta)) {
                meta[subjectKey(k) === subjectKey(oldName) ? trimmed : k] = v;
            }
            return {
                ...s,
                subjects: s.subjects.map((x) => (subjectKey(x) === subjectKey(oldName) ? trimmed : x)),
                exams: s.exams.map((e) => (subjectKey(e.subject) === subjectKey(oldName) ? { ...e, subject: trimmed } : e)),
                semesterEvents: (s.semesterEvents || []).map(e => subjectKey(e.subject) === subjectKey(oldName) ? {...e,subject:trimmed} : e),
                activeSubject:
                    s.activeSubject && subjectKey(s.activeSubject) === subjectKey(oldName)
                        ? trimmed
                        : s.activeSubject,
                subjectMeta: meta,
            };
        });
        try {
            await saveQueue.run(() => api.renameSubject(oldName, trimmed), { retryable: false });
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    // Delete a subject and every exam under it.
    async function deleteSubject(name) {
        setState((s) => {
            const meta = { ...s.subjectMeta };
            for (const k of Object.keys(meta)) {
                if (subjectKey(k) === subjectKey(name)) delete meta[k];
            }
            return {
                ...s,
                subjects: s.subjects.filter((x) => subjectKey(x) !== subjectKey(name)),
                exams: s.exams.filter((e) => subjectKey(e.subject) !== subjectKey(name)),
                semesterEvents: (s.semesterEvents || []).filter(e => subjectKey(e.subject) !== subjectKey(name)),
                activeSubject:
                    s.activeSubject && subjectKey(s.activeSubject) === subjectKey(name)
                        ? null
                        : s.activeSubject,
                subjectMeta: meta,
            };
        });
        try {
            await saveQueue.run(() => api.deleteSubject(name));
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    async function setSubjectArchived(name, archived) {
        try {
            await saveQueue.run(() => api.setSubjectArchived(name, archived));
            setState(s => {
                if (!s.subjects.includes(name)) return s;
                return {
                    ...s,
                    activeSubject: archived && s.activeSubject === name ? null : s.activeSubject,
                    subjectMeta: { ...s.subjectMeta, [name]: { ...s.subjectMeta[name], archived } },
                };
            });
        } catch (e) {
            setError(e.message);
        }
    }

    // Pure UI state — null opens the daily plan.
    function setActiveSubject(subject) {
        setState((s) => ({ ...s, activeSubject: subject }));
    }

    const value = useMemo(
        () => ({
            state,
            loading,
            error,
            loadError,
            saveStatus,
            retrySave: saveQueue.retry,
            reloadState: () => setLoadAttempt((attempt) => attempt + 1),
            addExam,
            removeExam,
            copyExamLayout,
            adjustExamCount,
            clearAll,
            renameExam,
            updateQuestion,
            retryQuestion,
            addQuestion,
            addMainQuestion,
            removeLastMainQuestion,
            deleteQuestion,
            addSubject,
            updateSubjectDates,
            renameSubject,
            deleteSubject,
            setActiveSubject,
            setSubjectArchived,
            updateSemesterDates,
            addSemesterEvent,
            updateSemesterEvent,
            deleteSemesterEvent,
        }),
        [state, loading, error, loadError, saveStatus],
    );

    return <ExamsContext.Provider value={value}>{children}</ExamsContext.Provider>;
}

export function useExams() {
    const ctx = useContext(ExamsContext);
    if (!ctx) throw new Error("useExams must be used inside <ExamsProvider>");
    return ctx;
}
