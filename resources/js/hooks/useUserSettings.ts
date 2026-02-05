import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'sonner';

interface UserSettings {
    [key: string]: any;
}

export const useUserSettings = () => {
    const queryClient = useQueryClient();

    // Fetch all settings
    const { data: settings = {}, isLoading: loading, refetch } = useQuery<UserSettings>({
        queryKey: ['user-settings'],
        queryFn: async () => {
            const response = await axios.get('/user/settings');
            return response.data.settings;
        }
    });

    // Update specific settings group
    const updateSettings = useMutation({
        mutationFn: async ({ type, data }: { type: string, data: any }) => {
            const response = await axios.post('/user/settings', { type, settings: data });
            return response.data;
        },
        onSuccess: (data, variables) => {
            toast.success(data.message || `${variables.type} settings updated`);
            queryClient.invalidateQueries({ queryKey: ['user-settings'] });
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || 'Failed to update settings';
            toast.error(message);
        }
    });

    // Update password
    const updatePassword = useMutation({
        mutationFn: async (data: any) => {
            const response = await axios.put('/user/settings/password', data);
            return response.data;
        },
        onSuccess: (data) => {
            toast.success(data.message);
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || 'Failed to update password';
            toast.error(message);
        }
    });

    // Update Profile
    const updateProfile = useMutation({
        mutationFn: async (data: any) => {
            const response = await axios.put('/user/settings/profile', data);
            return response.data;
        },
        onSuccess: (data) => {
            toast.success(data.message);
            // Invalidate user cache if we have one
            queryClient.invalidateQueries({ queryKey: ['user'] });
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || 'Failed to update profile';
            toast.error(message);
        }
    });

    return {
        settings,
        loading,
        refetch,
        updateSettings,
        updatePassword,
        updateProfile
    };
};
