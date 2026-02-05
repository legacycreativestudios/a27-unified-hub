import { useQuery } from "@tanstack/react-query";
import {
    Briefcase,
    Home,
    Sparkles,
    Palette,
    Calendar,
    LucideIcon
} from "lucide-react";
import axios from "axios";

// --- Types ---

export interface RecruitmentModuleData {
    type: 'employer' | 'seeker' | 'admin';
    stats: {
        active_jobs?: number;
        new_applicants?: number;
        pending_apps?: number;
        interviews?: number;
        // Admin
        pending_reviews?: number;
    };
    active_application?: any; // Detailed Application Model
}

export interface CleaningModuleData {
    type: 'corporate' | 'standard' | 'admin';
    upcoming?: { date: string; time: string } | null;
    active_contract?: boolean;
    // Admin
    stats?: {
        active_bookings: number;
        pending_requests: number;
    }
}

export interface RealEstateModuleData {
    type: 'commercial' | 'residential' | 'admin';
    stats: {
        saved?: number;
        viewings?: number;
        // Admin
        total_listings?: number;
        pending_approvals?: number;
    };
}

export interface DesignModuleData {
    active_project?: { title: string; status: string } | null;
    // Admin
    type?: 'admin' | 'client';
    stats?: {
        active_projects: number;
        new_inquiries: number;
    }
}

export interface DashboardModules {
    recruitment: RecruitmentModuleData;
    cleaning: CleaningModuleData;
    real_estate: RealEstateModuleData;
    design: DesignModuleData;
}

export interface ActivityItem {
    id: number;
    type: string;
    title: string;
    description: string;
    time: string;
    is_read: boolean;
    icon: LucideIcon;
    status?: string;
}

export interface PendingAction {
    id: string;
    module: 'recruitment' | 'cleaning' | 'real_estate' | 'design';
    type: string;
    title: string;
    description: string;
    action_label: string;
    link: string;
    priority: 'critical' | 'high' | 'medium' | 'low';
    icon: string;
    color: string;
    created_at?: string;
    metadata?: any;
}

// --- Hook ---

export const useDashboardData = () => {
    const { data, isLoading, error } = useQuery({
        queryKey: ['dashboard', 'init'],
        queryFn: async () => {
            const response = await axios.get('/dashboard/init');
            return response.data;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
    });

    // Process data if available
    const modules = data?.stats?.modules || null;
    const stats = data?.stats?.stats || [];
    const moduleStats = data?.stats?.moduleStats || {};
    const notificationCount = data?.stats?.notification_count || 0;
    const pendingActions = data?.pending_actions || [];

    const activities: ActivityItem[] = (data?.activities || []).map((item: any) => ({
        id: item.id,
        type: item.type,
        title: item.title,
        description: item.description,
        time: item.time,
        is_read: item.is_read,
        icon: getIconForType(item.type)
    }));

    return {
        modules,
        activities,
        stats,
        moduleStats,
        pendingActions,
        notificationCount,
        isLoading,
        error
    };
};

// Helper: Get Icon
const getIconForType = (type: string): LucideIcon => {
    if (type?.includes('job') || type?.includes('recruitment')) return Briefcase;
    if (type?.includes('cleaning')) return Sparkles;
    if (type?.includes('property') || type?.includes('real_estate')) return Home;
    if (type?.includes('design')) return Palette;
    return Calendar;
};
