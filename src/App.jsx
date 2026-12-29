import React, { useEffect, useState } from "react";
import { ExamsProvider, useExams } from "./context/ExamsContext.jsx";
import { formatExamCountdown, formatDisplayDate } from "./utils/examUtils.js";
import { ConfirmationProvider } from "./components/Dialog.jsx";
import AppHeader from "./components/AppHeader.jsx";
import LearningPlan from "./components/LearningPlan.jsx";
import SubjectTabs from "./components/SubjectTabs.jsx";
import NewSubjectModal from "./components/NewSubjectModal.jsx";
import NoSubjectsScreen from "./components/NoSubjectsScreen.jsx";
import ListPage from "./pages/ListPage.jsx";
import SaveFeedback from "./components/SaveFeedback.jsx";
import Icon from "./components/Icon.jsx";
import SemesterPage from "./pages/SemesterPage.jsx";
import DailyPage from "./pages/DailyPage.jsx";

function AppShell() {
    const { state, loading, loadError, reloadState, setActiveSubject, setSubjectArchived, saveStatus } = useExams();
    const [subjectFormOpen, setSubjectFormOpen] = useState(false);
    const [workspaceMode, setWorkspaceMode] = useState("exam");
    const [menuOpen, setMenuOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState(null);
    const hasSubjects = state.subjects.length > 0;
    const home = !state.activeSubject;
    const archived = state.subjectMeta[state.activeSubject]?.archived;

    function navigate(subject, mode, examId) {
        const hash = examId ? `#exam-${examId}` : "";
        window.history.replaceState(window.history.state, "", location.pathname + location.search + hash);
        setWorkspaceMode(mode || (home ? "exam" : workspaceMode));
        setActiveSubject(subject);
        setMenuOpen(false);
        if (!examId && !(subject === state.activeSubject && mode)) {
            document.getElementById("root").scrollTop = 0;
            document.getElementById("study-workspace")?.focus({ preventScroll: true });
        }
    }

    useEffect(() => {
        setMenuOpen(false);
        if (!loading && location.hash.startsWith("#exam-") &&
            !state.exams.some(e => e.subject === state.activeSubject && location.hash === `#exam-${e.id}`)) {
            window.history.replaceState(window.history.state, "", location.pathname + location.search);
        }
    }, [loading, state.activeSubject]);

    // When the last subject disappears (clear-all), close any open modal.
    useEffect(() => {
        if (!hasSubjects) {
            setSubjectFormOpen(false);
            setSelectedDay(null);
        }
    }, [hasSubjects]);

    if (loading || loadError) return (
        <main className="app-status">
            <AppHeader />
            {loading ? <div role="status"><progress aria-label="טעינה" />טוען את יומן הלמידה…</div> :
                <div role="alert">
                    <Icon name="warning" size={32} />
                    <h1>הטעינה נכשלה</h1>
                    <p>לא ניתן לטעון את נתוני הלמידה. כדאי לבדוק את החיבור ולנסות שוב.</p>
                    <button type="button" className="btn primary" onClick={reloadState}>טעינה מחדש</button>
                </div>}
        </main>
    );

    return (
        <div className="app-shell">
            <a className="skip-link" href="#study-workspace">דלג לתוכן</a>
            <aside className="app-sidebar" aria-label="ניווט מקצועות">
                <AppHeader />
                {hasSubjects && <>
                    <button className="home-link" type="button" aria-current={home ? "page" : undefined}
                        onClick={() => navigate(null)}><Icon name="calendar" size={20} />יומן הלמידה</button>
                    <button className="mobile-navigation-toggle" type="button" aria-expanded={menuOpen}
                        aria-controls="subject-navigation" onClick={() => setMenuOpen(!menuOpen)}>
                        <Icon name={menuOpen ? "close" : "list"} size={20} />מקצועות
                    </button>
                    <SubjectTabs expanded={menuOpen} onSelect={navigate} newOpen={subjectFormOpen} onNew={() => setSubjectFormOpen(true)} />
                </>}
            </aside>
            <main id="study-workspace" className="workspace" tabIndex={-1}>
                <SaveFeedback />
                {!hasSubjects ? <NoSubjectsScreen /> : home ? (
                    <DailyPage selectedDay={selectedDay} onSelect={setSelectedDay} onOpen={navigate}
                        onNew={() => setSubjectFormOpen(true)} />
                ) : (
                    <>
                        {archived && <div className="archive-notice"><Icon name="archive" />מקצוע בארכיון
                            <button type="button" className="btn ghost" disabled={saveStatus.pending > 0}
                                onClick={() => setSubjectArchived(state.activeSubject, false)}>החזרה למקצועות הפעילים</button>
                        </div>}
                        <SubjectHeading mode={workspaceMode} />
                        <nav className="workspace-mode-nav" aria-label="תצוגת הקורס">
                            <button type="button" aria-current={workspaceMode === "semester" ? "page" : undefined} onClick={() => navigate(state.activeSubject, "semester")}>למידה בסמסטר</button>
                            <button type="button" aria-current={workspaceMode === "exam" ? "page" : undefined} onClick={() => navigate(state.activeSubject, "exam")}>הכנה למבחן</button>
                        </nav>
                        {workspaceMode === "semester" ? <SemesterPage key={state.activeSubject} /> : <>
                            <section className="planning-panel study-plan" aria-labelledby="planning-title">
                                <LearningPlan />
                            </section>
                            <ListPage />
                        </>}
                    </>
                )}
            </main>
            {subjectFormOpen && <NewSubjectModal
                onClose={() => setSubjectFormOpen(false)}
                onCreated={examCount => {
                    setSubjectFormOpen(false);
                    setWorkspaceMode(examCount ? "exam" : "semester");
                    document.getElementById("root").scrollTop = 0;
                }}
            />}
        </div>
    );
}

function SubjectHeading({ mode }) {
    const { state } = useExams();
    const meta = state.subjectMeta[state.activeSubject] || {};
    const countdown = formatExamCountdown(meta.finalExamDate);
    return <header className="subject-heading">
        <h1><bdi>{state.activeSubject}</bdi></h1>
        {mode !== "semester" && countdown && <div className={`subject-countdown ${countdown.status}`}>
            <Icon name="calendar" size={18} /><time dir="ltr" dateTime={meta.finalExamDate}>{formatDisplayDate(meta.finalExamDate)}</time>
            <span>{countdown.label}</span>
        </div>}
    </header>;
}

export default function App() {
    return (
        <ExamsProvider>
            <ConfirmationProvider><AppShell /></ConfirmationProvider>
        </ExamsProvider>
    );
}
