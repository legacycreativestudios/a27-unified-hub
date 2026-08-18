import { useState, useEffect } from "react";
import axios from "axios";

import { useAuth } from "@/contexts/AuthContext";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
    ShieldAlert,
    Loader2, Clock, Star,
    RotateCcw, CheckCircle, XCircle,
    ChevronRight, Search, Plus, Palette
} from "lucide-react";
import { JobFlierDialog } from "@/components/recruitment/JobFlierDialog";
import DataTablePagination from "@/components/dashboard/DataTablePagination";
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
import { useNavigate, useSearchParams } from "react-router-dom";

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
    is_internal?: boolean;
    is_manageable?: boolean;
    status?: string;
    match_score?: number;
    screening_score?: number;
    admin_viewed_at?: string;
    employer_viewed_at?: string;
}

interface PaginatedQueue {
    data: QueueItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    from: number;
    to: number;
    total: number;
}

interface StatsData {
    summary: {
        pending_jobs: number;
        vetting_needed: number;
        safety_alerts: number;
        total_active: number;
    };
    kpis?: any;
    pipeline?: any[];
    trends?: any[];
    top_employers?: any[];
    activities?: any[];
    queues: {
        jobs?: PaginatedQueue | QueueItem[];
        applications?: PaginatedQueue | QueueItem[];
        pending?: QueueItem[];
        safety?: QueueItem[];
    };
}

