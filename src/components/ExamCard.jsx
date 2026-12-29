import { useState, useMemo, useEffect } from "react";
import Icon from "./Icon.jsx";
import { useConfirm } from "./Dialog.jsx";
import { useExams } from "../context/ExamsContext.jsx";
import QuestionTable from "./QuestionTable.jsx";
import ExamSummaryRow from "./ExamSummaryRow.jsx";
import CopyLayoutModal from "./CopyLayoutModal.jsx";
import { calculateExamScore, calculateExamTargetDates, daysSince, dueLabel, formatDisplayDate, subjectKey } from "../utils/examUtils.js";

/** A list-view card: editable name header + recommended due date + question table. */
export default function ExamCard({ exam, isEntering, isHighlighted, onCollapse }) {
    const { state, renameExam, removeExam } = useExams();
    const [isExiting, setIsExiting] = useState(false);
    const [isCopyModalOpen, setIsCopyModalOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    useEffect(() => {
        if (isHighlighted) setCollapsed(false);
    }, [isHighlighted]);

    const confirmAction = useConfirm();
    const handleDelete = async () => {
        if (isExiting) return;
        if (!await confirmAction("למחוק את הבחינה?", <>כל השאלות ונתוני התרגול של <bdi>{exam.name || `בחינה ${examNumber}`}</bdi> יימחקו לצמיתות.</>)) return;
        setIsExiting(true);
        setTimeout(() => {
            removeExam(exam.id);
        }, 220);
    };

    const handleCopyLayout = () => setIsCopyModalOpen(true);

    // Recommended due date for this exam's position under its subject (derived, not stored).
    const metaKey = Object.keys(state.subjectMeta || {}).find(
        (k) => subjectKey(k) === subjectKey(exam.subject),
    );
    const meta = metaKey ? state.subjectMeta[metaKey] : {};
    // Exam order under the subject = creation order (exams are stored/returned by id).
    const siblings = state.exams.filter((e) => subjectKey(e.subject) === subjectKey(exam.subject));
    // Use the actual number of exams under this subject so every exam gets a recommended date.
    const examCount = siblings.length || Number(meta.plannedExamCount) || 1;
    const targetDates = calculateExamTargetDates(
        meta.studyStartDate,
        meta.finalExamDate,
        examCount,
    );
    const index = siblings.findIndex((e) => e.id === exam.id);
    const examNumber = index >= 0 ? index + 1 : null;
    const dueDate = index >= 0 ? targetDates[index] : null;
    // Relative label for the due date: "עוד יומיים", "היום", "איחור של X ימים"…
    const relLabel = dueDate ? dueLabel(dueDate) : null;
    const days = dueDate ? daysSince(dueDate) : null;
    const dueTone = days === null ? "" : days > 0 ? "overdue" : days === 0 ? "today" : "upcoming";

    // Overall exam score and summary metrics (derived from current questions state).
    const summary = useMemo(() => calculateExamScore(exam), [exam]);

    const cardClass = [
        "exam-card",
        isHighlighted ? "is-highlighted" : "",
        isEntering ? "exam-card-enter" : "",
        isExiting ? "exam-card-exit" : "",
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <article id={`exam-${exam.id}`} className={cardClass} tabIndex={-1} aria-label={`בחינה ${examNumber || ""}`}>
            {/* Header: Top bar (index badge + name input + delete button) & full-width due date strip */}
            <div className="card-head">
                <div className="card-head-top">
                    <div className="card-head-start">
                        {examNumber && (
                            <span
                                className="exam-index-badge"
                                title={`בחינה מספר ${examNumber} מתוך ${siblings.length}`}
                                aria-label={`בחינה ${examNumber}`}
                            >
                                {examNumber}
                            </span>
                        )}
                    </div>

                    <div className="exam-name-col">
                        <input
                            type="text"
                            className="cell exam-name"
                            title={exam.name}
                            placeholder={`שם בחינה ${examNumber || ""}`}
                            value={exam.name}
                            aria-label={`שם בחינה ${examNumber || ""}`}
                            onChange={(e) => renameExam(exam.id, e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.currentTarget.blur();
                                }
                            }}
                        />
                    </div>

                    <div className="card-head-end">
                        <button type="button" className="question-disclosure"
                            aria-label={`${collapsed ? "הצגת" : "הסתרת"} השאלות של ${exam.name || `בחינה ${examNumber}`}`}
                            aria-controls={`questions-${exam.id}`} aria-expanded={!collapsed}
                            title={collapsed ? "הצגת שאלות" : "הסתרת שאלות"}
                            onClick={() => {
                                if (!collapsed && isHighlighted) onCollapse();
                                setCollapsed(!collapsed);
                            }}>
                            <Icon name="chevron" size={16} />
                        </button>
                        <button
                            type="button"
                            className="copy-layout-btn"
                            title="העתקת מבנה שאלות"
                            aria-label={`העתקת מבנה שאלות מבחינה ${exam.name || (examNumber ? `מספר ${examNumber}` : "")}`}
                            onClick={handleCopyLayout}
                        >
                            <Icon name="copy" size={15} />
                        </button>
                        <button
                            type="button"
                            className="delete-btn"
                            title="מחיקת בחינה"
                            aria-label={`מחיקת בחינה ${exam.name || (examNumber ? `מספר ${examNumber}` : "")}`}
                            onClick={handleDelete}
                        >
                            <Icon name="trash" size={15} />
                        </button>
                    </div>
                </div>

                {dueDate && (
                    <div
                        className={`recommended-due ${dueTone}`}
                        role="status"
                        aria-label={`יעד מומלץ: ${formatDisplayDate(dueDate)}${relLabel ? ` (${relLabel})` : ""}`}
                    >
                        <Icon className="due-icon" name={dueTone === "overdue" ? "warning" : dueTone === "today" ? "clock" : "calendar"} size={13} />
                        <span className="due-main">יעד מומלץ: <strong dir="ltr">{formatDisplayDate(dueDate)}</strong></span>
                        {relLabel && <span className="due-rel">{relLabel}</span>}
                    </div>
                )}
            </div>

            {/* Summary Row under the header */}
            <ExamSummaryRow exam={exam} summary={summary} />

            <div id={`questions-${exam.id}`} hidden={collapsed}>
                <QuestionTable
                    exam={exam}
                    questionStatusMap={summary.questionStatusMap}
                    defaultQuestionPoints={summary.defaultQuestionPoints}
                    isChoiceActive={summary.isChoiceActive}
                />
            </div>

            {isCopyModalOpen && (
                <CopyLayoutModal
                    exam={exam}
                    examNumber={examNumber}
                    siblings={siblings}
                    onClose={() => setIsCopyModalOpen(false)}
                />
            )}
        </article>
    );
}
