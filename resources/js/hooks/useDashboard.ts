import { useState, useCallback } from "react";
import axios from "axios";

export interface DashboardStat {
    label: string;
    value: number;
    icon: string;
    color: string;
    format?: 'currency' | 'number';
    badge?: string | null;
    link?: string;
}

export interface Activity {
    id: number;
    type: string;
    title: string;
    description: string;
    is_read: boolean;
    time: string;
    data?: Record<string, any>;
}

export interface QuickAction {
    id: string;
    label: string;
    description: string;
    icon: string;
    link: string;
    color?: string;
}

export interface ServiceSummary {
    jobs: { label: string; active: number; icon: string };
    cleaning: { label: string; active: number; icon: string };
    properties: { label: string; active: number; icon: string };
    design: { label: string; active: number; icon: string };
}

interface DashboardData {
    stats: DashboardStat[];
    is_company?: boolean;
    is_staff?: boolean;
    is_admin?: boolean;
    notification_count: number;
}

export function useDashboard() {
    const [stats, setStats] = useState<DashboardStat[]>([]);
    const [activities, setActivities] = useState<Activity[]>([]);
    const [quickActions, setQuickActions] = useState<QuickAction[]>([]);
    const [serviceSummary, setServiceSummary] = useState<ServiceSummary | null>(null);
    const [notificationCount, setNotificationCount] = useState(0);
    const [isCompany, setIsCompany] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch dashboard stats
    const fetchStats = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const { data } = await axios.get<DashboardData>("/dashboard/stats");
            setStats(data.stats);
            setNotificationCount(data.notification_count);
            setIsCompany(data.is_company || false);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch stats");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch activities
    const fetchActivities = useCallback(async () => {
        try {
            const { data } = await axios.get<Activity[]>("/dashboard/activities");
            setActivities(data);
            return data;
        } catch (err) {
            console.error("Failed to fetch activities", err);
            return [];
        }
    }, []);

    // Fetch quick actions
    const fetchQuickActions = useCallback(async () => {
        try {
            const { data } = await axios.get<QuickAction[]>("/dashboard/quick-actions");
            setQuickActions(data);
            return data;
        } catch (err) {
            console.error("Failed to fetch quick actions", err);
            return [];
        }
    }, []);

    // Fetch service summary
    const fetchServiceSummary = useCallback(async () => {
        try {
            const { data } = await axios.get<ServiceSummary>("/dashboard/service-summary");
            setServiceSummary(data);
            return data;
        } catch (err) {
            console.error("Failed to fetch service summary", err);
            return null;
        }
    }, []);

    // Fetch all dashboard data
    const fetchAll = useCallback(async () => {
        setIsLoading(true);
        await Promise.all([
            fetchStats(),
            fetchActivities(),
            fetchQuickActions(),
            fetchServiceSummary(),
        ]);
        setIsLoading(false);
    }, [fetchStats, fetchActivities, fetchQuickActions, fetchServiceSummary]);

    // Format currency
    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Format stat value
    const formatStatValue = (stat: DashboardStat): string => {
        if (stat.format === 'currency') {
            return formatCurrency(stat.value);
        }
        return stat.value.toLocaleString();
    };

    return {
        stats,
        activities,
        quickActions,
        serviceSummary,
        notificationCount,
        isCompany,
        isLoading,
        error,
        fetchStats,
        fetchActivities,
        fetchQuickActions,
        fetchServiceSummary,
        fetchAll,
        formatCurrency,
        formatStatValue,
    };
}
