import React from "react";
import Icon from "./Icon.jsx";

/** Catches render-time errors and shows a message instead of a blank page. */
export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }

    static getDerivedStateFromError(error) {
        return { error };
    }

    componentDidCatch(error, info) {
        console.error("Render error:", error, info?.componentStack);
    }

    render() {
        if (this.state.error) {
            return (
                <main className="app-status">
                    <div role="alert">
                        <Icon name="warning" size={32} />
                        <h1>לא ניתן להציג את הדף</h1>
                        <p>אירעה תקלה בתצוגה. אפשר לטעון את הדף מחדש.</p>
                        <button className="btn primary" onClick={() => window.location.reload()}>טעינה מחדש</button>
                    </div>
                </main>
            );
        }
        return this.props.children;
    }
}
