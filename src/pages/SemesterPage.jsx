import { useRef, useState } from 'react';
import { useConfirm } from '../components/Dialog.jsx';
import { useToday } from '../hooks/useToday.js';
import { useExams } from '../context/ExamsContext.jsx';
import { subjectKey } from '../utils/examUtils.js';
import { calculateSemesterTimeline } from '../utils/semesterTimeline.js';
import SemesterTimeline, { SemesterCompletion, semesterDate } from '../components/SemesterTimeline.jsx';
import SemesterEventForm from '../components/SemesterEventForm.jsx';
import Icon from '../components/Icon.jsx';

function SemesterDatesForm({ dates, busy, onSave, onCancel }) {
    const [draft,setDraft] = useState({semesterStartDate:dates.semesterStartDate || '',semesterEndDate:dates.semesterEndDate || ''});
    const [pending,setPending] = useState(false);
    const [error,setError] = useState('');
    return <form className="semester-dates-form" aria-label="תאריכי הסמסטר" onSubmit={async e => {
        e.preventDefault(); if (busy || pending) return;
        const fields = new FormData(e.currentTarget);
        const submitted = {semesterStartDate:String(fields.get('semesterStartDate') || ''),semesterEndDate:String(fields.get('semesterEndDate') || '')};
        setDraft(submitted); setPending(true); setError('');
        try { await onSave(submitted); } catch(err) { setError(err.message || 'לא ניתן לשמור את תאריכי הסמסטר.'); }
        finally { setPending(false); }
    }}>
        <div className="semester-form-fields">
            <label>תחילת הסמסטר<input name="semesterStartDate" type="date" required value={draft.semesterStartDate} disabled={busy || pending} onChange={e=>{const value=e.target.value;setDraft(current=>({...current,semesterStartDate:value}));}} /></label>
            <Icon name="arrow" size={18}/>
            <label>סוף הסמסטר<input name="semesterEndDate" type="date" required min={draft.semesterStartDate || undefined} value={draft.semesterEndDate} disabled={busy || pending} onChange={e=>{const value=e.target.value;setDraft(current=>({...current,semesterEndDate:value}));}} /></label>
            <button className="btn primary" type="submit" disabled={busy || pending}>{pending?'שומר…':'שמירת תאריכים'}</button>
            {onCancel && <button className="btn ghost" type="button" disabled={pending} onClick={onCancel}>ביטול</button>}
        </div>
        <p className="semester-helper">תאריכי הסמסטר נפרדים מתאריכי ההכנה למבחן.</p>
        {error && <p className="semester-error" role="alert">{error}</p>}
    </form>;
}

