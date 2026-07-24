import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import axios from "axios";

// Types
interface UserProfile {
    id: number;
    user_id: number;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    bio?: string;
    cv_file?: string;
    company_registration?: string;
    company_size?: string;
    industry?: string;
    company_logo?: string;
    company_description?: string;
    company_website?: string;
    contact_person?: string;
    contact_phone?: string;
    billing_email?: string;
    billing_address?: string;
    tax_id?: string;
}

interface OnboardingStep {
    label: string;
    description: string;
    completed: boolean;
    required: boolean;
}

interface OnboardingStatus {
    steps: Record<string, OnboardingStep>;
    completed_steps: number;
    total_steps: number;
    percent_complete: number;
    is_complete: boolean;
    show_prompt: boolean;
}

interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    account_type: 'individual' | 'company';
    company_name?: string;
    role: 'user' | 'staff' | 'admin';
    staff_role?: string;
    is_active: boolean;
    email_verified_at?: string;
    created_at: string;
    profile?: UserProfile;
    wallet_balance: number;
    onboarding: OnboardingStatus;
    verification_status: 'unverified' | 'pending' | 'verified' | 'rejected';
    module_access?: {
        recruitment?: boolean;
        real_estate?: boolean;
        cleaning?: boolean;
        design?: boolean;
        finance?: boolean;
    };
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: User }>;
    register: (data: RegisterData) => Promise<{ success: boolean; error?: string; errors?: any }>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
    refreshUser: () => Promise<User | null>;
    forgotPassword: (email: string) => Promise<{ success: boolean; message?: string }>;
    resetPassword: (data: any) => Promise<{ success: boolean; message?: string }>;
    sendRegistrationOTP: (data: RegisterData) => Promise<{ success: boolean; message?: string; error?: string }>;
    verifyRegistrationOTP: (email: string, otp: string) => Promise<{ success: boolean; registrationToken?: string; error?: string }>;
    // Role helpers
    isAdmin: boolean;
    isStaff: boolean;
    isCompany: boolean;
    isIndividual: boolean;
    // Onboarding helpers
    showOnboardingPrompt: boolean;
    onboardingProgress: number;
    verificationStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
}

interface RegisterData {
    name: string;
    email: string;
    phone?: string;
    password: string;
    password_confirmation: string;
    account_type: 'individual' | 'company';
    company_name?: string;
    registration_token?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Configure axios defaults
axios.defaults.withCredentials = true;
axios.defaults.baseURL = "/api";
axios.defaults.headers.common["X-Requested-With"] = "XMLHttpRequest";
axios.defaults.headers.common["Accept"] = "application/json";

// Add token to requests if stored
const token = localStorage.getItem("auth_token");
if (token) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
}

