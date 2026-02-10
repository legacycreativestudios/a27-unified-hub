import { useState, useCallback } from "react";
import axios from "axios";

export interface AdminStats {
    overview: Array<{
        label: string;
        value: number;
        format?: 'currency';
        change?: string;
        color: string;
    }>;
    users: {
        total: number;
        active_30d: number;
        new_today: number;
        new_week: number;
    };
    services: {
        jobs: { active: number; applications: number };
        properties: { active: number };
        cleaning: { pending: number };
        design: { pending: number };
    };
}

export interface AdminUser {
    id: number;
    name: string;
    email: string;
    role: 'user' | 'staff' | 'admin';
    account_type: 'individual' | 'company';
    is_active: boolean;
    last_login_at: string | null;
    created_at: string;
    profile?: {
        phone?: string;
        city?: string;
        company_name?: string;
    };
    verification_status?: 'unverified' | 'pending' | 'verified' | 'rejected' | 'invited';
    upgrade_requested_at?: string | null;
    email_verified_at?: string | null; // Added
}

export interface RevenueData {
    timeline: Array<{ date: string; amount: number }>;
    by_service: {
        jobs: number;
        cleaning: number;
        design: number;
        wallet_funding: number;
    };
    total: number;
}

export function useAdmin() {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [revenue, setRevenue] = useState<RevenueData | null>(null);
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [usersPagination, setUsersPagination] = useState<any>(null);
    const [activities, setActivities] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch stats
    const fetchStats = useCallback(async () => {
        setIsLoading(true);
        try {
            const { data } = await axios.get<AdminStats>("/admin/stats");
            setStats(data);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch stats");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch revenue
    const fetchRevenue = useCallback(async (period: number = 30) => {
        try {
            const { data } = await axios.get<RevenueData>(`/admin/revenue?period=${period}`);
            setRevenue(data);
            return data;
        } catch (err) {
            console.error("Failed to fetch revenue", err);
            return null;
        }
    }, []);

    // Fetch users
    const fetchUsers = useCallback(async (params: {
        page?: number;
        per_page?: number;
        search?: string;
        role?: string;
        account_type?: string;
        status?: string;
        verification_status?: string;
        sort?: string;
        silent?: boolean; // New param
    } = {}) => {
        if (!params.silent) setIsLoading(true); // Only Loading if not silent
        try {
            const queryParams = new URLSearchParams();
            Object.entries(params).forEach(([key, value]) => {
                if (key !== 'silent' && value) queryParams.append(key, String(value));
            });

            const { data } = await axios.get(`/admin/users?${queryParams}`);
            setUsers(data.data);
            setUsersPagination({
                currentPage: data.current_page,
                lastPage: data.last_page,
                total: data.total,
            });
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch users");
            return null;
        } finally {
            if (!params.silent) setIsLoading(false);
        }
    }, []);

    // Get single user
    const getUser = useCallback(async (id: number) => {
        try {
            const { data } = await axios.get(`/admin/users/${id}`);
            return data;
        } catch (err) {
            return null;
        }
    }, []);

    // Create user
    const createUser = useCallback(async (userData: {
        name: string;
        email: string;
        password: string;
        role: string;
        account_type: string;
    }) => {
        setIsLoading(true);
        try {
            const { data } = await axios.post("/admin/users", userData);
            return { success: true, user: data.user };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message || err.response?.data?.errors };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Update user
    const updateUser = useCallback(async (id: number, userData: Partial<AdminUser>) => {
        setIsLoading(true);
        try {
            const { data } = await axios.put(`/admin/users/${id}`, userData);
            return { success: true, user: data.user };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Toggle user status (Optimistic)
    const toggleUserStatus = useCallback(async (id: number) => {
        // 1. Optimistic Update (Immediate Feedback)
        setUsers(prev => prev.map(u =>
            u.id === id ? { ...u, is_active: !u.is_active } : u
        ));

        try {
            const { data } = await axios.post(`/admin/users/${id}/toggle-status`);

            // 2. Server Validation (Ensure we match source of truth)
            if (data.user) {
                setUsers(prev => prev.map(u =>
                    u.id == id ? { ...u, is_active: Boolean(data.user.is_active) } : u
                ));
            }

            return { success: true, user: data.user };
        } catch (err: any) {
            // 3. Rollback on Failure
            setUsers(prev => prev.map(u =>
                u.id === id ? { ...u, is_active: !u.is_active } : u
            ));
            return { success: false, error: err.response?.data?.message };
        }
    }, []);

    // Approve upgrade
    const approveUpgrade = useCallback(async (id: number) => {
        try {
            const { data } = await axios.post(`/admin/users/${id}/upgrade/approve`);
            // Update local state
            setUsers(prev => prev.map(u =>
                u.id === id ? { ...u, verification_status: 'verified', account_type: 'company' } : u
            ));
            return { success: true, user: data.user };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        }
    }, []);

    // Reject upgrade
    const rejectUpgrade = useCallback(async (id: number, reason: string) => {
        try {
            const { data } = await axios.post(`/admin/users/${id}/upgrade/reject`, { reason });
            // Update local state
            setUsers(prev => prev.map(u =>
                u.id === id ? { ...u, verification_status: 'rejected' } : u
            ));
            return { success: true, user: data.user };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        }
    }, []);

    // Adjust wallet
    const adjustWallet = useCallback(async (userId: number, amount: number, type: 'credit' | 'debit', reason: string) => {
        try {
            const { data } = await axios.post(`/admin/users/${userId}/wallet-adjust`, {
                amount,
                type,
                reason,
            });
            return { success: true, wallet: data.wallet };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        }
    }, []);

    // Fetch activities
    const fetchActivities = useCallback(async () => {
        try {
            const { data } = await axios.get("/admin/activity");
            setActivities(data);
            return data;
        } catch (err) {
            return [];
        }
    }, []);

    // Fetch transactions
    const fetchTransactions = useCallback(async (params: any = {}) => {
        try {
            const queryParams = new URLSearchParams();
            Object.entries(params).forEach(([key, value]) => {
                if (value) queryParams.append(key, String(value));
            });
            const { data } = await axios.get(`/admin/transactions?${queryParams}`);
            return data;
        } catch (err) {
            console.error("Failed to fetch transactions", err);
            return null;
        }
    }, []);

    // Fetch all dashboard data
    const fetchAll = useCallback(async () => {
        setIsLoading(true);
        await Promise.all([fetchStats(), fetchRevenue(), fetchActivities()]);
        setIsLoading(false);
    }, [fetchStats, fetchRevenue, fetchActivities]);

    // Format currency
    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Bulk toggle user status (Pessimistic - Wait for Server)
    const bulkToggleUserStatus = useCallback(async (userIds: number[], status: 'active' | 'suspended') => {
        try {
            const { data } = await axios.put('/admin/users/bulk-status', { user_ids: userIds, status });

            // Server confirmed success, NOW update local state
            setUsers(prev => prev.map(u =>
                userIds.includes(u.id) ? { ...u, is_active: status === 'active' } : u
            ));

            return { success: true, message: data.message };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        }
    }, []);

    // Bulk delete users
    const bulkDeleteUsers = useCallback(async (userIds: number[]) => {
        try {
            const { data } = await axios.post('/admin/users/bulk-delete', { user_ids: userIds });
            // Remove from local state
            setUsers(prev => prev.filter(u => !userIds.includes(u.id)));
            return { success: true, message: data.message };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        }
    }, []);

    // Send email to users
    const sendUserEmail = useCallback(async (userIds: number[], subject: string, message: string) => {
        try {
            const { data } = await axios.post('/admin/users/send-email', { user_ids: userIds, subject, message });
            return { success: true, message: data.message };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        }
    }, []);

    // Delete single user
    const deleteUser = useCallback(async (id: number) => {
        try {
            await axios.delete(`/admin/users/${id}`);
            // Remove from local state
            setUsers(prev => prev.filter(u => u.id !== id));
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message || "Failed to delete user" };
        }
    }, []);

    // Invite user
    const inviteUser = useCallback(async (userData: {
        email: string;
        name?: string;
        role: string;
        account_type: string;
    }) => {
        setIsLoading(true);
        try {
            const { data } = await axios.post('/admin/users/invite', userData);
            // debug_link might be removed in production, but key might exist if backend not fully updated
            return { success: true, user: data.user, debug_link: data.debug_link };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message || err.response?.data?.errors };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Resend invite
    const resendInvite = useCallback(async (userId: number) => {
        try {
            const { data } = await axios.post(`/admin/users/${userId}/resend-invite`);
            return { success: true, message: data.message };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message || "Failed to resend invite" };
        }
    }, []);

    // Access Control
    const fetchAccessStats = useCallback(async () => {
        try {
            const { data } = await axios.get('/admin/access/stats');
            return { success: true, stats: data };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message || err.message };
        }
    }, []);

    const fetchAccessSettings = useCallback(async () => {
        setIsLoading(true); // Fixed: removed invalid check
        try {
            const { data } = await axios.get('/admin/access/settings');
            return { success: true, settings: data };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        } finally {
            setIsLoading(false);
        }
    }, []);

    const updateAccessSetting = useCallback(async (key: string, value: any) => {
        try {
            const { data } = await axios.post('/admin/access/settings', { key, value });
            return { success: true, setting: data.setting };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        }
    }, []);

    return {
        fetchAccessStats,
        fetchAccessSettings,
        updateAccessSetting,
        stats,
        revenue,
        users,
        usersPagination,
        activities,
        isLoading,
        error,
        fetchStats,
        fetchRevenue,
        fetchUsers,
        fetchTransactions,
        getUser,
        createUser,
        updateUser,
        toggleUserStatus,
        approveUpgrade,
        rejectUpgrade,
        adjustWallet,
        fetchActivities,
        fetchAll,
        formatCurrency,
        bulkToggleUserStatus,
        bulkDeleteUsers,
        sendUserEmail,
        inviteUser,
        resendInvite,
        deleteUser,
    };
}
