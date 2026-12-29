import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { calculateSemesterTimeline } from '../utils/semesterTimeline.js';
import Icon from './Icon.jsx';

export function semesterDate(date) {
    if (!date) return '';
    const [year,month,day] = date.split('-');
    return `${day}.${month}.${year}`;
}

export function SemesterCompletion({ event, onToggle, context = '', className = '', style, children }) {
    const lecture = event.type === 'lecture';
    const status = event.completed ? lecture ? 'נצפתה' : 'הושלמה'
        : lecture ? 'טרם נצפתה' : 'לא הושלמה';
    return <label className={`semester-completion${event.completed ? ' is-complete' : ''} ${className}`} style={style}>
        {children}
        <span className="semester-checkbox-row">
        <input type="checkbox" checked={event.completed}
            aria-label={`${event.title} — ${event.completed ? 'ביטול סימון ההשלמה' : 'סימון כהושלמה'}${context ? ` (${context})` : ''}`}
            onChange={e => onToggle(event, e.target.checked)} />
        <span>{status}{event.overdue ? ' · באיחור' : ''}</span></span>
    </label>;
}

export default function SemesterTimeline({ events, dates, today, onToggle, attentionRef }) {
    const rootRef = useRef(null);
    const scrollRef = useRef(null);
    const [width, setWidth] = useState(880);
    const [folded, setFolded] = useState(false);
    const chartId = useId();
    const markerId = useId().replaceAll(':','');
    useEffect(() => {
        const element = rootRef.current;
        if (!element) return;
        const observer = new ResizeObserver(([entry]) => {
            if (entry.contentRect.width) setWidth(entry.contentRect.width);
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    const model = calculateSemesterTimeline(events, dates, today, 156 / width * 100);
    function centerToday() {
        const viewport = scrollRef.current;
        const track = rootRef.current;
        const inset = (viewport.scrollWidth - track.clientWidth) / 2;
        viewport.scrollLeft = viewport.clientWidth / 2 - inset - track.clientWidth * model.elapsedPosition / 100;
    }
    const hasEvents = events.length > 0;
    useLayoutEffect(centerToday, [model.elapsedPosition, hasEvents, folded]);
    const rows = type => Math.max(0, ...model.events.filter(e => e.type === type).map(e => e.lane + 1));
    const lanePitch = 102;
    const trackTop = rows("assignment") * lanePitch + 52;
    const height = trackTop + 28 + 40 + rows("lecture") * lanePitch;
    const timelineMinWidth = hasEvents ? 720 : 0;
    return <>
        <div className="semester-summary" aria-label="תמונת מצב בסמסטר">
            <div className="semester-measure">
                <i className="semester-key solid" aria-hidden="true" />
                <div><p>התקדמות בציר <b dir="ltr">{Math.round(model.studentPosition)}%</b></p>
                    <small>{model.latestEvent ? <>עד {model.latestEvent.title} · <bdi dir="ltr">{semesterDate(model.latestEvent.date)}</bdi></> : 'עדיין אין אירועים שהושלמו'}</small>
                </div>
            </div>
            <div className="semester-measure">
                <i className="semester-key striped" aria-hidden="true" />
                <div><p>זמן שחלף <b dir="ltr">{Math.round(model.elapsedPosition)}%</b></p>
                    <small>{model.todayState === 'before' ? 'הסמסטר עוד לא התחיל' : model.todayState === 'after' ? 'הסמסטר הסתיים' : <>היום · <bdi dir="ltr">{semesterDate(today)}</bdi></>}</small>
                </div>
            </div>
            {model.overdue.length > 0 && <button type="button" className="semester-attention-link" onClick={() => {
                attentionRef.current?.focus();
                attentionRef.current?.scrollIntoView({block:'nearest'});
            }}>
                <Icon name="warning" size={17} />
                {model.overdue.length === 1 ? 'מטלה אחת באיחור' : `${model.overdue.length} מטלות באיחור`}
            </button>}
        </div>
        {hasEvents && <div className="axis-tools">
            <button type="button" className="agenda-action" aria-expanded={!folded} aria-controls={chartId} onClick={() => setFolded(!folded)}>
                <Icon name="chevron" size={15} />{folded ? "הצגת ציר הזמן" : "הסתרת הציר"}
            </button>
            {!folded && <span>מטלות מעל הציר · הרצאות מתחתיו</span>}
            {!folded && model.todayState === 'within' && <button type="button" className="agenda-action" onClick={centerToday}>חזרה להיום</button>}
        </div>}
        <div id={chartId} hidden={hasEvents && folded} className="semester-scroll" ref={scrollRef} role="region" aria-label="ציר הזמן של הסמסטר — ניתן לגלילה אופקית" tabIndex={0}>
            <div className="semester-timeline-frame" style={{minWidth:timelineMinWidth + 152}}>
                <div className="semester-timeline" ref={rootRef} style={{height}}>
                    <div className="semester-track" style={{top:trackTop}} aria-hidden="true"><div className="semester-elapsed" style={{width:`${model.elapsedPosition}%`}} /><div className="semester-student" style={{width:`${model.studentPosition}%`}} /></div>
                    <svg className="semester-leaders" width="100%" height={height} aria-hidden="true">
                        <defs>{['neutral','late'].map(color => <marker key={color} id={`${markerId}-${color}`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill={color === 'late' ? 'var(--bad-ink)' : 'var(--muted)'} /></marker>)}</defs>
                        {model.events.map(event => {
                            const x = `${100-event.position}%`;
                            const from = event.type === 'assignment' ? trackTop - 46 - event.lane*lanePitch : trackTop+68+event.lane*lanePitch;
                            const to = event.type === 'assignment' ? trackTop-3 : trackTop+31;
                            return <line key={event.id} x1={x} x2={x} y1={from} y2={to} stroke={event.overdue ? 'var(--bad-ink)' : 'var(--line-strong)'} strokeWidth="1" markerEnd={`url(#${markerId}-${event.overdue ? 'late':'neutral'})`} />;
                        })}
                    </svg>
                    <span className="semester-endpoint start" style={{top:trackTop+37}}>תחילת הסמסטר</span><span className="semester-endpoint end" style={{top:trackTop+37}}>סוף הסמסטר</span>
                    {model.todayState === 'within' && <div className="semester-today" style={{right:`${model.elapsedPosition}%`,top:trackTop-29}} aria-hidden="true"><span>היום · <bdi dir="ltr">{semesterDate(today).slice(0,5)}</bdi></span></div>}
                    {model.events.map(event => <SemesterCompletion key={event.id} event={event} onToggle={onToggle}
                        className={`semester-milestone ${event.type}${event.overdue?' is-overdue':''}${event.gap?' is-gap':''}`}
                        style={{right:`${event.position}%`,top:event.type === 'assignment' ? trackTop-150-event.lane*lanePitch : trackTop+68+event.lane*lanePitch}}>
                        <strong title={event.title}>{event.title}</strong><time dateTime={event.date} dir="ltr">{semesterDate(event.date)}</time>
                        {event.gap && !event.overdue && <small className="semester-gap-label">להשלמה</small>}
                    </SemesterCompletion>)}
                </div>
            </div>
        </div>
    </>;
}
