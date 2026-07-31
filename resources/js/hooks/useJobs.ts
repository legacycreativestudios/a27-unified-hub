import { useState, useCallback } from "react";
import axios from "axios";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";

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
    education_level?: string;
    excerpt?: string;
    salary_min?: number;
    status: 'draft' | 'active' | 'closed' | 'suspended';
    current_application?: JobApplication;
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
        email?: string;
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
    skills?: string;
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
    confidence?: number;
    match_breakdown?: any;
    vetting_score?: number;
    vetting_notes?: string[];
    viewed_at?: string;
    created_at: string;
    available_from?: string;
    cv_file?: string;
    resume_snapshot?: any;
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
    has_applied?: boolean;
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
    per_page?: number;
}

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

export function useJob(identifier: string | number | undefined, options: { enabled?: boolean } = {}) {
    return useQuery({
        queryKey: ['job', String(identifier)],
        queryFn: async () => {
            if (!identifier) return null;
            const { data } = await axios.get(`/jobs/${identifier}`);
            return data.job as Job;
        },
        enabled: options.enabled !== false && !!identifier,
        staleTime: 5 * 60 * 1000,
    });
}

export function useJobs(options: { 
    enabled?: boolean;
    featuredEnabled?: boolean;
    categoriesEnabled?: boolean;
    recommendedEnabled?: boolean;
    initialFilters?: JobFilters;
    initialPage?: number;
} = {}) {
    const queryClient = useQueryClient();
    const [filters, setFilters] = useState<JobFilters>(options.initialFilters || {});
    const [page, setPage] = useState(options.initialPage || 1);

    const isEnabled = options.enabled !== false;

    // 1. Query: Main Jobs List
    const jobsQuery = useQuery({
        queryKey: ['jobs', filters, page],
        queryFn: async () => {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== '') {
                    params.append(key, String(value));
                }
            });
            params.append('page', String(page));
            const { data } = await axios.get(`/jobs?${params.toString()}`);
            return data;
        },
        staleTime: 2 * 60 * 1000,
        enabled: isEnabled,
        placeholderData: keepPreviousData,
    });

    // 2. Query: Featured Jobs
    const featuredQuery = useQuery({
        queryKey: ['jobs', 'featured'],
        queryFn: async () => {
            const { data } = await axios.get("/jobs/featured");
            return data;
        },
        staleTime: 10 * 60 * 1000,
        enabled: isEnabled && options.featuredEnabled !== false,
    });

    // 3. Query: Categories
    const categoriesQuery = useQuery({
        queryKey: ['jobs', 'categories'],
        queryFn: async () => {
            const { data } = await axios.get("/jobs/categories");
            return data;
        },
        staleTime: 60 * 60 * 1000,
        enabled: isEnabled && options.categoriesEnabled !== false,
    });

    // 4. Query: Single Job Prefetching
    const prefetchJobData = async (identifier: string | number) => {
        await queryClient.prefetchQuery({
            queryKey: ['job', String(identifier)],
            queryFn: async () => {
                const { data } = await axios.get(`/jobs/${identifier}`);
                return data.job;
            },
            staleTime: 5 * 60 * 1000,
        });
    };

    // 5. Query: Recommended Jobs
    const recommendedQuery = useQuery({
        queryKey: ['jobs', 'recommended'],
        queryFn: async () => {
            const token = localStorage.getItem("auth_token");
            if (!token) return [];
            const { data } = await axios.get("/jobs/recommended");
            return data;
        },
        staleTime: 15 * 60 * 1000,
        enabled: isEnabled && !!localStorage.getItem("auth_token") && options.recommendedEnabled !== false,
    });

    // 6. Query: Saved Jobs
    const [savedPage, setSavedPage] = useState(1);
    const savedJobsQuery = useQuery({
        queryKey: ['jobs', 'saved', savedPage],
        queryFn: async () => {
            const { data } = await axios.get(`/jobs/saved?page=${savedPage}`);
            return data;
        },
        staleTime: 5 * 60 * 1000,
        enabled: isEnabled && !!localStorage.getItem("auth_token"),
    });

    // Mutations
    const createMutation = useMutation({
        mutationFn: async (jobData: any) => {
            const { data } = await axios.post("/jobs", jobData);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
        }
    });

    const applyMutation = useMutation({
        mutationFn: async ({ jobId, application }: { jobId: number, application: any }) => {
            const { data } = await axios.post(`/jobs/${jobId}/apply`, application);
            return data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['job', String(variables.jobId)] });
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            await axios.delete(`/jobs/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
        }
    });

    const refetchJobs = jobsQuery.refetch;
    const refetchFeatured = featuredQuery.refetch;
    const refetchRecommended = recommendedQuery.refetch;
    const refetchSaved = savedJobsQuery.refetch;
    const categoriesData = categoriesQuery.data;

    // Handlers
    const fetchJobs = useCallback(async (newFilters: JobFilters = {}, newPage = 1) => {
        setFilters(newFilters);
        setPage(newPage);
        return refetchJobs();
    }, [refetchJobs]);

    const fetchFeaturedJobs = useCallback(() => refetchFeatured(), [refetchFeatured]);
    const fetchRecommendedJobs = useCallback(() => refetchRecommended(), [refetchRecommended]);
    const fetchCategories = useCallback(() => categoriesData || [], [categoriesData]);
    const fetchSavedJobs = useCallback((p: number) => { 
        setSavedPage(p); 
        return refetchSaved(); 
    }, [refetchSaved]);

    return {
        jobs: jobsQuery.data?.data || [],
        featuredJobs: featuredQuery.data || [],
        recommendedJobs: recommendedQuery.data || [],
        savedJobs: savedJobsQuery.data?.data || [],
        categories: categoriesQuery.data || [],
        isLoading: jobsQuery.isLoading || featuredQuery.isLoading || categoriesQuery.isLoading,
        isFetching: jobsQuery.isFetching,
        error: jobsQuery.error ? "Failed to fetch jobs" : null,
        pagination: jobsQuery.data ? {
            current_page: jobsQuery.data.current_page,
            last_page: jobsQuery.data.last_page,
            total: jobsQuery.data.total,
            per_page: jobsQuery.data.per_page
        } : null,
        fetchJobs,
        fetchFeaturedJobs,
        fetchRecommendedJobs,
        fetchSavedJobs,
        fetchCategories,
        fetchPackages: async () => {
            const { data } = await axios.get("/jobs/packages");
            return data.packages;
        },
        getJob: useCallback(async (identifier: string | number): Promise<Job | null> => {
            try {
                const { data } = await axios.get(`/jobs/${identifier}`);
                return data.job;
            } catch (err) {
                return null;
            }
        }, []),
        prefetchJobData,
        createJob: (d: any) => createMutation.mutateAsync(d),
        updateJob: async (id: number, d: any) => {
            const { data } = await axios.put(`/jobs/${id}`, d);
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
            return { success: true, job: data.job };
        },
        closeJob: async (id: number) => {
            await axios.post(`/jobs/${id}/close`);
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
            return true;
        },
        deleteJob: (id: number) => deleteMutation.mutateAsync(id),
        fetchMyJobs: async (p = 1) => {
            const { data } = await axios.get(`/jobs/my-jobs?page=${p}`);
            return data;
        },
        applyForJob: (jobId: number, application: any) => applyMutation.mutateAsync({ jobId, application }),
        fetchMyApplications: useCallback(async (p = 1) => {
            const { data } = await axios.get(`/applications/my-applications?page=${p}`);
            return data;
        }, []),
        fetchJobApplications: async (jobId: number, status?: string, p = 1) => {
            const params = new URLSearchParams();
            if (status && status !== 'all') params.append('status', status);
            params.append('page', String(p));
            const { data } = await axios.get(`/jobs/${jobId}/applications?${params.toString()}`);
            return data;
        },
        getApplication: useCallback(async (id: number) => {
            const { data } = await axios.get(`/applications/${id}`);
            return data;
        }, []),
        updateApplicationStatus: useCallback(async (id: number, status: string, notes?: string, extraData?: any) => {
            const { data } = await axios.put(`/applications/${id}/status`, { status, notes, ...extraData });
            return { success: true, application: data.application };
        }, []),
        withdrawApplication: useCallback(async (id: number) => {
            await axios.post(`/applications/${id}/withdraw`);
            return true;
        }, []),
        downloadApplicationPdf: useCallback(async (id: number, name: string) => {
            try {
                const { data } = await axios.get(`/applications/${id}/download-pdf`, {
                    responseType: 'blob'
                });
                const url = window.URL.createObjectURL(new Blob([data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `Evaluation_${name.replace(/\s+/g, '_')}.pdf`);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
                return true;
            } catch (err: any) {
                console.error("PDF Download Error:", err);
                if (err.response?.data instanceof Blob && err.response.data.type === 'application/json') {
                    const reader = new FileReader();
                    reader.onload = () => {
                        try {
                            const errorData = JSON.parse(reader.result as string);
                            alert(`PDF Generation Failed: ${errorData.message || 'Unknown error'}`);
                        } catch (e) {
                            alert("Failed to generate PDF. Please ensure all data is complete.");
                        }
                    };
                    reader.readAsText(err.response.data);
                } else {
                    alert("PDF Download Error: Please check server logs or clear view cache.");
                }
                return false;
            }
        }, []),
        fetchAllJobApplications: useCallback(async (status?: string, p = 1) => {
            const params = new URLSearchParams();
            if (status && status !== 'all') params.append('status', status);
            params.append('page', String(p));
            const { data } = await axios.get(`/applications/all?${params.toString()}`);
            return data;
        }, []),
        fetchInvitations: useCallback(async (p = 1) => {
            const { data } = await axios.get(`/invitations?page=${p}`);
            return data;
        }, []),
        acceptInvitation: useCallback(async (id: number) => {
            await axios.post(`/invitations/${id}/accept`);
            return true;
        }, []),
        rejectInvitation: useCallback(async (id: number) => {
            await axios.post(`/invitations/${id}/reject`);
            return true;
        }, []),
        formatSalary,
        setPage,
        setFilters,
        filters,
        page
    };
}
