import { useEffect, useState, useRef } from "react";
import { useUnsavedChangesContext } from "@/contexts/UnsavedChangesContext";
import axios from "axios";
import { echo } from "@/lib/echo";
import { useLocation } from "react-router-dom";

const IDLE_TIMEOUT = 10 * 60 * 1000; // 10 minutes

export const AutoUpdateManager = () => {
    const { isDirty } = useUnsavedChangesContext();
    const [isUpdatePending, setIsUpdatePending] = useState(false);
    const initialVersion = useRef<string | null>(null);
    const idleTimer = useRef<NodeJS.Timeout | null>(null);
    const location = useLocation();

    useEffect(() => {
        // 1. Fetch initial version
        const fetchInitialVersion = async () => {
            try {
                const { data } = await axios.get("/public/config");
                initialVersion.current = data.app_version;
                console.log("Initial Version:", initialVersion.current);
            } catch (error) {
                console.error("Failed to fetch initial version", error);
            }
        };

        fetchInitialVersion();

        // 2. Listen for Broadcast
        if (echo) {
            echo.channel("system-updates")
                .listen(".system.updated", (e: { version: string }) => {
                    console.log("System update received:", e.version);
                    if (initialVersion.current && e.version !== initialVersion.current) {
                        setIsUpdatePending(true);
                    }
                });
        }

        // 3. Setup Idle Detection
        const resetIdleTimer = () => {
            if (idleTimer.current) clearTimeout(idleTimer.current);
            idleTimer.current = setTimeout(() => {
                // Idle reached
            }, IDLE_TIMEOUT);
        };

        window.addEventListener("mousemove", resetIdleTimer);
        window.addEventListener("keydown", resetIdleTimer);
        resetIdleTimer();

        return () => {
            window.removeEventListener("mousemove", resetIdleTimer);
            window.removeEventListener("keydown", resetIdleTimer);
            if (idleTimer.current) clearTimeout(idleTimer.current);
            if (echo) echo.leave("system-updates");
        };
    }, []);

    // Effect to handle silent reload when update is pending and NOT dirty
    useEffect(() => {
        // SAFETY: Never reload if we are on the Deploy management page or have unsaved changes
        const isOnDeployPage = location.pathname === "/dashboard/admin/deploy";

        if (isUpdatePending && !isDirty && !isOnDeployPage) {
            // We have an update and user is not working on anything.
            const timer = setTimeout(() => {
                console.log("Silent reload triggered: system update available.");
                window.location.reload();
            }, 3000); // 3 second grace period
            return () => clearTimeout(timer);
        }
    }, [isUpdatePending, isDirty, location.pathname]);

    return null; // Silent component
};
