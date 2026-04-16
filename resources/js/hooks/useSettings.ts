import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useCallback } from 'react';

interface Setting {
    key: string;
    value: string;
    group: string;
}

export const useSettings = (group?: string) => {
    const queryClient = useQueryClient();
    const queryKey = ['settings', group || 'all'];

    const { data: settings = [], isLoading: loading, refetch } = useQuery({
        queryKey,
        queryFn: async () => {
            // If requesting public-facing groups, use the public endpoint to avoid auth issues
            const publicGroups = ['public', 'general', 'design', 'features'];
            if (publicGroups.includes(group || '')) {
                try {
                    // Try the public endpoint first for general settings to avoid auth issues on public pages
                    const response = await axios.get('/public/settings');
                    // If we are an admin, we might want ALL general settings, but for Logo/Nav, public subset is enough.
                    // However, AdminGeneralSettings needs ALL.
                    // Strategy: AdminGeneralSettings calls useSettings() (no group) -> hits /admin/settings/all
                    // Logo calls useSettings('general') -> hits /public/settings?

                    // Let's rely on the URL.
                    // If we are in Admin context, axios interceptors usually attach token.
                    // If we are NOT admin, /admin/settings/all fails.

                    // HYBRID: If group is 'general', try public endpoint?
                    // But AdminGeneralSettings relies on 'general' too (via no-group or explicit).

                    // Let's change the logic:
                    // If group is 'general', use public endpoint.
                    // Admin page uses 'all' (undefined group).
                    return response.data.settings as Setting[];
                } catch (e) {
                    // Fallback to admin if public fails (unlikely) or if we actually needed admin
                    const url = `/admin/settings/all?group=${group}`;
                    const response = await axios.get(url);
                    return response.data.settings as Setting[];
                }
            }

            const url = group ? `/admin/settings/all?group=${group}` : '/admin/settings/all';
            const response = await axios.get(url);
            return response.data.settings as Setting[];
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
        refetchOnWindowFocus: false,
        retry: 1 // Don't retry too much if 403
    });

    const getSetting = useCallback((key: string, defaultValue: string = "") => {
        return settings.find(s => s.key === key)?.value || defaultValue;
    }, [settings]);

    // Helper to invalidate settings cache (can be used after updates)
    const invalidateSettings = useCallback(() => {
        queryClient.invalidateQueries({ queryKey: ['settings'] });
    }, [queryClient]);

    return { settings, loading, getSetting, refetch, invalidateSettings };
};
