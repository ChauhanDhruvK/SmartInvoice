import { useEffect, useState } from "react";
import {
    Server,
    Database,
    Monitor,
    FileText
} from "lucide-react";

import { checkHealth } from "./services/api";
import "./App.css";

function useHealth(path) {
    const [result, setResult] = useState({ status: "Checking" });

    useEffect(() => {
        const controller = new AbortController();
        checkHealth(path, controller.signal).then(response => {
            if (!controller.signal.aborted && response) setResult(response);
        });
        return () => controller.abort();
    }, [path]);

    return result;
}

function statusClass(status) {
    return ["Checking", "Connected"].includes(status) ? status : "Disconnected";
}

function App() {
    const { status: backend } = useHealth("/health");
    const { status: database, name: dbName } = useHealth("/health/database");

    return (
        <div className="container">

            <div className="card">

                <FileText size={55} color="#2563eb" />

                <h1>SmartInvoice</h1>

                <p className="subtitle">
                    Invoice Management System
                </p>

                <div className="status">

                    <Monitor size={24} />

                    <span>React Frontend</span>

                    <strong className="Connected">
                        Running
                    </strong>

                </div>

                <div className="status">

                    <Server size={24} />

                    <span>Express Backend</span>

                    <strong aria-live="polite" className={statusClass(backend)}>
                        {backend}
                    </strong>

                </div>

                <div className="status">

                    <Database size={24} />

                    <span>MongoDB Atlas</span>

                    <strong aria-live="polite" className={statusClass(database)}>
                        {database}
                    </strong>

                </div>

                <p className="database-name">
                    Database: {dbName || "Unavailable"}
                </p>

            </div>

        </div>
    );
}

export default App;