const paths = {
    copy: <><rect width="13" height="13" x="8" y="8" rx="2" /><path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1" /></>,
    edit: <path d="m4 16 13-13 4 4-13 13-5 1zM14 6l4 4" />,
    archive: <path d="M3 4h18v4H3zM5 8v12h14V8m-9 4h4" />,
    list: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    assignment: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 3h6v3H9zm0 8h6m-6 4h4" /></>,
    final: <path d="m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v7" />,
    warning: <><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 9v5m0 2v1" /></>,
    book: <><path d="M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H4z" /><path d="M13 7a3 3 0 0 1 3-3h5v14h-4a4 4 0 0 0-4 3" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    arrow: <path d="M19 12H5m6-6-6 6 6 6" />,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    settings: <><path d="M4 7h5m4 0h7M4 17h9m4 0h3" /><circle cx="11" cy="7" r="2" /><circle cx="15" cy="17" r="2" /></>,
    trash: <path d="M3 6h18M9 6V4h6v2M5 6l1 14h12l1-14M10 10v6M14 10v6" />,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 11h18M8 15h2M14 15h2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 5 7 7-7 7" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    play: <><circle cx="12" cy="12" r="9" /><path d="m10 8 6 4-6 4z" /></>,
    repeat: <><path d="M20 7h-6m6 0V2M4 17h6m-6 0v5" /><path d="M20 7a9 9 0 0 0-15 0M4 17a9 9 0 0 0 15 0" /></>,
};

export default function Icon({ name, size = 18, ...props }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
