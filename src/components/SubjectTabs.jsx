import { useState } from "react";
import Dialog, { useConfirm } from "./Dialog.jsx";
import { useExams } from "../context/ExamsContext.jsx";
import { subjectKey } from "../utils/examUtils.js";
import Icon from "./Icon.jsx";

export default function SubjectTabs({ expanded, onSelect, newOpen, onNew }) {
    const { state, setSubjectArchived, saveStatus, deleteSubject, clearAll } = useExams();
    const active = state.subjects.filter(s => !state.subjectMeta[s]?.archived);
    const archived = state.subjects.filter(s => state.subjectMeta[s]?.archived);
    const [archiveOpen, setArchiveOpen] = useState(false);
    const [menuFor, setMenuFor] = useState(null);
    const confirmAction = useConfirm();

    function subjectRow(s) {
        const isActive = subjectKey(s) === subjectKey(state.activeSubject);
        const count = state.exams.filter(e => subjectKey(e.subject) === subjectKey(s)).length;
        return <div key={s} className={`subject-item${isActive ? " active" : ""}`}>
            <button
                type="button"
                data-subject={s}
                aria-current={isActive ? "page" : undefined}
                className="subject-btn"
                onClick={() => onSelect(s)}
            >
                <Icon name="book" size={17} />
                <span className="subject-copy">
                    <span className="subject-name">{s}</span>
                    <span className="subject-exam-count">{count === 1 ? "בחינה אחת" : count ? `${count} בחינות` : "ללא בחינות"}</span>
                </span>
            </button>
            <button type="button" className="subject-more" data-subject={s} title={`אפשרויות עבור ${s}`}
                aria-label={`אפשרויות עבור ${s}`} aria-haspopup="dialog" onClick={() => setMenuFor(s)}>
                <Icon name="more" size={20} />
            </button>
        </div>;
    }

    return (
        <nav id="subject-navigation" className={`subjects-navigation${expanded ? " is-expanded" : ""}`} aria-label="ניהול מקצועות">
            <h2 className="subjects-label">מקצועות פעילים <span>{active.length}</span></h2>
            <div className="subject-bar">{active.map(subjectRow)}</div>

            <button type="button" className={"subject-btn add-tab" + (newOpen ? " active" : "")} onClick={onNew}>
                <Icon name="plus" size={17} />מקצוע חדש
            </button>
            {archived.length > 0 && <>
                <button className="archive-toggle" type="button" aria-expanded={archiveOpen}
                    onClick={() => setArchiveOpen(!archiveOpen)}>
                    <Icon name="archive" size={17} />ארכיון ({archived.length})<Icon name="chevron" size={15} />
                </button>
                {archiveOpen && <div className="subject-bar">{archived.map(subjectRow)}</div>}
            </>}
            <button type="button" className="sidebar-clear" onClick={async () => {
                if (await confirmAction("למחוק את כל הנתונים?", "כל המקצועות, כולל הארכיון, הבחינות, ההרצאות והמטלות יימחקו לצמיתות. לא ניתן לבטל את המחיקה.", "מחיקת הכול")) clearAll();
            }}><Icon name="trash" size={16} />מחיקת כל הנתונים</button>

            {menuFor && <Dialog title="ניהול מקצוע" className="subject-menu" onClose={() => setMenuFor(null)}>
                <RenameForm subject={menuFor} onDone={() => setMenuFor(null)} />
                <div className="subject-operations">
                    <button type="button" className="btn ghost" disabled={saveStatus.pending > 0}
                        onClick={() => {
                            const archive = !state.subjectMeta[menuFor]?.archived;
                            setSubjectArchived(menuFor, archive);
                            setArchiveOpen(archive);
                            setMenuFor(null);
                        }}>
                        <Icon name="archive" />
                        {state.subjectMeta[menuFor]?.archived ? "החזרה למקצועות הפעילים" : "העברה לארכיון"}
                    </button>
                    <button type="button" className="btn danger" onClick={async () => {
                        if (await confirmAction("למחוק את המקצוע?", <>המקצוע <bdi>{menuFor}</bdi> וכל הבחינות, ההרצאות והמטלות שלו יימחקו לצמיתות.</>)) {
                            deleteSubject(menuFor);
                            setMenuFor(null);
                        }
                    }}><Icon name="trash" />מחיקת מקצוע</button>
                </div>
            </Dialog>}
        </nav>
    );
}

function RenameForm({ subject, onDone }) {
    const { state, renameSubject } = useExams();
    const [name, setName] = useState(subject);
    const changed = name.trim() && subjectKey(name) !== subjectKey(subject);
    const duplicate = changed && state.subjects.some(s => subjectKey(s) === subjectKey(name));
    return <form onSubmit={e => {
        e.preventDefault();
        if (!changed || duplicate) return;
        renameSubject(subject, name.trim());
        onDone();
    }}>
        <label>שם המקצוע<input required value={name} onChange={e => setName(e.target.value)} /></label>
        {duplicate && <p role="alert">כבר קיים מקצוע בשם הזה.</p>}
        <button className="btn primary" disabled={!changed || duplicate}>שמירת השם</button>
    </form>;
}
