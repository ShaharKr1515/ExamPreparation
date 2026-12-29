import { useEffect, useState } from "react";
import { todayStr } from "../utils/examUtils.js";

export function useToday() {
    const [today, setToday] = useState(todayStr);
    useEffect(() => {
        let timer;
        function refresh() {
            setToday(todayStr());
            clearTimeout(timer);
            const next = new Date();
            next.setHours(24, 0, 0, 100);
            timer = setTimeout(refresh, next.getTime() - Date.now());
        }
        refresh();
        window.addEventListener("focus", refresh);
        return () => {
            clearTimeout(timer);
            window.removeEventListener("focus", refresh);
        };
    }, []);
    return today;
}