export default function SemesterPage() {
    const {state,saveStatus,updateSemesterDates,addSemesterEvent,updateSemesterEvent,deleteSemesterEvent} = useExams();
    const subject = state.activeSubject;
    const dates = state.subjectMeta[subject] || {};
    const events = (state.semesterEvents || []).filter(e => subjectKey(e.subject) === subjectKey(subject));
    const today = useToday();
    const [datesOpen,setDatesOpen] = useState(false);
    const [form,setForm] = useState(null);
    const [error,setError] = useState('');
    const attentionRef = useRef(null);
    const eventFormRef = useRef(null);
    const launcher = useRef(null);
    const confirmAction = useConfirm();
    const busy = saveStatus.pending > 0;
    const model = calculateSemesterTimeline(events,dates,today);
    const ready = model.state === 'ready';


    function toggle(event,completed) {
        setError('');
        updateSemesterEvent(subject,event.id,{completed}).catch(err=>setError(err.message || 'לא ניתן לעדכן את הסימון. נסה שוב.'));
    }
    function openForm(next) {
        launcher.current = document.activeElement;
        setError(''); setForm(next);
        requestAnimationFrame(()=>eventFormRef.current?.scrollIntoView({block:'nearest'}));
    }
    function closeForm() { setForm(null); requestAnimationFrame(()=>launcher.current?.focus({preventScroll:true})); }

    return <div className="semester-page">
        <section className="semester-panel" aria-labelledby="semester-title">
            <div className="semester-panel-heading">
                <div>
                    <h2 id="semester-title">{ready ? "ציר הזמן של הסמסטר" : "מתי מתחיל ומסתיים הסמסטר?"}</h2>
                    {!ready && <p>אחרי שמירת התאריכים אפשר להוסיף הרצאות ומטלות ליומן.</p>}
                </div>
                <div className="semester-date-heading">
                    {ready && <span><bdi dir="ltr">{semesterDate(dates.semesterStartDate)}</bdi><Icon name="arrow" size={15}/><bdi dir="ltr">{semesterDate(dates.semesterEndDate)}</bdi></span>}
                    {ready && <button type="button" className="btn ghost" disabled={busy} onClick={()=>setDatesOpen(!datesOpen)}><Icon name="calendar" size={16}/>עריכת תאריכים</button>}
                </div>
            </div>
            {(!ready || datesOpen) && <SemesterDatesForm dates={dates} busy={busy} onCancel={ready?()=>setDatesOpen(false):null} onSave={async draft=>{await updateSemesterDates(subject,draft);setDatesOpen(false);}}/>}
            {ready && <>
                <SemesterTimeline events={events} dates={dates} today={today} onToggle={toggle} attentionRef={attentionRef}/>
                {!!model.attention.length && <section className="semester-attention" ref={attentionRef} tabIndex={-1} aria-labelledby="semester-attention-title">
                    <h3 id="semester-attention-title">מטלות להשלמה</h3>
                    <ul>{model.attention.map(event => <li key={event.id}>
                        <div><strong>{event.title}</strong><span><bdi dir="ltr">{semesterDate(event.date)}</bdi>{!event.overdue && ' · לפני הנקודה שלך בציר'}</span></div>
                        <SemesterCompletion event={event} onToggle={toggle} context="מטלות להשלמה"/>
                    </li>)}</ul>
                </section>}
            </>}
        </section>

        {error && <p className="semester-error" role="alert">{error}</p>}
        {ready && <section className="semester-events-section" aria-labelledby="semester-events-title">
            <div className="semester-events-heading">
                <div><h2 id="semester-events-title">הרצאות ומטלות <span>{events.length || ""}</span></h2>
                    {!events.length && !form && <p>כאן אפשר להוסיף את ההרצאה או המטלה הראשונה.</p>}
                </div>
                <div className="semester-actions">
                <button type="button" className="btn primary" disabled={busy} onClick={()=>openForm({type:'lecture'})}><Icon name="plus" size={17}/>הוספת הרצאה</button>
                <button type="button" className="btn ghost" disabled={busy} onClick={()=>openForm({type:'assignment'})}><Icon name="plus" size={17}/>הוספת מטלה</button>
            </div></div>
            {form && <div ref={eventFormRef}><SemesterEventForm key={form.event?.id || form.type} event={form.event} type={form.type} dates={dates} busy={busy} onCancel={closeForm} onSave={async draft=>{
                if(form.event) await updateSemesterEvent(subject,form.event.id,draft);
                else await addSemesterEvent(subject,draft);
                closeForm();
            }}/></div>}
            {!!events.length && <div className="semester-event-list"><table><caption className="sr-only">מועדי הקורס ומצב ההשלמה</caption><thead><tr><th scope="col">סוג</th><th scope="col">שם</th><th scope="col">תאריך</th><th scope="col">השלמה</th><th scope="col">עריכה</th></tr></thead><tbody>{model.events.map(event=><tr key={event.id}>
                <td><span className={`event-kind tone-${event.type}`}><Icon name={event.type === 'lecture' ? 'book' : 'assignment'} size={17} />{event.type==='lecture'?'הרצאה':'מטלה'}</span></td>
                <th scope="row">{event.title}</th>
                <td><time dateTime={event.date} dir="ltr">{semesterDate(event.date)}</time></td>
                <td><SemesterCompletion event={event} onToggle={toggle} context="רשימת האירועים"/></td>
                <td><div className="semester-row-actions">
                    <button type="button" className="btn ghost" disabled={busy} aria-label={`עריכת ${event.title}`} onClick={()=>openForm({event})}>
                        <Icon name="edit" size={16}/><span>עריכה</span>
                    </button>
                    <button type="button" className="btn ghost semester-delete" disabled={busy} aria-label={`מחיקת ${event.title}`} onClick={async()=>{
                    if(!await confirmAction(event.type === "lecture" ? "למחוק את ההרצאה?" : "למחוק את המטלה?", <>האירוע <bdi>{event.title}</bdi> יימחק מהסמסטר ומיומן הלמידה.</>)) return;
                    setError('');
                    try {await deleteSemesterEvent(subject,event.id);if(form?.event?.id===event.id)closeForm();}
                    catch(err){setError(err.message || 'לא ניתן למחוק את האירוע.');}
                }}><Icon name="trash" size={15}/><span>מחיקה</span></button></div></td>
            </tr>)}</tbody></table></div>}
        </section>}
    </div>;
}
