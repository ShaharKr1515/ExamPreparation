import { createContext, useCallback, useContext, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon.jsx";

export default function Dialog({ title, children, onClose, busy = false, className = "" }) {
    const id = useId();
    const ref = useRef(null);
    useLayoutEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        dialog.querySelector("[data-initial-focus]")?.focus({ preventScroll: true });
        return () => dialog.close();
    }, []);

    return createPortal(
        <dialog ref={ref} className={`study-dialog ${className}`} aria-labelledby={id}
            onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}
            onClick={e => { if (e.target === e.currentTarget && !busy) onClose(); }}>
            <div className="dialog-body">
                <header>
                    <h2 id={id}>{title}</h2>
                    <button type="button" className="dialog-close" aria-label="סגירה" onClick={onClose} disabled={busy}>
                        <Icon name="close" size={21} />
                    </button>
                </header>
                {children}
            </div>
        </dialog>, document.body
    );
}

const ConfirmContext = createContext(null);
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmationProvider({ children }) {
    const [request, setRequest] = useState(null);
    const confirm = useCallback((title, message, action = "מחיקה") =>
        new Promise(resolve => setRequest({ title, message, action, resolve })), []);
    function finish(accepted) {
        setRequest(null);
        request.resolve(accepted);
    }
    return <ConfirmContext.Provider value={confirm}>
        {children}
        {request && <Dialog title={request.title} onClose={() => finish(false)}>
            <p>{request.message}</p>
            <div className="dialog-actions">
                <button type="button" className="btn destructive" onClick={() => finish(true)}>{request.action}</button>
                <button type="button" className="btn ghost" data-initial-focus onClick={() => finish(false)}>ביטול</button>
            </div>
        </Dialog>}
    </ConfirmContext.Provider>;
}
