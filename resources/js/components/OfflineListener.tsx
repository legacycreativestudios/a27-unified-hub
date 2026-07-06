import React, { useState, useEffect } from 'react';
import Offline from '@/pages/Offline';
import { toast } from 'sonner';
import axios from 'axios';

interface OfflineListenerProps {
    children: React.ReactNode;
}

const OfflineListener: React.FC<OfflineListenerProps> = ({ children }) => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        // Connection Speed Monitoring
        const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
        if (conn) {
            const checkConnectionSpeed = () => {
                if (conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g') {
                    toast.warning("Slow connection detected", {
                        description: "Your network speed is slow. Some features may not load correctly.",
                        duration: 8000,
                    });
                }
            };
            checkConnectionSpeed();
            conn.addEventListener('change', checkConnectionSpeed);
            return () => {
                window.removeEventListener('online', handleOnline);
                window.removeEventListener('offline', handleOffline);
                conn.removeEventListener('change', checkConnectionSpeed);
            };
        }

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // Axios Latency Interceptor
    useEffect(() => {
        const slowThreshold = 7000; // 7 seconds
        const toastCooldown = 30000; // 30 seconds cooldown
        let lastToastTime = 0;

        const requestInterceptor = axios.interceptors.request.use((config) => {
            (config as any).metadata = { startTime: new Date() };
            return config;
        });

        const responseInterceptor = axios.interceptors.response.use(
            (response) => {
                const startTime = (response.config as any).metadata?.startTime;
                if (startTime) {
                    const duration = new Date().getTime() - startTime.getTime();
                    const now = new Date().getTime();
                    if (duration > slowThreshold && (now - lastToastTime > toastCooldown)) {
                        lastToastTime = now;
                        toast.warning("Slow internet connection", {
                            description: "Your internet is slow right now, so page loading might take longer.",
                            duration: 5000,
                        });
                    }
                }
                return response;
            },
            (error) => {
                const startTime = error.config?.metadata?.startTime;
                if (startTime) {
                    const duration = new Date().getTime() - startTime.getTime();
                    const now = new Date().getTime();
                    // If request was slow or timed out
                    if ((duration > slowThreshold || error.code === 'ECONNABORTED') && (now - lastToastTime > toastCooldown)) {
                        lastToastTime = now;
                        toast.warning("Slow internet connection", {
                            description: "Your internet is slow right now, so page loading might take longer.",
                            duration: 5000,
                        });
                    }
                }
                return Promise.reject(error);
            }
        );

        return () => {
            axios.interceptors.request.eject(requestInterceptor);
            axios.interceptors.response.eject(responseInterceptor);
        };
    }, []);

    if (!isOnline) {
        return <Offline />;
    }

    return <>{children}</>;
};

export default OfflineListener;
