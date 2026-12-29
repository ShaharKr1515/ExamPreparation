import { useState } from "react";
import Dialog from "./Dialog.jsx";
import { useExams } from "../context/ExamsContext.jsx";
import SaveFeedback from "./SaveFeedback.jsx";

/** Modal for creating a subject: name, number of exams to create, and the study dates. */
export default function NewSubjectModal({ onClose, onCreated }) {
    const { addSubject } = useExams();
    const [name, setName] = useState("");
    const [examCount, setExamCount] = useState(1);
    const [studyStartDate, setStudyStartDate] = useState("");
    const [finalExamDate, setFinalExamDate] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [creationError, setCreationError] = useState(false);

    async function submit(e) {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed || isSubmitting) return;
        setIsSubmitting(true);
        setCreationError(false);
        const created = await addSubject(trimmed, { examCount: Number(examCount), studyStartDate, finalExamDate });
        setIsSubmitting(false);
        if (created) onCreated(Number(examCount));
        else setCreationError(true);
    }

    return <Dialog title="מקצוע חדש" onClose={onClose} busy={isSubmitting}>
            <form onSubmit={submit} aria-label="יצירת מקצוע חדש">

                <label className="field">
                    <span>שם המקצוע</span>
                    <input
                        data-initial-focus
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="למשל, אלגברה לינארית"
                        aria-label="שם המקצוע"
                        required
                        disabled={isSubmitting}
                    />
                </label>

                <label className="field">
                    <span>מספר בחינות לתרגול</span>
                    <input
                        type="number"
                        min={0}
                        max={50}
                        value={examCount}
                        onChange={e => setExamCount(e.target.value)}
                        aria-label="מספר בחינות ליצירה"
                        disabled={isSubmitting}
                    />
                </label>

                <small>ללמידה בסמסטר בלבד אפשר להזין 0.</small>
                <fieldset>
                    <legend>תאריכי התרגול · רשות</legend>
                    <div className="field-row">
                    <label className="field">
                        <span>תאריך התחלת לימודים</span>
                        <input
                            type="date"
                            value={studyStartDate}
                            onChange={(e) => setStudyStartDate(e.target.value)}
                            aria-label="תאריך התחלת לימודים"
                            disabled={isSubmitting}
                        />
                    </label>

                    <label className="field">
                        <span>תאריך בחינה סופית</span>
                        <input
                            type="date"
                            value={finalExamDate}
                            onChange={(e) => setFinalExamDate(e.target.value)}
                            aria-label="תאריך בחינה סופית"
                            min={studyStartDate || undefined}
                            disabled={isSubmitting}
                        />
                    </label>
                    </div>
                </fieldset>
                {isSubmitting && <SaveFeedback />}
                {creationError && <p role="alert">לא ניתן ליצור את המקצוע. בדוק את השם והתאריכים ונסה שוב.</p>}
                <div className="dialog-actions">
                    <button type="submit" className="btn primary" disabled={isSubmitting || !name.trim()}>{isSubmitting ? "יוצר מקצוע…" : "יצירת מקצוע"}</button>
                    <button type="button" className="btn ghost" onClick={onClose} disabled={isSubmitting}>ביטול</button>
                </div>
            </form>
        </Dialog>;
}
