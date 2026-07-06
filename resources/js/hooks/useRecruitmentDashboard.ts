import { useQuery } from "@tanstack/react-query";
import axios from "axios";

export interface CandidateStats {
    profile_completeness: number;
    missing_sections: string[];
    kpis: {
        applications_sent: number;
        interviews_scheduled: number;
        shortlisted: number;
        invitations_count: number;
    };
    recent_applications: any[];
    upcoming_interviews: any[];
    recent_invitations: any[];
    primary_resume: any;
    outstanding_fees: number;
}

export interface EmployerStats {
    kpis: {
        active_jobs: number;
        total_applications: number;
        interviews_scheduled: number;
        hired_candidates: number;
        safety_alerts: number;
    };
    queues: {
        jobs: any[];
        applications: any[];
        pending: any[];
        interviews: any[];
        safety: any[];
    };
    pipeline: {
        pending: number;
        reviewed: number;
        shortlisted: number;
        interviewed: number;
        hired: number;
        rejected: number;
    };
    trend: any[];
}

export const useCandidateStats = () => {
    return useQuery<CandidateStats>({
        queryKey: ["recruitment", "candidate", "stats"],
        queryFn: async () => {
            const response = await axios.get("/dashboard/candidate");
            return response.data;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};

export const useEmployerStats = (filters: { jobStatus: string; appStatus: string; search: string }) => {
    return useQuery<EmployerStats>({
        queryKey: ["recruitment", "employer", "stats", filters.jobStatus, filters.appStatus, filters.search],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (filters.jobStatus !== "all") params.append("job_status", filters.jobStatus);
            if (filters.appStatus !== "all") params.append("app_status", filters.appStatus);
            if (filters.search) params.append("search", filters.search);

            const response = await axios.get(`/dashboard/employer?${params.toString()}`);
            return response.data;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};

export const useRecommendedJobs = () => {
    return useQuery<any[]>({
        queryKey: ["jobs", "recommended"],
        queryFn: async () => {
            const response = await axios.get("/jobs/recommended");
            return response.data;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};

export const useAdminStats = () => {
    return useQuery<any>({
        queryKey: ["recruitment", "admin", "stats"],
        queryFn: async () => {
            const response = await axios.get("/dashboard/admin/recruitment/stats");
            return response.data;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};
