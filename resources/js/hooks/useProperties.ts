import { useState, useCallback } from "react";
import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface Property {
    id: number;
    title: string;
    slug: string;
    description: string;
    property_type: string;
    listing_type: 'rent' | 'sale' | 'short_let';
    price: number;
    bedrooms: number;
    bathrooms: number;
    toilets?: number;
    area_sqm?: number;
    address: string;
    city: string;
    state: string;
    is_furnished: boolean;
    is_serviced: boolean;
    is_featured: boolean;
    views_count: number;
    inquiries_count: number;
    status: 'available' | 'rented' | 'sold' | 'unavailable' | 'draft';
    images?: string[];
    featured_image?: string;
    features?: string[];
    is_saved?: boolean;
    created_at: string;
    agent?: {
        id: number;
        name: string;
        avatar?: string;
        phone?: string;
    };
}

export interface PropertyInquiry {
    id: number;
    property_id: number;
    user_id: number;
    message: string;
    status: 'pending' | 'responded' | 'scheduled' | 'closed' | 'viewing_requested';
    response?: string;
    viewing_date?: string;
    created_at: string;
    property?: Property;
}

interface PropertyFilters {
    listing_type?: string;
    property_type?: string;
    location?: string;
    min_price?: number;
    max_price?: number;
    bedrooms?: number;
    bathrooms?: number;
    furnished?: boolean;
    serviced?: boolean;
    search?: string;
    sort?: 'latest' | 'price_high' | 'price_low' | 'popular';
}

export function useProperties(options: { enabled?: boolean } = {}) {
    const queryClient = useQueryClient();
    const [filters, setFilters] = useState<PropertyFilters>({});
    const [page, setPage] = useState(1);

    const isEnabled = options.enabled !== false;

    // 1. Query: Properties List
    const propertiesQuery = useQuery({
        queryKey: ['properties', filters, page],
        queryFn: async () => {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== '') {
                    params.append(key, String(value));
                }
            });
            params.append('page', String(page));
            const { data } = await axios.get(`/properties?${params.toString()}`);
            return data;
        },
        staleTime: 2 * 60 * 1000,
        enabled: isEnabled,
    });

    // 2. Query: Property Types
    const typesQuery = useQuery({
        queryKey: ['properties', 'types'],
        queryFn: async () => {
            const { data } = await axios.get("/properties/types");
            return data;
        },
        staleTime: 60 * 60 * 1000,
        enabled: isEnabled,
    });

    // 3. Query: Featured Properties
    const featuredQuery = useQuery({
        queryKey: ['properties', 'featured'],
        queryFn: async () => {
            const { data } = await axios.get("/properties/featured");
            return data;
        },
        staleTime: 10 * 60 * 1000,
        enabled: isEnabled,
    });

    // Mutations
    const toggleSaveMutation = useMutation({
        mutationFn: async (propertyId: number) => {
            const { data } = await axios.post(`/properties/${propertyId}/toggle-save`);
            return { propertyId, is_saved: data.is_saved };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['properties'] });
        }
    });

    const inquiryMutation = useMutation({
        mutationFn: async ({ propertyId, message, preferredContact, viewingDate }: { propertyId: number, message: string, preferredContact?: string, viewingDate?: string }) => {
            const { data } = await axios.post(`/properties/${propertyId}/inquire`, {
                message,
                preferred_contact: preferredContact,
                viewing_date: viewingDate,
                _hp_name: "",
            });
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['properties', 'my-inquiries'] });
        }
    });

    const fetchProperties = useCallback(async (newFilters: PropertyFilters = {}, newPage = 1) => {
        setFilters(newFilters);
        setPage(newPage);

        // Return promise for component compatibility (e.g. pagination)
        const params = new URLSearchParams();
        Object.entries(newFilters).forEach(([key, value]) => {
            if (value !== undefined && value !== '') {
                params.append(key, String(value));
            }
        });
        params.append('page', String(newPage));
        const { data } = await axios.get(`/properties?${params.toString()}`);
        return data;
    }, []);

    const fetchTypes = useCallback(() => typesQuery.refetch(), [typesQuery]);
    const fetchFeatured = useCallback(() => featuredQuery.refetch(), [featuredQuery]);

    const getProperty = useCallback(async (id: number | string) => {
        const { data } = await axios.get(`/properties/${id}`);
        return data;
    }, []);

    const sendInquiry = useCallback(async (propertyId: number, message: string, preferredContact?: string, viewingDate?: string) => {
        try {
            const res = await inquiryMutation.mutateAsync({ propertyId, message, preferredContact, viewingDate });
            return { success: true, inquiry: res.inquiry };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message || "Failed to send inquiry" };
        }
    }, [inquiryMutation]);

    const scheduleViewing = useCallback(async (propertyId: number, date: string, time: string, notes?: string) => {
        try {
            const { data } = await axios.post(`/properties/${propertyId}/schedule-viewing`, {
                date,
                time,
                notes,
                _hp_name: "",
            });
            return { success: true, inquiry: data.inquiry };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message || "Failed to schedule viewing" };
        }
    }, []);

    const fetchMyInquiries = useCallback(async (page = 1, perPage = 20) => {
        const { data } = await axios.get(`/properties/my-inquiries?page=${page}&per_page=${perPage}`);
        return data;
    }, []);

    const fetchMyViewings = useCallback(async (page = 1, perPage = 20) => {
        const { data } = await axios.get(`/properties/my-viewings?page=${page}&per_page=${perPage}`);
        return data;
    }, []);

    const fetchSavedProperties = useCallback(async (page = 1, perPage = 20) => {
        const { data } = await axios.get(`/properties/my-saved-properties?page=${page}&per_page=${perPage}`);
        return data;
    }, []);

    const toggleSave = useCallback(async (propertyId: number) => {
        try {
            const res = await toggleSaveMutation.mutateAsync(propertyId);
            return { success: true, is_saved: res.is_saved };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message || "Failed to save property" };
        }
    }, [toggleSaveMutation]);

    const formatPrice = (price: number, listingType: string): string => {
        const formatted = new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(price);

        if (listingType === 'rent') return `${formatted}/year`;
        if (listingType === 'short_let') return `${formatted}/night`;
        return formatted;
    };

    const propertyTypes = typesQuery.data?.property_types || {};
    const listingTypes = typesQuery.data?.listing_types || {};

    return {
        properties: propertiesQuery.data?.data || [],
        total: propertiesQuery.data?.total || 0,
        featured: featuredQuery.data || [],
        propertyTypes,
        listingTypes,
        isLoading: propertiesQuery.isLoading || typesQuery.isLoading || featuredQuery.isLoading,
        isFetching: propertiesQuery.isFetching,
        error: propertiesQuery.error || typesQuery.error || featuredQuery.error,
        fetchProperties,
        fetchTypes,
        fetchFeatured,
        getProperty,
        sendInquiry,
        scheduleViewing,
        fetchMyInquiries,
        fetchMyViewings,
        fetchSavedProperties,
        toggleSave,
        formatPrice,
        getPropertyTypeLabel: (type: string) => propertyTypes[type] || type,
        getListingTypeLabel: (type: string) => listingTypes[type] || type,
        setPage,
        setFilters,
        filters,
        page
    };
}