const AdminJobsPage = () => {
    const { isAdmin, isStaff } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [executing, setExecuting] = useState<number[]>([]);
    const [data, setData] = useState<StatsData | null>(null);
    const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "jobs");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [jobStatus, setJobStatus] = useState<string>("all");
    const [appStatus, setAppStatus] = useState<string>("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [dataScope, setDataScope] = useState<string>("all");
    const [jobType] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage] = useState(20);
    const [recalculating, setRecalculating] = useState(false);
    const [flierJob, setFlierJob] = useState<any>(null);

    const fetchData = async (forceQueue?: string) => {
        try {
            const params = new URLSearchParams();
            if (jobStatus !== "all") params.append("job_status", jobStatus);
            if (appStatus !== "all") params.append("app_status", appStatus);
            if (searchTerm) params.append("search", searchTerm);
            if (dataScope !== "all") params.append("scope", dataScope);
            if (jobType !== "all") params.append("job_type", jobType);
            params.append("paginate", "true");
            params.append("page", currentPage.toString());
            params.append("per_page", perPage.toString());

            // Lazy load specific queue
            const queueToFetch = forceQueue || activeTab;
            params.append("queue", queueToFetch);

            const response = await axios.get(`/dashboard/admin/recruitment/stats?${params.toString()}`);

            setData(prev => {
                if (!prev) return response.data;
                return {
                    ...response.data,
                    queues: {
                        ...prev.queues,
                        ...response.data.queues
                    }
                };
            });
        } catch {
            console.error("Failed to fetch recruitment stats");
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
    }, [activeTab, jobStatus, appStatus, dataScope, jobType]);

    // Simple debounce for search
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchData();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm, currentPage, perPage]);

    const handleTabChange = (value: string) => {
        setActiveTab(value);
        setSelectedIds([]);
        setCurrentPage(1);
    };

    const toggleSelection = (id: number) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleAll = () => {
        const queueData = data?.queues[activeTab as keyof typeof data.queues];
        if (!queueData) return;

        const items = Array.isArray(queueData) ? queueData : queueData.data;

        if (selectedIds.length === items.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(items.map(item => item.id));
        }
    };

    const isSelectionManageable = () => {
        if (selectedIds.length === 0) return true;
        const queueData = data?.queues[activeTab as keyof typeof data.queues];
        if (!queueData) return true;

        const items = Array.isArray(queueData) ? queueData : queueData.data;
        const selectedItems = items.filter(item => selectedIds.includes(item.id));

        if (activeTab === "applications") {
            return selectedItems.every(item => item.is_manageable);
        }
        return true;
    };

    const handleAction = async (type: 'job' | 'app' | 'report' | 'feature', ids: number[], actionName: string, status: string) => {
        setExecuting(prev => [...prev, ...ids]);
        try {
            if (ids.length === 1) {
                let endpoint = "";
                let method = "put";
                let payload = { status };

                if (type === 'job') {
                    endpoint = `/admin/jobs/${ids[0]}/status`;
                } else if (type === 'app') {
                    endpoint = `/applications/${ids[0]}/status`;
                } else if (type === 'report') {
                    endpoint = `/admin/jobs/reports/${ids[0]}/resolve`;
                    payload = { status: 'resolved' };
                } else if (type === 'feature') {
                    endpoint = `/admin/jobs/${ids[0]}/toggle-featured`;
                    method = "post";
                }

                await axios({ method, url: endpoint, data: payload });
            } else {
                if (type === 'job') {
                    await axios.put('/admin/jobs/bulk-status', { job_ids: ids, status });
                } else if (type === 'app') {
                    await axios.post('/applications/bulk', { application_ids: ids, status });
                }
            }

            toast.success(`${actionName} completed`);
            fetchData();
            setSelectedIds([]);
        } catch (error) {
            toast.error(`Operation failed`);
        } finally {
            setExecuting(prev => prev.filter(id => !ids.includes(id)));
        }
    };

    const handleRecalculateScores = async () => {
        setRecalculating(true);
        try {
            const response = await axios.post("/admin/recruitment/recalculate-scores");
            toast.success(response?.data?.message || "Recalculation started");
            fetchData();
        } catch (error: any) {
            const errorMsg = error.response?.data?.message || "Failed to start recalculation";
            toast.error(errorMsg);
        } finally {
            setRecalculating(false);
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

    const getStatusIndicator = (status?: string) => {
        if (!status) return null;
        const variants: Record<string, string> = {
            active: "bg-emerald-500",
            pending: "bg-amber-500",
            closed: "bg-slate-500",
            rejected: "bg-rose-500",
            shortlisted: "bg-blue-500",
            interviewed: "bg-purple-500"
        };
        return (
            <div className="flex items-center gap-2">
                <div className={cn("h-2 w-2 rounded-full shrink-0", variants[status] || "bg-muted")} />
                <span className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-tight leading-none">{status}</span>
            </div>
        );
    };

    const getInternalBadge = (isInternal?: boolean) => {
        if (!isInternal) return null;
        return (
            <Badge variant="outline" className="text-[9px] uppercase font-black px-1 py-0 bg-indigo-50 text-indigo-600 border-indigo-100 shrink-0">
                Internal
            </Badge>
        );
    };

    return (
        <div className="px-4 pt-4 md:px-8 lg:px-10 space-y-8 max-w-7xl mx-auto pb-32">
            
            {/* Sticky Post New Job Button */}
            {(isAdmin || isStaff) && (
                <div className="fixed bottom-24 lg:bottom-10 right-6 z-40">
                    <Button 
                        size="lg" 
                        onClick={() => navigate("/dashboard/admin/jobs/new")}
                        className="rounded-full shadow-2xl hover:shadow-xl transition-all hover:-translate-y-1 bg-primary text-primary-foreground gap-2 px-6 h-14"
                    >
                        <Plus className="w-5 h-5" />
                        <span className="hidden sm:inline font-semibold tracking-wide">Post New Job</span>
                        <span className="sm:hidden font-semibold tracking-wide">Post</span>
                    </Button>
                </div>
            )}
            



            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full space-y-4">
                {/* Pill-style Search & Configuration Row */}
                <div className="flex flex-col lg:flex-row items-center gap-4">
                    <div className="relative flex-1 w-full max-w-2xl group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                        <Input
                            placeholder="Search jobs or candidates..."
                            className="h-12 pl-12 pr-4 border-none rounded-full bg-card shadow-sm hover:shadow-md focus-visible:shadow-md focus-visible:ring-1 focus-visible:ring-primary/20 transition-all font-normal text-sm"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                    </div>
                    <div className="flex items-center gap-4 w-full lg:w-auto lg:ml-auto">
                        <Tabs value={dataScope} onValueChange={setDataScope} className="w-full lg:w-auto">
                            <TabsList className="h-10 bg-muted/60 p-1 rounded-full border border-border">
                                <TabsTrigger value="all" className="rounded-full text-xs font-medium px-4 py-1.5 transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">All</TabsTrigger>
                                <TabsTrigger value="platform" className="rounded-full text-xs font-medium px-4 py-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">Platform</TabsTrigger>
                                <TabsTrigger value="external" className="rounded-full text-xs font-medium px-4 py-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">External</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>
                </div>

                {/* Modern Navigation Tabs Row */}
                <div className="border-b border-border/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 lg:pb-0">
                    <div className="w-full overflow-x-auto [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border/60 [&::-webkit-scrollbar-thumb]:rounded-full pb-1.5">
                        <TabsList className="bg-transparent border-0 rounded-none justify-start h-11 p-0 gap-6 flex-nowrap min-w-max">
                            <TabsTrigger
                                value="jobs"
                                className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent px-0 font-medium text-sm text-muted-foreground data-[state=active]:text-foreground transition-all flex items-center gap-2 whitespace-nowrap"
                            >
                                Manage jobs
                                {data.summary.total_active > 0 && (
                                    <span className="flex-shrink-0 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs px-2 py-0.5 rounded-full font-medium">
                                        {data.summary.total_active}
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger
                                value="applications"
                                className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent px-0 font-medium text-sm text-muted-foreground data-[state=active]:text-foreground transition-all flex items-center gap-2 whitespace-nowrap"
                            >
                                Job applications
                                {data.summary.vetting_needed > 0 && (
                                    <span className="flex-shrink-0 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs px-2 py-0.5 rounded-full font-medium">
                                        {data.summary.vetting_needed}
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger
                                value="pending"
                                className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent px-0 font-medium text-sm text-muted-foreground data-[state=active]:text-foreground transition-all flex items-center gap-2 whitespace-nowrap"
                            >
                                Pending approvals
                                {data.summary.pending_jobs > 0 && (
                                    <span className="flex-shrink-0 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs px-2 py-0.5 rounded-full font-medium">
                                        {data.summary.pending_jobs}
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger
                                value="safety"
                                className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent px-0 font-medium text-sm text-muted-foreground data-[state=active]:text-foreground transition-all flex items-center gap-2 whitespace-nowrap"
                            >
                                Safety
                                {data.summary.safety_alerts > 0 && (
                                    <span className="flex-shrink-0 bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                                        {data.summary.safety_alerts}
                                    </span>
                                )}
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <div className="w-full lg:w-auto flex items-center gap-4 shrink-0 pb-1 lg:pb-0">
                        {activeTab === 'jobs' && (
                            <Select value={jobStatus} onValueChange={setJobStatus}>
                                <SelectTrigger className="h-9 w-full lg:w-[130px] rounded-full border-border bg-card text-xs font-medium px-3 transition-all hover:bg-accent">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-border">
                                    <SelectItem value="all">All listings</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="closed">Closed</SelectItem>
                                    <SelectItem value="suspended">Suspended</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                        {activeTab === 'applications' && (
                            <Select value={appStatus} onValueChange={setAppStatus}>
                                <SelectTrigger className="h-9 w-full lg:w-[140px] rounded-full border-border bg-card text-xs font-medium px-3 transition-all hover:bg-accent">
                                    <SelectValue placeholder="All Stages" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-border">
                                    <SelectItem value="all" className="text-xs">All Stages</SelectItem>
                                    <SelectItem value="pending" className="text-xs">Pending</SelectItem>
                                    <SelectItem value="reviewed" className="text-xs">Reviewed</SelectItem>
                                    <SelectItem value="shortlisted" className="text-xs">Shortlisted</SelectItem>
                                    <SelectItem value="interviewed" className="text-xs">Interviewed</SelectItem>
                                    <SelectItem value="offered" className="text-xs">Offered</SelectItem>
                                    <SelectItem value="hired" className="text-xs">Hired</SelectItem>
                                    <SelectItem value="rejected" className="text-xs">Rejected</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                        {isAdmin && (
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={handleRecalculateScores}
                                disabled={recalculating}
                                className="h-9 rounded-full px-4 text-xs font-semibold border-amber-200 bg-amber-50 hover:bg-amber-100 hover:text-amber-800 text-amber-700 gap-1.5 transition-all shadow-sm hover:shadow"
                            >
                                {recalculating ? (
                                    <>
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        Recalculating...
                                    </>
                                ) : (
                                    <>
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        Recalculate Scores
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </div>

                <TabsContent value="jobs" className="space-y-0 outline-none">
                    {(() => {
                        const queue = data.queues.jobs;
                        if (!queue) return null;
                        const items = Array.isArray(queue) ? queue : queue.data;
                        if (items.length === 0 || selectedIds.length === 0) return null;
                        return (
                            <div className="flex items-center justify-between gap-4 py-3 px-4 md:px-8 border-b border-muted/10 bg-muted/[0.02] animate-in slide-in-from-top-2 duration-300">
                                <div className="flex items-center gap-4">
                                    <Checkbox checked={selectedIds.length === items.length} onCheckedChange={toggleAll} className="rounded-none h-4 w-4 border-orange-500/20" />
                                    <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">SELECT ALL ({items.length})</span>
                                </div>
                                <div className="flex items-center gap-2">
                                     <span className="text-[10px] font-bold text-muted-foreground italic uppercase opacity-40">Bulk Actions Available</span>
                                </div>
                            </div>
                        );
                    })()}
                    {(() => {
                        const queue = data.queues.jobs;
                        if (!queue) return <div className="py-40 flex justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary/10" /></div>;

                        const items = Array.isArray(queue) ? queue : queue.data;

                        if (items.length === 0) {
                            return <div className="py-40 text-center text-muted-foreground italic text-xs tracking-widest uppercase opacity-30">Analytical deadlock - No jobs found</div>;
                        }

                        return (
                            <>
                                {items.map(job => (
                                    <div key={job.id}
                                        className={cn(
                                            "group flex items-center justify-between py-4 px-4 md:px-8 border-b border-muted/10 transition-all gap-2 md:gap-4 cursor-pointer hover:bg-muted/5 relative",
                                            selectedIds.includes(job.id) && "bg-orange-500/[0.04]"
                                        )}
                                        onClick={() => navigate(`/dashboard/admin/jobs/${job.id}`)}
                                    >
                                        <div className="flex items-center gap-3 md:gap-6 flex-1 min-w-0">
                                            <div 
                                                onClick={(e) => { e.stopPropagation(); toggleSelection(job.id); }}
                                                className={cn(
                                                    "h-5 w-5 rounded-full border-2 border-orange-500/30 flex items-center justify-center transition-all",
                                                    selectedIds.includes(job.id) ? "bg-orange-500 border-orange-500" : "hover:border-orange-500"
                                                )}
                                            >
                                                {selectedIds.includes(job.id) && <div className="h-2 w-2 rounded-full bg-white transition-all scale-100" />}
                                            </div>
                                            <div className="space-y-0.5 min-w-0 flex-1">
                                                <div className="flex items-center gap-2 md:gap-3 min-w-0 w-full overflow-hidden">
                                                    <h3 className="font-bold text-sm md:text-lg tracking-tight truncate text-foreground">{job.title}</h3>
                                                    {getInternalBadge(job.is_internal)}
                                                </div>
                                                <div className="flex items-center gap-2 md:gap-4 text-[10px] md:text-sm text-muted-foreground font-medium">
                                                    <span className="truncate max-w-[80px] md:max-w-[150px]">{job.employer}</span>
                                                    <span className="h-1 w-1 rounded-full bg-muted-foreground/30 shrink-0" />
                                                    <span className="shrink-0">{job.created_at}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 md:gap-6 shrink-0" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center gap-2 md:gap-4">
                                                <div className="scale-75 md:scale-100 origin-right">
                                                    {getStatusIndicator(job.status)}
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    title="Generate Marketing Flier"
                                                    className="h-8 w-8 md:h-10 md:w-10 rounded-full transition-all bg-muted/20 text-muted-foreground/50 hover:text-primary hover:bg-primary/10"
                                                    onClick={() => setFlierJob(job)}
                                                >
                                                    <Palette className="h-3.5 w-3.5 md:h-4 md:w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className={cn("h-8 w-8 md:h-10 md:w-10 rounded-full transition-all bg-muted/20", job.is_featured ? "text-orange-500 bg-orange-500/10 shadow-sm" : "text-muted-foreground/30 hover:text-orange-500 hover:bg-orange-500/5")}
                                                    onClick={() => handleAction('feature', [job.id], 'Priority Update', 'feature')}
                                                    disabled={executing.includes(job.id)}
                                                >
                                                    <Star className={cn("h-3.5 w-3.5 md:h-4 md:w-4", job.is_featured && "fill-current")} />
                                                </Button>
                                            </div>
                                            <ChevronRight className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground/20 group-hover:text-foreground transition-colors hidden sm:block" />
                                        </div>
                                    </div>
                                ))}
                                {!Array.isArray(queue) && queue.last_page > 1 && (
                                    <div className="py-10 border-t border-muted/10 bg-muted/[0.01]">
                                        <DataTablePagination
                                            total={queue.total}
                                            from={queue.from}
                                            to={queue.to}
                                            currentPage={currentPage}
                                            lastPage={queue.last_page}
                                            perPage={queue.per_page}
                                            onPageChange={setCurrentPage}
                                            onPerPageChange={() => { }}
                                        />
                                    </div>
                                )}
                            </>
                        );
                    })()}
                </TabsContent>

                <TabsContent value="applications" className="space-y-0 outline-none">
                    {(() => {
                        const queue = data.queues.applications;
                        if (!queue) return null;
                        const items = Array.isArray(queue) ? queue : queue.data;
                        if (items.length === 0 || selectedIds.length === 0) return null;
                        return (
                            <div className="flex items-center justify-between gap-4 py-4 px-4 md:px-8 border-b border-muted/10 bg-orange-500/[0.03] animate-in slide-in-from-top-2 duration-300">
                                <div className="flex items-center gap-6">
                                    <div 
                                        onClick={toggleAll}
                                        className={cn(
                                            "h-5 w-5 rounded-full border-2 border-orange-500/30 flex items-center justify-center cursor-pointer transition-all",
                                            selectedIds.length === items.length ? "bg-orange-500 border-orange-500" : "hover:border-orange-500"
                                        )}
                                    >
                                        {selectedIds.length === items.length && <div className="h-2 w-2 rounded-full bg-white transition-all scale-100" />}
                                    </div>
                                    <span className="text-xs font-bold text-orange-500 uppercase tracking-widest">SELECT ALL ({items.length})</span>
                                </div>
                                <div className="flex items-center gap-2">
                                     <span className="text-[10px] font-bold text-muted-foreground italic uppercase opacity-40 italic">Bulk Dispatch Available</span>
                                </div>
                            </div>
                        );
                    })()}
                    {(() => {
                        const queue = data.queues.applications;
                        if (!queue) return <div className="py-40 flex justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary/10" /></div>;

                        const items = Array.isArray(queue) ? queue : queue.data;

                        if (items.length === 0) {
                            return <div className="py-40 text-center text-muted-foreground italic text-xs tracking-widest uppercase opacity-30">Analytical deadlock - No applications found</div>;
                        }

                        return (
                            <>
                                <div className="flex items-center justify-between gap-4 py-3 px-4 md:px-8 border-b border-muted/10 font-black text-[9px] text-muted-foreground/40 uppercase tracking-widest bg-muted/5">
                                    <div className="flex-1 pl-16">Candidate</div>
                                    <div className="w-48 text-right pr-12">Status</div>
                                </div>
                                {items.map(app => (
                                    <div key={app.id}
                                        className={cn(
                                            "group flex items-center justify-between py-4 px-4 md:px-8 border-b border-muted/10 transition-all gap-4 cursor-pointer hover:bg-muted/5 relative",
                                            selectedIds.includes(app.id) && "bg-orange-500/[0.04]"
                                        )}
                                        onClick={() => navigate(`/dashboard/admin/jobs/applications/${app.id}`)}
                                    >
                                        <div className="flex items-center gap-3 md:gap-6 flex-1 min-w-0 mr-2">
                                            <div 
                                                onClick={(e) => { e.stopPropagation(); toggleSelection(app.id); }}
                                                className={cn(
                                                    "h-5 w-5 rounded-full border-2 border-orange-500/30 flex items-center justify-center transition-all shrink-0",
                                                    selectedIds.includes(app.id) ? "bg-orange-500 border-orange-500" : "hover:border-orange-500"
                                                )}
                                            >
                                                {selectedIds.includes(app.id) && <div className="h-2 w-2 rounded-full bg-white transition-all scale-100" />}
                                            </div>

                                            <div className="space-y-0.5 min-w-0 flex-1 overflow-hidden">
                                                <div className="flex items-center gap-2 min-w-0 w-full overflow-hidden">
                                                    <h3 className="font-bold text-base md:text-lg tracking-tight truncate text-foreground">{app.applicant}</h3>
                                                    {getScoreIndicator(app.match_score)}
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] md:text-sm text-muted-foreground font-medium truncate">
                                                    <span className="text-orange-500 font-bold truncate max-w-[80px] md:max-w-[200px] shrink-0 cursor-pointer">{app.job}</span>
                                                    <span className="h-1 w-1 rounded-full bg-muted-foreground/30 shrink-0" />
                                                    <span className="truncate opacity-60 italic">{app.created_at}</span>
                                                    {!app.admin_viewed_at && (
                                                        <span title="Unread" className="ml-auto shrink-0">
                                                            <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]" />
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 md:gap-10 shrink-0 ml-auto">
                                            <div className="flex flex-col items-end shrink-0">
                                               {getStatusIndicator(app.status)}
                                            </div>
                                            <ChevronRight className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground/20 group-hover:text-foreground transition-colors shrink-0" />
                                        </div>
                                    </div>
                                ))}
                                {!Array.isArray(queue) && queue.last_page > 1 && (
                                    <div className="py-10 border-t border-muted/10 bg-muted/[0.01]">
                                        <DataTablePagination
                                            total={queue.total}
                                            from={queue.from}
                                            to={queue.to}
                                            currentPage={currentPage}
                                            lastPage={queue.last_page}
                                            perPage={queue.per_page}
                                            onPageChange={setCurrentPage}
                                            onPerPageChange={() => { }}
                                        />
                                    </div>
                                )}
                            </>
                        );
                    })()}
                </TabsContent>

                <TabsContent value="pending" className="space-y-0 outline-none">
                    {data.queues.pending && data.queues.pending.length > 0 && selectedIds.length > 0 && (
                        <div className="flex items-center justify-between gap-4 py-6 px-4 md:px-8 border-b border-muted/10 bg-muted/5 animate-in slide-in-from-top-2 duration-300">
                            <div className="flex items-center gap-6">
                                <div 
                                    onClick={toggleAll}
                                    className={cn(
                                        "h-5 w-5 rounded-full border-2 border-orange-500/30 flex items-center justify-center cursor-pointer transition-all",
                                        selectedIds.length === data.queues.pending.length ? "bg-orange-500 border-orange-500" : "hover:border-orange-500"
                                    )}
                                >
                                    {selectedIds.length === data.queues.pending.length && <div className="h-2 w-2 rounded-full bg-white transition-all scale-100" />}
                                </div>
                                <span className="text-xs font-bold text-orange-500 uppercase tracking-widest">Internal Moderation Queue</span>
                            </div>
                            <div className="flex items-center gap-4 ml-auto">
                                <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest">{data.queues.pending?.length || 0} Priority Tasks</span>
                            </div>
                        </div>
                    )}
                    {!data.queues.pending ? (
                        <div className="py-40 flex justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary/10" /></div>
                    ) : data.queues.pending.length === 0 ? (
                        <div className="py-40 text-center text-muted-foreground italic text-xs tracking-widest uppercase opacity-30">Moderation clear - No jobs awaiting approval</div>
                    ) : (
                        data.queues.pending.map(job => (
                            <div key={job.id}
                                className={cn(
                                    "group flex items-center justify-between py-6 px-4 md:px-8 border-b border-muted/10 transition-all gap-4 cursor-pointer hover:bg-muted/5 relative",
                                    selectedIds.includes(job.id) && "bg-orange-500/[0.02]"
                                )}
                                onClick={() => navigate(`/dashboard/admin/jobs/${job.id}`)}
                            >
                                <div className="flex items-center gap-6 flex-1 min-w-0">
                                    <div 
                                        onClick={(e) => { e.stopPropagation(); toggleSelection(job.id); }}
                                        className={cn(
                                            "h-5 w-5 rounded-full border-2 border-orange-500/30 flex items-center justify-center transition-all",
                                            selectedIds.includes(job.id) ? "bg-orange-500 border-orange-500" : "hover:border-orange-500"
                                        )}
                                    >
                                        {selectedIds.includes(job.id) && <div className="h-2 w-2 rounded-full bg-white transition-all scale-100" />}
                                    </div>
                                    <div className="space-y-0.5 min-w-0 flex-1">
                                        <div className="flex items-center gap-3 min-w-0 w-full overflow-hidden">
                                            <h3 className="font-bold text-lg tracking-tight truncate text-foreground">{job.title}</h3>
                                            {getInternalBadge(job.is_internal)}
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
                                            <span className="text-foreground">{job.employer}</span>
                                            <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                                            <span>{job.created_at}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 shrink-0" onClick={(e) => e.stopPropagation()}>
                                    <div className="flex items-center gap-2">
                                        {getStatusIndicator('pending')}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-10 w-10 rounded-full text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/10 transition-all"
                                            onClick={() => handleAction('job', [job.id], 'Approval', 'active')}
                                            disabled={executing.includes(job.id)}
                                        >
                                            <CheckCircle className="h-5 w-5" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-10 w-10 rounded-full text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 transition-all"
                                            onClick={() => handleAction('job', [job.id], 'Rejection', 'rejected')}
                                            disabled={executing.includes(job.id)}
                                        >
                                            <XCircle className="h-5 w-5" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </TabsContent>

                <TabsContent value="safety" className="space-y-0 outline-none">
                    <div className="flex items-center justify-between gap-4 py-6 px-4 md:px-8 border-b border-muted/10 bg-rose-500/5">
                        <div className="flex items-center gap-4">
                            <span className="text-xs font-bold text-rose-500 uppercase tracking-widest">System Integrity Audit</span>
                        </div>
                        <div className="flex items-center gap-4 ml-auto">
                            <span className="text-[10px] font-bold text-rose-500/50 uppercase tracking-widest">{data.queues.safety?.length || 0} Open Violations</span>
                        </div>
                    </div>
                    {!data.queues.safety ? (
                        <div className="py-40 flex justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary/10" /></div>
                    ) : data.queues.safety.length === 0 ? (
                        <div className="py-40 text-center text-rose-400 italic text-xs tracking-widest uppercase opacity-30">System integrity clear - No violations found</div>
                    ) : (
                        data.queues.safety.map(report => (
                            <div key={report.id} className="group flex flex-col md:flex-row md:items-center justify-between py-3 px-4 md:px-8 border-b border-rose-500/10 last:border-0 hover:bg-rose-500/[0.02] transition-colors gap-6">
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-3">
                                        <ShieldAlert className="h-5 w-5 text-rose-500" />
                                        <h3 className="font-bold text-lg text-rose-600 uppercase tracking-tight italic">{report.reason}</h3>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground/60 font-medium">
                                        <span className="text-foreground font-bold">{report.job}</span>
                                        <span className="h-1 w-1 rounded-full bg-muted-foreground/20" />
                                        <span>Reported by {report.reporter}</span>
                                        <span className="h-1 w-1 rounded-full bg-muted-foreground/20" />
                                        <span className="flex items-center gap-1.5 leading-none">
                                            <Clock size={14} />
                                            {report.created_at}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-12 px-10 font-bold text-xs uppercase tracking-widest text-rose-500 border border-rose-500/20 rounded-xl hover:bg-rose-500/10 transition-all w-full md:w-auto"
                                        onClick={() => handleAction('report', [report.id], 'Resolution', 'resolved')}
                                        disabled={executing.includes(report.id)}
                                    >
                                        Dismiss violation
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </TabsContent>
            </Tabs>

            {selectedIds.length > 0 && (
                <div className="fixed bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-8 duration-500 w-[calc(100%-1rem)] md:w-auto">
                    <div className="bg-slate-950/90 border border-white/10 text-white rounded-2xl md:rounded-full px-5 md:px-8 py-3 md:py-4 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] backdrop-blur-3xl flex flex-col md:flex-row items-center gap-4 md:gap-8 max-w-3xl mx-auto">
                        <div className="flex items-center justify-between w-full md:w-auto md:pr-8 md:border-r border-white/5">
                            <div className="flex items-center gap-4">
                                <div className="h-3 w-3 rounded-full bg-orange-500 animate-pulse shadow-[0_0_15px_rgba(249,115,22,0.5)]" />
                                <div className="flex flex-col">
                                    <span className="text-2xl font-bold tracking-tighter leading-none">{selectedIds.length}</span>
                                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] opacity-40">Selected</span>
                                </div>
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8 text-white/40 hover:text-white rounded-full md:hidden"
                                    onClick={() => setSelectedIds([])}
                                >
                                    <RotateCcw className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        <div className="flex-1 flex flex-wrap items-center gap-4 w-full md:w-auto justify-center">
                            {(activeTab === "pending" || activeTab === "jobs") && (
                                <>
                                    {activeTab === "pending" ? (
                                        <Button
                                            variant="ghost"
                                            className="h-10 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white font-bold px-8 rounded-full transition-all uppercase text-[10px] tracking-widest border border-emerald-500/20"
                                            onClick={() => handleAction('job', selectedIds, 'Bulk Approval', 'active')}
                                        >
                                            Approve Selection
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="ghost"
                                            className="h-10 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white font-bold px-8 rounded-full transition-all uppercase text-[10px] tracking-widest border border-rose-500/20"
                                            onClick={() => handleAction('job', selectedIds, 'Bulk Closure', 'closed')}
                                        >
                                            Close Selection
                                        </Button>
                                    )}
                                </>
                            )}

                            {activeTab === "applications" && (
                                <>
                                    <Button
                                        variant="ghost"
                                        className="h-10 bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-white font-bold px-8 rounded-full transition-all uppercase text-[10px] tracking-widest border border-blue-500/20 disabled:opacity-20"
                                        onClick={() => handleAction('app', selectedIds, 'Bulk Shortlist', 'shortlisted')}
                                        disabled={!isSelectionManageable()}
                                    >
                                        Shortlist
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        className="h-10 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white font-bold px-8 rounded-full transition-all uppercase text-[10px] tracking-widest border border-rose-500/20 disabled:opacity-20"
                                        onClick={() => handleAction('app', selectedIds, 'Bulk Rejection', 'rejected')}
                                        disabled={!isSelectionManageable()}
                                    >
                                        Reject
                                    </Button>
                                </>
                            )}
                        </div>

                        <Button
                            variant="ghost"
                            className="h-10 w-10 text-white/20 hover:text-white hover:bg-white/5 rounded-full transition-all shrink-0 hidden md:flex"
                            onClick={() => setSelectedIds([])}
                        >
                            <RotateCcw className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            )}

            {flierJob && (
                <JobFlierDialog
                    open={!!flierJob}
                    onOpenChange={(open) => !open && setFlierJob(null)}
                    job={flierJob}
                />
            )}
        </div>
    );
};

export default AdminJobsPage;
