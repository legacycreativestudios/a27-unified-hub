import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';

export const useMaintenanceMode = () => {
    const { user } = useAuth();

    const { 
        data: maintenanceMode = false, 
        isLoading: loading, 
        refetch 
    } = useQuery({
        queryKey: ['maintenance-status'],
        queryFn: async () => {
            const response = await axios.get('/public/maintenance-status');
            return response.data.maintenance_mode as boolean;
        },
        staleTime: 1000 * 60 * 2, // 2 minutes
        refetchOnWindowFocus: false,
    });

    const isRestricted = maintenanceMode && (!user || user.role !== 'admin');

    return { maintenanceMode, loading, isRestricted, refetch };
};
