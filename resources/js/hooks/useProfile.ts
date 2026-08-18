import { useState, useCallback } from "react";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";

interface ProfileUpdateData {
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    bio?: string;
    preferred_locations?: string[];
    willing_to_relocate?: boolean;
    // Organization fields
    company_name?: string;
    company_registration?: string;
    company_size?: string;
    industry?: string;
    company_description?: string;
    company_website?: string;
    contact_person?: string;
    contact_phone?: string;
    billing_email?: string;
    billing_address?: string;
    tax_id?: string;
}

interface ProfileOptions {
    company_sizes: Record<string, string>;
    industries: Record<string, string>;
    countries: Record<string, string>;
    nigerian_states: string[];
}

interface ProfileRequirement {
    field: string;
    message: string;
    action: string | null;
    optional?: boolean;
}

interface RequirementsResponse {
    action: string;
    can_proceed: boolean;
    requirements: ProfileRequirement[];
}

export function useProfile() {
    const { user, refreshUser, isCompany } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [options, setOptions] = useState<ProfileOptions | null>(null);

    // Fetch profile options (company sizes, industries, etc.)
    const fetchOptions = useCallback(async () => {
        try {
            const { data } = await axios.get("/options/profile");
            setOptions(data);
            return data;
        } catch (err) {
            console.error("Failed to fetch profile options", err);
            return null;
        }
    }, []);

    // Update profile
    const updateProfile = useCallback(async (profileData: ProfileUpdateData): Promise<boolean> => {
        setIsLoading(true);
        setError(null);

        try {
            await axios.put("/profile", profileData);
            await refreshUser();
            return true;
        } catch (err: any) {
            const message = err.response?.data?.message || "Failed to update profile";
            setError(message);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, [refreshUser]);

    // Upload avatar
    const uploadAvatar = useCallback(async (file: File): Promise<string | null> => {
        setIsLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append("avatar", file);

            const { data } = await axios.post("/profile/avatar", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            await refreshUser();
            return data.avatar_url;
        } catch (err: any) {
            const message = err.response?.data?.message || "Failed to upload avatar";
            setError(message);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [refreshUser]);

    // Remove avatar
    const removeAvatar = useCallback(async (): Promise<boolean> => {
        setIsLoading(true);
        setError(null);

        try {
            await axios.delete("/profile/avatar");
            await refreshUser();
            return true;
        } catch (err: any) {
            const message = err.response?.data?.message || "Failed to remove avatar";
            setError(message);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, [refreshUser]);

    // Set avatar from media
    const setAvatarFromMedia = useCallback(async (mediaId: number): Promise<boolean> => {
        setIsLoading(true);
        setError(null);

        try {
            await axios.post("/profile/avatar/media", { media_id: mediaId });
            await refreshUser();
            return true;
        } catch (err: any) {
            const message = err.response?.data?.message || "Failed to update avatar";
            setError(message);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, [refreshUser]);



    // Upload company logo
    const uploadLogo = useCallback(async (file: File): Promise<string | null> => {
        if (!isCompany) {
            setError("Only company accounts can upload logos");
            return null;
        }

        setIsLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append("logo", file);

            const { data } = await axios.post("/profile/logo", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            await refreshUser();
            return data.logo_url;
        } catch (err: any) {
            const message = err.response?.data?.message || "Failed to upload logo";
            setError(message);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isCompany, refreshUser]);

    // Set logo from media
    const setLogoFromMedia = useCallback(async (mediaId: number): Promise<boolean> => {
        if (!isCompany) {
            setError("Only company accounts can set logos");
            return false;
        }

        setIsLoading(true);
        setError(null);

        try {
            await axios.post("/profile/logo/media", { media_id: mediaId });
            await refreshUser();
            return true;
        } catch (err: any) {
            const message = err.response?.data?.message || "Failed to update logo";
            setError(message);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, [isCompany, refreshUser]);

    // Check requirements for an action
    const checkRequirements = useCallback(async (action: string): Promise<RequirementsResponse | null> => {
        try {
            const { data } = await axios.get(`/profile/requirements?action=${action}`);
            return data;
        } catch (err) {
            console.error("Failed to check requirements", err);
            return null;
        }
    }, []);

    // Upgrade to company account
    const upgradeToCompany = useCallback(async (data: { company_name: string; company_registration?: string; industry?: string; company_description?: string; }): Promise<boolean> => {
        setIsLoading(true);
        setError(null);

        try {
            await axios.post("/profile/upgrade", data);
            await refreshUser();
            return true;
        } catch (err: any) {
            const message = err.response?.data?.message || "Failed to upgrade account";
            setError(message);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, [refreshUser]);

    return {
        profile: user?.profile,
        isLoading,
        error,
        options,
        fetchOptions,
        updateProfile,
        uploadAvatar,
        removeAvatar,
        setAvatarFromMedia,

        uploadLogo,
        setLogoFromMedia,
        checkRequirements,
        upgradeToCompany,
    };
}

export type { ProfileUpdateData, ProfileOptions, ProfileRequirement, RequirementsResponse };
