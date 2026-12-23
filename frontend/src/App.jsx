import { useEffect, useState } from "react";
import {
    Server,
    Database,
    Monitor,
    FileText
} from "lucide-react";

import api from "./services/api";
import "./App.css";

function App() {

    const [backend, setBackend] = useState("Checking");

    const [database, setDatabase] = useState("Checking");

    const [dbName, setDbName] = useState("");

    useEffect(() => {

        const checkConnection = async () => {

            try {
                const response = await api.get("/health");

                setBackend(
                    response.data.success
                        ? "Connected"
                        : "Disconnected"
                );

            } catch (error) {
                setBackend("Disconnected");
                console.error(error);
            }

            try {
                const response = await api.get(
                    "/health/database"
                );

                setDatabase(response.data.database);

                setDbName(response.data.databaseName);

            } catch (error) {
                setDatabase("Disconnected");
                console.error(error);
            }
        };

        checkConnection();

    }, []);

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

                    <strong className={backend}>
                        {backend}
                    </strong>

                </div>

                <div className="status">

                    <Database size={24} />

                    <span>MongoDB Atlas</span>

                    <strong className={database}>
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