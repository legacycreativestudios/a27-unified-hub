import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';

export const useMaintenanceMode = () => {
    const [maintenanceMode, setMaintenanceMode] = useState<boolean>(false);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    const fetchStatus = async () => {
        try {
            const response = await axios.get('/public/maintenance-status');
            setMaintenanceMode(response.data.maintenance_mode);
        } catch (error) {
            console.error("Failed to fetch maintenance status", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();

        // Refresh status every 2 minutes for long-running tabs
        const interval = setInterval(fetchStatus, 120000);
        return () => clearInterval(interval);
    }, []);

    const isRestricted = maintenanceMode && (!user || user.role !== 'admin');

    return { maintenanceMode, loading, isRestricted, refetch: fetchStatus };
};
