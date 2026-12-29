import { useState, useMemo } from "react";
import { useExams } from "../context/ExamsContext.jsx";
import { calculateExamScore, questionHasRecordedData } from "../utils/examUtils.js";
import Dialog from "./Dialog.jsx";
import SaveFeedback from "./SaveFeedback.jsx";

/**
 * Modal to copy an exam's questions layout (main questions, sub-questions, and points)
 * to one or more other exams in the same subject.
 */
export default function CopyLayoutModal({ exam, examNumber, siblings = [], onClose }) {
    const { copyExamLayout } = useExams();
    const [error, setError] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Candidates are all other exams in this subject
    const candidates = useMemo(() => {
        return siblings
            .map((s, idx) => ({ exam: s, number: idx + 1, hasData: s.questions?.some(questionHasRecordedData) }))
            .filter(({ exam: s }) => s.id !== exam.id);
    }, [siblings, exam.id]);

    // Overwriting existing work requires an explicit selection.
    const [selectedIds, setSelectedIds] = useState(() => new Set(candidates.filter(c => !c.hasData).map(c => c.exam.id)));

    // Calculate layout statistics
    const stats = useMemo(() => {
        const questions = exam.questions || [];
        const mainCount = questions.filter((q) => !q.sub).length;
        const subCount = questions.filter((q) => q.sub).length;

        return { mainCount, subCount, totalPoints: calculateExamScore(exam).totalExamPoints };
    }, [exam]);


    const toggleCandidate = (id) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const selectAll = () => {
        setSelectedIds(new Set(candidates.map((c) => c.exam.id)));
    };

    const clearAll = () => {
        setSelectedIds(new Set());
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selectedIds.size === 0 || isSubmitting) return;
        setIsSubmitting(true);
        try {
            await copyExamLayout(exam.id, Array.from(selectedIds));
            onClose();
        } catch {
            setError(true);
            setIsSubmitting(false);
        }
    };

    const overwrite = candidates.some(c => selectedIds.has(c.exam.id) && c.hasData);
    const allSelected = selectedIds.size === candidates.length;
    return <Dialog title="העתקת מבנה השאלות" onClose={onClose} busy={isSubmitting}>
        <form onSubmit={handleSubmit}>
            <p><strong><bdi>{exam.name?.trim() || `בחינה ${examNumber}`}</bdi></strong>
                <br />{stats.mainCount} שאלות · {stats.subCount} סעיפים · {stats.totalPoints} נקודות</p>
            {candidates.length ? <>
                <div className="copy-heading">
                    <strong>בחינות יעד</strong>
                    <button type="button" className="agenda-action" disabled={isSubmitting} onClick={allSelected ? clearAll : selectAll}>
                        {allSelected ? "ביטול הבחירה" : "בחירת הכול"}
                    </button>
                </div>
                <div className="copy-targets" role="group" aria-label="בחינות יעד">
                    {candidates.map(({ exam: c, number, hasData }) => (
                        <label key={c.id}>
                            <input type="checkbox" checked={selectedIds.has(c.id)} disabled={isSubmitting}
                                onChange={() => toggleCandidate(c.id)} />
                            <bdi>{c.name || `בחינה ${number}`}</bdi>
                            {hasData && <small>יש נתונים</small>}
                        </label>
                    ))}
                </div>
                {overwrite && <p className="overwrite" role="alert">ההעתקה תחליף את השאלות והניקוד בבחינות שנבחרו ותמחק את התשובות, התאריכים וזמני התרגול.</p>}
                {error && <p role="alert">ההעתקה נכשלה. אפשר לנסות שוב.</p>}
                {isSubmitting && <SaveFeedback />}
                <div className="dialog-actions">
                    <button className={`btn ${overwrite ? "destructive" : "primary"}`} disabled={!selectedIds.size || isSubmitting}>
                        {isSubmitting ? "מעתיק…" : overwrite ? "העתקה והחלפה" : `העתקה (${selectedIds.size})`}
                    </button>
                    <button type="button" className="btn ghost" onClick={onClose} disabled={isSubmitting}>ביטול</button>
                </div>
            </> : <p>כדי להעתיק את המבנה, יש להוסיף תחילה בחינה נוספת במקצוע.</p>}
        </form>
    </Dialog>;
}