// Global interceptor for 401/403
axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Unauthenticated - clear token and redirect to login
            localStorage.removeItem("auth_token");
            delete axios.defaults.headers.common["Authorization"];
            // Only redirect if not already on login/register/public pages
            if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
                window.location.href = "/login";
            }
        }

        // Handle Module Maintenance
        if (error.response?.status === 403 && error.response?.data?.status === 'maintenance') {
            const module = error.response.data.feature;
            // Don't redirect if we are already on maintenance or on the homepage
            // The homepage is designed to handle module toggles gracefully
            if (window.location.pathname !== '/maintenance' && window.location.pathname !== '/') {
                window.location.href = `/maintenance?module=${module}`;
            }
        }

        // Handle Suspended User
        if (error.response?.status === 403 && error.response?.data?.message?.toLowerCase().includes('suspended')) {
            window.location.href = "/suspended";
        }

        return Promise.reject(error);
    }
);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(() => {
        // Initial loading state is true only if we have a token to verify
        const token = typeof window !== 'undefined' ? localStorage.getItem("auth_token") : null;
        return !!token;
    });

    const checkAuth = useCallback(async () => {
        try {
            setIsLoading(true);
            const storedToken = localStorage.getItem("auth_token");

            if (!storedToken) {
                // If this is called manually when no token exists
                setUser(null);
                setIsLoading(false);
                return;
            }

            axios.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
            const { data } = await axios.get("/user");
            setUser(data.user);
        } catch (error) {
            localStorage.removeItem("auth_token");
            delete axios.defaults.headers.common["Authorization"];
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const login = async (email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> => {
        try {
            const { data } = await axios.post("/login", { email, password });

            // Store token
            localStorage.setItem("auth_token", data.token);
            axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

            setUser(data.user);
            return { success: true, user: data.user };
        } catch (error: any) {
            const message = error.response?.data?.message || "Login failed. Please try again.";
            return { success: false, error: message };
        }
    };

    const register = async (registerData: RegisterData): Promise<{ success: boolean; error?: string; errors?: any }> => {
        try {
            const { data } = await axios.post("/register", registerData);

            // Store token
            localStorage.setItem("auth_token", data.token);
            axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

            setUser(data.user);
            return { success: true };
        } catch (error: any) {
            const message = error.response?.data?.message || "Registration failed. Please try again.";
            const errors = error.response?.data?.errors;
            return { success: false, error: message, errors };
        }
    };

    const sendRegistrationOTP = async (registerData: RegisterData): Promise<{ success: boolean; message?: string; error?: string }> => {
        try {
            const { data } = await axios.post("/register/send-otp", registerData);
            return { success: true, message: data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || "Failed to send verification code.";
            return { success: false, error: message };
        }
    };

    const verifyRegistrationOTP = async (email: string, otp: string): Promise<{ success: boolean; registrationToken?: string; error?: string }> => {
        try {
            const { data } = await axios.post("/register/verify-otp", { email, otp });
            return { success: true, registrationToken: data.registration_token };
        } catch (error: any) {
            const message = error.response?.data?.message || "Invalid or expired verification code.";
            return { success: false, error: message };
        }
    };

    const logout = async () => {
        try {
            await axios.post("/logout");
        } catch (error) {
            console.error("Logout request failed", error);
        } finally {
            localStorage.removeItem("auth_token");
            delete axios.defaults.headers.common["Authorization"];
            setUser(null);
            window.location.href = "/";
        }
    };

    const refreshUser = async (): Promise<User | null> => {
        try {
            const { data } = await axios.get("/user");
            setUser(data.user);
            return data.user;
        } catch (error) {
            console.error("Failed to refresh user", error);
            return null;
        }
    };

    const forgotPassword = async (email: string): Promise<{ success: boolean; message?: string }> => {
        try {
            const { data } = await axios.post("/password/forgot", { email });
            return { success: true, message: data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || "Failed to send reset link.";
            return { success: false, message };
        }
    };

    const resetPassword = async (resetData: any): Promise<{ success: boolean; message?: string; user?: User; token?: string }> => {
        try {
            const { data } = await axios.post("/password/reset", resetData);

            if (data.token && data.user) {
                localStorage.setItem("auth_token", data.token);
                axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
                setUser(data.user);
            }

            return { success: true, message: data.message, user: data.user, token: data.token };
        } catch (error: any) {
            const message = error.response?.data?.message || "Failed to reset password.";
            return { success: false, message };
        }
    };

    useEffect(() => {
        const initAuth = async () => {
            await checkAuth();
        };
        initAuth();
    }, [checkAuth]);

    // Check for suspension on user state change
    useEffect(() => {
        if (user && !user.is_active && !isLoading) {
            // If user is set but inactive, force logout logic or redirect
            // However, context might still be valid. 
            // Better to just redirect to /suspended and let them "logout" via the button there or here.
            if (window.location.pathname !== '/suspended') {
                window.location.href = "/suspended";
            }
        }
    }, [user, isLoading]);

    // Computed properties
    const isAuthenticated = !!user;
    const isAdmin = user?.role === 'admin';
    const isStaff = user?.role === 'staff';
    const isCompany = user?.account_type === 'company';
    const isIndividual = user?.account_type === 'individual';
    const showOnboardingPrompt = user?.onboarding?.show_prompt ?? false;
    const onboardingProgress = user?.onboarding?.percent_complete ?? 0;
    const verificationStatus = user?.verification_status || 'unverified';

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated,
                login,
                register,
                logout,
                checkAuth,
                refreshUser,
                forgotPassword,
                resetPassword,
                sendRegistrationOTP,
                verifyRegistrationOTP,
                // Role helpers
                isAdmin,
                isStaff,
                isCompany,
                isIndividual,
                // Onboarding helpers
                showOnboardingPrompt,
                onboardingProgress,
                verificationStatus,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

// Export types for use in other components
export type { User, UserProfile, OnboardingStatus, OnboardingStep };
