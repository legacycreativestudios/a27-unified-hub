import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";

import OnboardingBanner from "@/components/dashboard/OnboardingBanner";
import DashboardBanner from "@/components/dashboard/DashboardBanner";
import TimeGreeting from "@/components/dashboard/TimeGreeting";
import AdminStatsGrid from "@/components/dashboard/AdminStatsGrid";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { 
    Loader2, Clock,
    RotateCcw,
    Calendar, Filter,
    Eye, Edit, ChevronRight,
    Search, ShieldAlert, Plus
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { 
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

interface QueueItem {
    id: number;
    title?: string;
    applicant?: string;
    avatar?: string;
    job?: string;
    employer?: string;
    reason?: string;
    reporter?: string;
    created_at: string;
    scheduled_at?: string;
    is_featured?: boolean;
    status?: string;
    match_score?: number;
    screening_score?: number;
    admin_viewed_at?: string;
    employer_viewed_at?: string;
    description?: string;
}

interface StatsData {
    kpis: {
        active_jobs: number;
        total_applications: number;
        interviews_scheduled: number;
        hired_candidates: number;
        safety_alerts: number;
    };
    queues: {
        jobs: QueueItem[];
        applications: QueueItem[];
        pending: QueueItem[];
        interviews: QueueItem[];
        safety: QueueItem[];
    };
}

const RecruiterDashboard = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<StatsData | null>(null);
    const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "jobs");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [jobStatus, setJobStatus] = useState<string>("all");
    const [appStatus, setAppStatus] = useState<string>("all");

    const fetchData = async () => {
        try {
            const params = new URLSearchParams();
            if (jobStatus !== "all") params.append("job_status", jobStatus);
            if (appStatus !== "all") params.append("app_status", appStatus);
            if (searchTerm) params.append("search", searchTerm);
            
            const response = await axios.get(`/dashboard/employer?${params.toString()}`);
            setData(response.data);
        } catch (error) {
            console.error("Failed to fetch recruitment stats", error);
            toast.error("Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        setSelectedIds([]);

        // Sync tab to URL
        if (searchParams.get("tab") !== activeTab) {
            setSearchParams(prev => {
                const newParams = new URLSearchParams(prev);
                newParams.set("tab", activeTab);
                return newParams;
            }, { replace: true });
        }
    }, [activeTab, jobStatus, appStatus, searchTerm]);

    const handleTabChange = (value: string) => {
        setActiveTab(value);
        setSelectedIds([]);
    };

    const toggleSelection = (id: number) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleAll = () => {
        const currentQueue = data?.queues[activeTab as keyof typeof data.queues] || [];
        if (selectedIds.length === currentQueue.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(currentQueue.map(item => item.id));
        }
    };

    const handleAction = async (type: 'job' | 'app' | 'interview', ids: number[], actionName: string, status: string) => {
        try {
            if (ids.length === 1) {
                let endpoint = "";
                const method = "put";
                const payload = { status };

                if (type === 'job') {
                    endpoint = `/jobs/${ids[0]}/status`;
                } else if (type === 'app') {
                    endpoint = `/applications/${ids[0]}/status`;
                }

                await axios({ method, url: endpoint, data: payload });
            } else {
                if (type === 'job') {
                    await axios.post('/jobs/bulk', { job_ids: ids, action: 'status', status });
                } else if (type === 'app') {
                    await axios.post('/applications/bulk', { application_ids: ids, status });
                }
            }

            toast.success(`${actionName} completed`);
            fetchData();
            setSelectedIds([]);
        } catch (error) {
            toast.error(`Operation failed`);
        }
    };

    if (loading) {
        return (
            
                <div className="flex h-[80vh] items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            
        );
    }

    if (!data) return null;

    const getStatusIndicator = (status?: string) => {
        if (!status) return null;
        const variants: Record<string, string> = {
            active: "bg-emerald-500",
            pending: "bg-amber-500",
            closed: "bg-slate-500",
            rejected: "bg-rose-500",
            shortlisted: "bg-blue-500",
        };
        return (
            <div className="flex items-center gap-1.5 ml-1">
                <div className={cn("h-1.5 w-1.5 rounded-full shrink-0", variants[status] || "bg-muted")} />
                <span className="text-[10px] uppercase font-bold text-muted-foreground/70 tracking-tight">{status}</span>
            </div>
        );
    };

    const getScoreIndicator = (score?: number) => {
        if (score === undefined || score === null) return null;
        
        const colors: Record<string, string> = {
            high: "bg-emerald-500",
            medium: "bg-amber-500",
            low: "bg-rose-500",
        };

        let type = "low";
        if (score >= 80) type = "high";
        else if (score >= 50) type = "medium";

        return (
            <div className="flex items-center gap-1 ml-1 bg-muted/30 px-1.5 py-0.5 rounded-full border border-muted/20 shrink-0">
                <div className={cn("h-1 w-1 rounded-full", colors[type])} />
                <span className="text-[10px] font-black tracking-tight">{Math.round(score)}%</span>
            </div>
        );
    };

    return (
        <>
            <div className="px-4 pt-4 md:px-8 lg:px-10 space-y-8 max-w-7xl mx-auto pb-32">
                {/* Sticky Post New Job Button */}
            <div className="fixed bottom-24 lg:bottom-10 right-6 z-40">
                <Button 
                    size="lg" 
                    onClick={() => navigate("/dashboard/recruitment/jobs/new")}
                    className="rounded-full shadow-2xl hover:shadow-xl transition-all hover:-translate-y-1 bg-primary text-primary-foreground gap-2 px-6 h-14"
                >
                    <Plus className="w-5 h-5" />
                    <span className="hidden sm:inline font-semibold tracking-wide">Post New Job</span>
                    <span className="sm:hidden font-semibold tracking-wide">Post</span>
                </Button>
            </div>
                {/* 1. Welcome Greeting */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <TimeGreeting />
                </motion.div>

                {/* 2. Hero Banner */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <DashboardBanner />
                </motion.div>

                {/* 3. Onboarding (If incomplete) */}
                <OnboardingBanner />



                {/* Platform Overview (Top Stats) */}
                <section className="space-y-4 pt-4">
                    <h2 className="text-lg font-semibold tracking-tight">Platform Overview</h2>
                    <AdminStatsGrid stats={[
                        { label: 'Active Jobs', value: data.kpis.active_jobs, icon: 'briefcase', color: 'blue', href: '?tab=jobs' },
                        { label: 'Applications', value: data.kpis.total_applications, icon: 'users', color: 'purple', href: '?tab=applications' },
                        { label: 'Interviews', value: data.kpis.interviews_scheduled, icon: 'clock', color: 'gold', href: '/dashboard/recruitment/employer/interviews' },
                        { label: 'Hired', value: data.kpis.hired_candidates, icon: 'sparkles', color: 'green', href: '?tab=applications' },
                        { label: 'Safety Alerts', value: data.kpis.safety_alerts || 0, icon: 'check-square', color: 'red', href: '?tab=jobs' }
                    ]} />
                </section>

            </div>
        </>
    );
};

export default RecruiterDashboard;
