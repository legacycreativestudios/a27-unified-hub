import { useState, useCallback } from "react";
import axios from "axios";

export interface Job {
    id: number;
    slug: string;
    title: string;
    description: string;
    requirements?: string;
    salary_max?: number;
    location: string;
    city: string;
    state: string;
    job_type: 'full-time' | 'part-time' | 'contract' | 'internship' | 'remote';
    experience_level: 'entry' | 'mid' | 'senior' | 'executive';
    educationLevels?: { id: number; name: string; slug: string }[];
    education_level?: string; // kept for legacy compatibility if needed, but likely null now
    excerpt?: string;
    salary_min?: number;
    status: 'draft' | 'active' | 'closed' | 'suspended';
    current_application?: JobApplication;
    package: 'basic' | 'standard' | 'featured';
    is_featured: boolean;
    featured_image?: string;
    featured_image_url?: string;
    featured_image_id?: number;
    views_count: number;
    applications_count: number;
    expires_at: string;
    created_at: string;
    employer?: {
        id: number;
        name: string;
        email?: string; // Added email
        company_name: string;
        avatar?: string;
        role?: string;
    };
    category?: {
        id: number;
        name: string;
        slug: string;
    };
    categories?: JobCategory[];
    benefits?: {
        id: number;
        name: string;
        slug: string;
        icon?: string;
    }[];
    skills?: string; // Comma-separated string
    screening_questions?: {
        question: string;
        type: 'text' | 'boolean' | 'numeric';
        is_required: boolean;
        ideal_answer?: string;
    }[];
    screening_criteria?: {
        must_have_skills?: string[];
        nice_to_have_skills?: string[];
        skills?: string[];
    };
    internal_notes?: string;
    match_score?: number;
    vetting_flags?: string[];
}

export interface JobCategory {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    jobs_count: number;
}

export interface JobApplication {
    id: number;
    job_id: number;
    applicant_id: number;
    cover_letter: string;
    status: 'pending' | 'reviewed' | 'shortlisted' | 'interviewed' | 'offered' | 'hired' | 'rejected' | 'withdrawn';
    expected_salary?: number;
    screening_score?: number;
    match_score?: number;
    vetting_score?: number;
    vetting_notes?: string[];
    viewed_at?: string;
    created_at: string;
    available_from?: string;
    cv_file?: string;
    resume_snapshot?: any; // Ideally strictly typed but any for now
    screening_answers?: any[];
    job?: Job;
    applicant?: {
        id: number;
        name: string;
        email: string;
        avatar?: string;
        profile?: {
            user_id: number;
            phone?: string;
            city?: string;
            state?: string;
            bio?: string;
        };
    };
    interview?: {
        id: number;
        scheduled_at: string;
        duration_minutes: number;
        type: 'phone' | 'video' | 'in-person';
        location: string;
        meeting_link?: string;
        notes?: string;
        status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
        feedback?: {
            rating: number;
            feedback: string;
            decision: string;
        };
    };
    resume?: any;
    employer_notes?: string;
    offered_salary?: number;
    commission_amount?: number;
    accepted_at?: string;
    signature_name?: string;
    contract_terms?: string;
}

export interface JobInvitation {
    id: number;
    job_id: number;
    employer_id: number;
    candidate_id: number;
    status: 'pending' | 'accepted' | 'rejected' | 'expired';
    message?: string;
    created_at: string;
    job?: Job;
    employer?: {
        id: number;
        name: string;
        company_name: string;
        avatar?: string;
    };
    candidate?: {
        id: number;
        name: string;
        email: string;
        avatar?: string;
    };
}

export interface JobPackage {
    id: string;
    name: string;
    price: number;
    duration_days: number;
    features: string[];
}

interface JobFilters {
    category?: string;
    job_type?: string;
    experience_level?: string;
    location?: string;
    salary_min?: number;
    search?: string;
    sort?: 'latest' | 'salary_high' | 'salary_low';
}

