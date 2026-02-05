import { useState, useCallback } from "react";
import axios from "axios";

export interface DesignPackage {
    id: string;
    name: string;
    description: string;
    price: number;
    duration: string;
    type: 'one-time' | 'project';
    includes: string[];
    commercial?: boolean;
}

export interface DesignProject {
    id: number;
    user_id: number;
    package: string;
    room_type?: string;
    style_preference: string;
    address: string;
    city: string;
    state: string;
    preferred_date: string;
    budget_range?: string;
    notes?: string;
    price: number;
    status: 'pending' | 'assigned' | 'in_progress' | 'review' | 'revision' | 'completed' | 'cancelled';
    feedback?: Array<{
        message: string;
        created_at: string;
        is_revision_request: boolean;
    }>;
    designer_notes?: string;
    created_at: string;
}

export function useDesign() {
    const [packages, setPackages] = useState<DesignPackage[]>([]);
    const [roomTypes, setRoomTypes] = useState<Record<string, string>>({});
    const [stylePreferences, setStylePreferences] = useState<Record<string, string>>({});
    const [projects, setProjects] = useState<DesignProject[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch packages
    const fetchPackages = useCallback(async () => {
        setIsLoading(true);
        try {
            const { data } = await axios.get("/design/packages");
            setPackages(data.packages);
            setRoomTypes(data.room_types);
            setStylePreferences(data.style_preferences);
            return data;
        } catch (err) {
            console.error("Failed to fetch packages", err);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Book a design service
    const bookDesign = useCallback(async (bookingData: {
        package: string;
        room_type?: string;
        style_preference: string;
        address: string;
        city: string;
        state: string;
        preferred_date: string;
        budget_range?: string;
        notes?: string;
    }) => {
        setIsLoading(true);
        setError(null);

        try {
            const { data } = await axios.post("/design/book", bookingData);
            return { success: true, project: data.project, newBalance: data.new_balance };
        } catch (err: any) {
            const message = err.response?.data?.message || "Booking failed";
            setError(message);
            return {
                success: false,
                error: message,
                action: err.response?.data?.action,
                required: err.response?.data?.required,
                balance: err.response?.data?.current_balance,
            };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch my projects
    const fetchMyProjects = useCallback(async (page = 1) => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/design/my-projects?page=${page}`);
            setProjects(data.data);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch projects");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Get single project
    const getProject = useCallback(async (id: number): Promise<DesignProject | null> => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/design/${id}`);
            return data.project;
        } catch (err) {
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Add feedback
    const addFeedback = useCallback(async (projectId: number, feedback: string, requestRevision = false) => {
        try {
            const { data } = await axios.post(`/design/${projectId}/feedback`, {
                feedback,
                request_revision: requestRevision,
            });
            return { success: true, project: data.project };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        }
    }, []);

    // Cancel project
    const cancelProject = useCallback(async (projectId: number) => {
        setIsLoading(true);
        try {
            const { data } = await axios.post(`/design/${projectId}/cancel`);
            return { success: true, refund: data.refund_amount, newBalance: data.new_balance };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Format price
    const formatPrice = (amount: number): string => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Get package name
    const getPackageName = (packageId: string): string => {
        const names: Record<string, string> = {
            'consultation': 'Design Consultation',
            'room': 'Single Room Design',
            'full_home': 'Full Home Design',
            'commercial': 'Commercial Space Design',
        };
        return names[packageId] || packageId;
    };

    // Get status color
    const getStatusColor = (status: string): string => {
        const colors: Record<string, string> = {
            'pending': 'text-yellow-500 bg-yellow-500/10',
            'assigned': 'text-blue-500 bg-blue-500/10',
            'in_progress': 'text-purple-500 bg-purple-500/10',
            'review': 'text-orange-500 bg-orange-500/10',
            'revision': 'text-amber-500 bg-amber-500/10',
            'completed': 'text-green-500 bg-green-500/10',
            'cancelled': 'text-red-500 bg-red-500/10',
        };
        return colors[status] || 'text-muted-foreground bg-secondary';
    };

    return {
        packages,
        roomTypes,
        stylePreferences,
        projects,
        isLoading,
        error,
        fetchPackages,
        bookDesign,
        fetchMyProjects,
        getProject,
        addFeedback,
        cancelProject,
        formatPrice,
        getPackageName,
        getStatusColor,
    };
}
