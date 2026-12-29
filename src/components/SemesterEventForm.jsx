import { useEffect, useRef, useState } from 'react';

export default function SemesterEventForm({ event, type = 'lecture', dates, busy, onSave, onCancel }) {
    const [draft, setDraft] = useState(() => event
        ? {type:event.type, title:event.title, date:event.date}
        : {type, title:'', date:''});
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const titleRef = useRef(null);
    useEffect(() => { titleRef.current?.focus(); }, []);
    const disabled = busy || pending;
    const update = e => { const {name,value} = e.target; setDraft(current => ({...current,[name]:value})); };
    return <form className="semester-event-form" aria-label={event ? 'עריכת הרצאה או מטלה' : 'הוספת הרצאה או מטלה'} onSubmit={async e => {
        e.preventDefault();
        if (disabled) return;
        const fields = new FormData(e.currentTarget);
        const submitted = {type:String(fields.get('type')),title:String(fields.get('title') || '').trim(),date:String(fields.get('date') || '')};
        setDraft(submitted); setPending(true); setError('');
        try { await onSave(submitted); }
        catch (err) { setError(err.message || 'לא ניתן לשמור. נסה שוב.'); }
        finally { setPending(false); }
    }}>
        <h3>{event ? 'עריכת אירוע בסמסטר' : draft.type === 'lecture' ? 'הרצאה חדשה' : 'מטלה חדשה'}</h3>
        <div className="semester-form-fields">
            <label>סוג<select name="type" value={draft.type} onChange={update} disabled={disabled}><option value="lecture">הרצאה</option><option value="assignment">מטלה</option></select></label>
            <label className="semester-name-field">שם<input ref={titleRef} name="title" value={draft.title} maxLength={160} required onChange={update} disabled={disabled} placeholder={draft.type === 'lecture' ? 'למשל: הרצאה 1' : 'למשל: מטלה 1'} /></label>
            <label>{draft.type === 'lecture' ? 'תאריך ההרצאה' : 'מועד ההגשה'}<input name="date" type="date" value={draft.date} min={dates.semesterStartDate} max={dates.semesterEndDate} required onChange={update} disabled={disabled} /></label>
            <button className="btn primary" type="submit" disabled={disabled}>{pending ? 'שומר…' : event ? 'שמירת שינויים' : 'הוספה לציר'}</button>
            <button className="btn ghost" type="button" disabled={pending} onClick={onCancel}>ביטול</button>
        </div>
        {error && <p className="semester-error" role="alert">{error}</p>}
    </form>;
}
