import { useState, useCallback } from "react";
import axios from "axios";

export interface QueueItem {
    id: number;
    type: 'job' | 'property' | 'booking' | 'design';
    title: string;
    subtitle: string;
    details: Record<string, string>;
    created_at: string;
}

export interface StaffStats {
    queue: {
        jobs: number;
        properties: number;
        bookings: number;
        design: number;
        total: number;
    };
    today: {
        approved: number;
        rejected: number;
        total: number;
    };
}

export interface QueueCounts {
    jobs: number;
    properties: number;
    bookings: number;
    design: number;
}

export function useStaff() {
    const [stats, setStats] = useState<StaffStats | null>(null);
    const [queueItems, setQueueItems] = useState<QueueItem[]>([]);
    const [queueCounts, setQueueCounts] = useState<QueueCounts>({ jobs: 0, properties: 0, bookings: 0, design: 0 });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch stats
    const fetchStats = useCallback(async () => {
        setIsLoading(true);
        try {
            const { data } = await axios.get<StaffStats>("/staff/stats");
            setStats(data);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch stats");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch queue
    const fetchQueue = useCallback(async (type: string = 'all') => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/staff/queue?type=${type}`);
            setQueueItems(data.items);
            setQueueCounts(data.counts);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch queue");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Get item details
    const getItemDetails = useCallback(async (type: string, id: number) => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/staff/item/${type}/${id}`);
            return data.item;
        } catch (err) {
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Approve item
    const approveItem = useCallback(async (type: string, id: number) => {
        setIsLoading(true);
        try {
            const { data } = await axios.post(`/staff/approve/${type}/${id}`);
            // Remove from local queue
            setQueueItems(prev => prev.filter(item => !(item.type === type && item.id === id)));
            return { success: true, item: data.item };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Reject item
    const rejectItem = useCallback(async (type: string, id: number, reason: string) => {
        setIsLoading(true);
        try {
            const { data } = await axios.post(`/staff/reject/${type}/${id}`, { reason });
            // Remove from local queue
            setQueueItems(prev => prev.filter(item => !(item.type === type && item.id === id)));
            return { success: true, item: data.item };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Get type label
    const getTypeLabel = (type: string): string => {
        const labels: Record<string, string> = {
            job: 'Job Listing',
            property: 'Property',
            booking: 'Cleaning Booking',
            design: 'Design Project',
        };
        return labels[type] || type;
    };

    // Get type color
    const getTypeColor = (type: string): string => {
        const colors: Record<string, string> = {
            job: 'text-amber-500 bg-amber-500/10',
            property: 'text-blue-500 bg-blue-500/10',
            booking: 'text-green-500 bg-green-500/10',
            design: 'text-purple-500 bg-purple-500/10',
        };
        return colors[type] || 'text-muted-foreground bg-secondary';
    };

    return {
        stats,
        queueItems,
        queueCounts,
        isLoading,
        error,
        fetchStats,
        fetchQueue,
        getItemDetails,
        approveItem,
        rejectItem,
        getTypeLabel,
        getTypeColor,
    };
}
