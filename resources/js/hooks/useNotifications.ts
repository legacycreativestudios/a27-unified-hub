import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { echo } from '@/lib/echo';

export interface Notification {
    id: string;
    type: 'info' | 'success' | 'warning' | 'error';
    title: string;
    message: string;
    link?: string;
    icon?: string;
    module?: string;
    is_read: boolean;
    created_at: string;
    timestamp: string;
}

export const useNotifications = (pollingInterval = 60000) => { // Slower fallback polling
    const { user } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const fetchNotifications = useCallback(async () => {
        if (!user) return;

        try {
            const response = await axios.get('/notifications');
            const data = response.data;
            setNotifications(data);
            setUnreadCount(data.filter((n: Notification) => !n.is_read).length);
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    // Mark single as read
    const markAsRead = async (id: string) => {
        try {
            // Optimistic update
            setNotifications(prev => prev.map(n =>
                n.id === id ? { ...n, is_read: true } : n
            ));
            setUnreadCount(prev => Math.max(0, prev - 1));

            await axios.put(`/notifications/${id}/read`);
        } catch (error) {
            console.error('Failed to mark notification as read', error);
            // Revert on failure (optional, but good practice)
            fetchNotifications();
        }
    };

    // Mark all as read
    const markAllAsRead = async () => {
        try {
            // Optimistic update
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            setUnreadCount(0);

            await axios.put('/notifications/read-all');
        } catch (error) {
            console.error('Failed to mark all notifications as read', error);
            fetchNotifications();
        }
    };

    // Delete all notifications
    const deleteAllNotifications = async () => {
        try {
            // Optimistic update
            setNotifications([]);
            setUnreadCount(0);

            await axios.delete('/notifications');
        } catch (error) {
            console.error('Failed to delete all notifications', error);
            fetchNotifications();
        }
    };

    // Initial fetch, Polling Fallback, and WebSocket Listener
    useEffect(() => {
        if (user) {
            fetchNotifications();

            // Real-time listener
            const channel = echo.private(`App.Models.User.${user.id}`)
                .notification((notification: Notification) => {
                    console.log('Real-time notification received:', notification);
                    setNotifications(prev => [notification, ...prev]);
                    setUnreadCount(prev => prev + 1);
                });

            // Fallback polling
            let interval: NodeJS.Timeout;
            if (pollingInterval > 0) {
                interval = setInterval(fetchNotifications, pollingInterval);
            }

            return () => {
                channel.stopListening('.Illuminate\\Notifications\\Events\\BroadcastNotificationCreated');
                if (interval) clearInterval(interval);
            };
        } else {
            setNotifications([]);
            setUnreadCount(0);
        }
    }, [user, fetchNotifications, pollingInterval]);

    return {
        notifications,
        unreadCount,
        isLoading,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        deleteAllNotifications
    };
};