// Format salary helper
// Format salary helper
export const formatSalary = (min?: number | string, max?: number | string): string => {
    const toVal = (v: number | string | undefined) => {
        if (v === undefined || v === null || v === '') return undefined;
        return typeof v === 'string' ? parseFloat(v) : v;
    };

    const minVal = toVal(min);
    const maxVal = toVal(max);

    const format = (n: number) => {
        return '₦' + n.toLocaleString('en-US', {
            maximumFractionDigits: 0
        });
    };

    if (minVal !== undefined && maxVal !== undefined) {
        if (minVal === maxVal) return format(minVal);
        return `${format(minVal)} - ${format(maxVal)}`;
    } else if (minVal !== undefined) {
        return `From ${format(minVal)}`;
    } else if (maxVal !== undefined) {
        return `Up to ${format(maxVal)}`;
    }
    return 'Negotiable';
};

export function useJobs() {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
    const [recommendedJobs, setRecommendedJobs] = useState<Job[]>([]);
    const [savedJobs, setSavedJobs] = useState<Job[]>([]);
    const [categories, setCategories] = useState<JobCategory[]>([]);
    const [packages, setPackages] = useState<JobPackage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState<{
        current_page: number;
        last_page: number;
        total: number;
        per_page: number;
    } | null>(null);

    // Fetch jobs with filters
    const fetchJobs = useCallback(async (filters: JobFilters = {}, page = 1) => {
        setIsLoading(true);
        setError(null);

        try {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.append(key, String(value));
            });
            params.append('page', String(page));

            const { data } = await axios.get(`/jobs?${params.toString()}`);
            setJobs(data.data);
            setPagination({
                current_page: data.current_page,
                last_page: data.last_page,
                total: data.total,
                per_page: data.per_page
            });
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch jobs");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch featured jobs
    const fetchFeaturedJobs = useCallback(async () => {
        try {
            const { data } = await axios.get("/jobs/featured");
            setFeaturedJobs(data);
            return data;
        } catch (err) {
            console.error("Failed to fetch featured jobs", err);
            return [];
        }
    }, []);

    // Fetch recommended jobs
    const fetchRecommendedJobs = useCallback(async () => {
        setIsLoading(true);
        try {
            // Check if user is logged in before fetching
            const token = localStorage.getItem("auth_token");
            if (!token) {
                setRecommendedJobs([]);
                return [];
            }

            const { data } = await axios.get("/jobs/recommended");
            setRecommendedJobs(data);
            return data;
        } catch (err) {
            console.error("Failed to fetch recommended jobs", err);
            setRecommendedJobs([]);
            return [];
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch saved jobs
    const fetchSavedJobs = useCallback(async (page = 1) => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/jobs/saved?page=${page}`);
            setSavedJobs(data.data);
            setPagination({
                current_page: data.current_page,
                last_page: data.last_page,
                total: data.total,
                per_page: data.per_page
            });
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch saved jobs");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch categories
    const fetchCategories = useCallback(async () => {
        try {
            const { data } = await axios.get("/jobs/categories");
            setCategories(data);
            return data;
        } catch (err) {
            console.error("Failed to fetch categories", err);
            return [];
        }
    }, []);

    // Fetch packages
    const fetchPackages = useCallback(async () => {
        try {
            const { data } = await axios.get("/jobs/packages");
            setPackages(data.packages);
            return data.packages;
        } catch (err) {
            console.error("Failed to fetch packages", err);
            return [];
        }
    }, []);

    // Get single job
    const getJob = useCallback(async (identifier: string | number): Promise<Job | null> => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/jobs/${identifier}`);
            return data.job;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch job");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Create job (employer)
    const createJob = useCallback(async (jobData: Partial<Job> & { category_id: number; package: string }) => {
        setIsLoading(true);
        setError(null);

        try {
            const { data } = await axios.post("/jobs", jobData);
            return { success: true, job: data.job, transaction: data.transaction };
        } catch (err: any) {
            const message = err.response?.data?.message || "Failed to create job";
            setError(message);
            return { success: false, error: message, data: err.response?.data };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Update job
    const updateJob = useCallback(async (id: number, jobData: Partial<Job>) => {
        setIsLoading(true);
        try {
            const { data } = await axios.put(`/jobs/${id}`, jobData);
            return { success: true, job: data.job };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Close job
    const closeJob = useCallback(async (id: number) => {
        try {
            await axios.post(`/jobs/${id}/close`);
            return true;
        } catch (err) {
            return false;
        }
    }, []);

    // Delete job
    const deleteJob = useCallback(async (id: number) => {
        setIsLoading(true);
        try {
            await axios.delete(`/jobs/${id}`);
            return true;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to delete job");
            return false;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch employer's jobs
    const fetchMyJobs = useCallback(async (page = 1) => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/jobs/my-jobs?page=${page}`);
            setJobs(data.data);
            setPagination({
                current_page: data.current_page,
                last_page: data.last_page,
                total: data.total,
                per_page: data.per_page
            });
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch your jobs");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Apply for job
    const applyForJob = useCallback(async (jobId: number, application: {
        cover_letter: string;
        expected_salary?: number;
        available_from?: string;
        screening_answers?: { question: string; answer: any; type: string }[];
    }) => {
        setIsLoading(true);
        setError(null);

        try {
            const { data } = await axios.post(`/jobs/${jobId}/apply`, application);
            return { success: true, application: data.application };
        } catch (err: any) {
            const message = err.response?.data?.message || "Failed to apply";
            setError(message);
            return { success: false, error: message, action: err.response?.data?.action };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch my applications (candidate)
    const fetchMyApplications = useCallback(async (page = 1) => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/applications/my-applications?page=${page}`);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch applications");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch applications for a job (employer)
    const fetchJobApplications = useCallback(async (jobId: number, status?: string, page = 1) => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (status && status !== 'all') params.append('status', status);
            params.append('page', String(page));

            const { data } = await axios.get(`/jobs/${jobId}/applications?${params.toString()}`);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch job applications");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch ALL applications for all jobs (employer)
    const fetchAllJobApplications = useCallback(async (status?: string, page = 1) => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (status && status !== 'all') params.append('status', status);
            params.append('page', String(page));

            const { data } = await axios.get(`/applications/all?${params.toString()}`);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch all applications");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Get application details
    const getApplication = useCallback(async (id: number): Promise<{ application: JobApplication; match_breakdown?: any; is_redacted?: boolean } | null> => {
        try {
            const { data } = await axios.get(`/applications/${id}`);
            return data;
        } catch (err) {
            return null;
        }
    }, []);

    // Update application status (employer/admin)
    const updateApplicationStatus = useCallback(async (id: number, status: string, notes?: string, extraData?: any) => {
        try {
            const payload: any = { status, notes, ...extraData };
            const { data } = await axios.put(`/applications/${id}/status`, payload);
            return { success: true, application: data.application };
        } catch (err: any) {
            return { success: false, error: err.response?.data?.message };
        }
    }, []);

    // Withdraw application
    const withdrawApplication = useCallback(async (id: number) => {
        try {
            await axios.post(`/applications/${id}/withdraw`);
            return true;
        } catch (err) {
            return false;
        }
    }, []);

    // Invitations
    const fetchInvitations = useCallback(async (page = 1) => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/invitations?page=${page}`);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch invitations");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const acceptInvitation = useCallback(async (id: number) => {
        try {
            await axios.post(`/invitations/${id}/accept`);
            return true;
        } catch (err) {
            return false;
        }
    }, []);

    const rejectInvitation = useCallback(async (id: number) => {
        try {
            await axios.post(`/invitations/${id}/reject`);
            return true;
        } catch (err) {
            return false;
        }
    }, []);



    return {
        jobs,
        featuredJobs,
        recommendedJobs,
        savedJobs,
        categories,
        packages,
        isLoading,
        error,
        pagination,
        fetchJobs,
        fetchFeaturedJobs,
        fetchRecommendedJobs,
        fetchSavedJobs,
        fetchCategories,
        fetchPackages,
        getJob,
        createJob,
        updateJob,
        closeJob,
        deleteJob,
        fetchMyJobs,
        applyForJob,
        fetchMyApplications,
        fetchJobApplications,
        getApplication,
        updateApplicationStatus,
        withdrawApplication,
        fetchAllJobApplications,
        fetchInvitations,
        acceptInvitation,
        rejectInvitation,
        formatSalary,
    };
}
