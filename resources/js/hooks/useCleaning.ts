import { useState, useCallback } from "react";
import axios from "axios";

export interface CleaningService {
    id: string;
    name: string;
    description: string;
    base_price: number;
    price_per_hour: number;
    min_hours: number;
    includes: string[];
    commercial?: boolean;
}

export interface TimeSlot {
    time: string;
    label: string;
    available: boolean;
}

export interface CleaningBooking {
    id: number;
    user_id: number;
    service_type: string;
    address: string;
    city: string;
    state: string;
    date: string;
    time_slot: string;
    duration_hours: number;
    price: number;
    status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
    notes?: string;
    created_at: string;
}

interface PriceCalculation {
    service_type: string;
    duration_hours: number;
    base_price: number;
    extra_hours: number;
    extra_cost: number;
    total_price: number;
}

export function useCleaning() {
    const [services, setServices] = useState<CleaningService[]>([]);
    const [bookings, setBookings] = useState<CleaningBooking[]>([]);
    const [timeSlots, setTimeSlots] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch pricing and services
    const fetchPricing = useCallback(async () => {
        setIsLoading(true);
        try {
            const { data } = await axios.get("/cleaning/pricing");
            setServices(data.services);
            setTimeSlots(data.time_slots);
            return data;
        } catch (err) {
            console.error("Failed to fetch pricing", err);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Calculate price
    const calculatePrice = useCallback(async (
        serviceType: string,
        durationHours: number
    ): Promise<PriceCalculation | null> => {
        try {
            const { data } = await axios.post("/cleaning/calculate", {
                service_type: serviceType,
                duration_hours: durationHours,
            });
            return data;
        } catch (err) {
            return null;
        }
    }, []);

    // Get available slots for a date
    const getAvailableSlots = useCallback(async (date: string): Promise<TimeSlot[]> => {
        try {
            const { data } = await axios.get(`/cleaning/slots?date=${date}`);
            return data.slots;
        } catch (err) {
            console.error("Failed to fetch slots", err);
            return [];
        }
    }, []);

    // Create booking
    const createBooking = useCallback(async (bookingData: {
        service_type: string;
        address: string;
        city: string;
        state: string;
        date: string;
        time_slot: string;
        duration_hours: number;
        notes?: string;
    }) => {
        setIsLoading(true);
        setError(null);

        try {
            const { data } = await axios.post("/cleaning/book", bookingData);
            return { success: true, booking: data.booking, newBalance: data.new_balance };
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

    // Fetch my bookings
    const fetchMyBookings = useCallback(async (status?: string) => {
        setIsLoading(true);
        try {
            const params = status ? `?status=${status}` : '';
            const { data } = await axios.get(`/cleaning/my-bookings${params}`);
            setBookings(data.data);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch bookings");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Cancel booking
    const cancelBooking = useCallback(async (bookingId: number) => {
        setIsLoading(true);
        try {
            const { data } = await axios.post(`/cleaning/${bookingId}/cancel`);
            return { success: true, refund: data.refund_amount, newBalance: data.new_balance };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Reschedule booking
    const rescheduleBooking = useCallback(async (
        bookingId: number,
        date: string,
        timeSlot: string
    ) => {
        setIsLoading(true);
        try {
            const { data } = await axios.put(`/cleaning/${bookingId}/reschedule`, {
                date,
                time_slot: timeSlot,
            });
            return { success: true, booking: data.booking };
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

    // Get service name
    const getServiceName = (type: string): string => {
        const names: Record<string, string> = {
            'regular': 'Regular Cleaning',
            'deep': 'Deep Cleaning',
            'move': 'Move In/Out Cleaning',
            'office': 'Office Cleaning',
            'post_construction': 'Post-Construction',
        };
        return names[type] || type;
    };

    // Get status color
    const getStatusColor = (status: string): string => {
        const colors: Record<string, string> = {
            'pending': 'text-yellow-500 bg-yellow-500/10',
            'confirmed': 'text-blue-500 bg-blue-500/10',
            'in_progress': 'text-purple-500 bg-purple-500/10',
            'completed': 'text-green-500 bg-green-500/10',
            'cancelled': 'text-red-500 bg-red-500/10',
        };
        return colors[status] || 'text-muted-foreground bg-secondary';
    };

    return {
        services,
        bookings,
        timeSlots,
        isLoading,
        error,
        fetchPricing,
        calculatePrice,
        getAvailableSlots,
        createBooking,
        fetchMyBookings,
        cancelBooking,
        rescheduleBooking,
        formatPrice,
        getServiceName,
        getStatusColor,
    };
}
