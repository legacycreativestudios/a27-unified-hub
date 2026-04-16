import { useState, useEffect } from "react";
import axios from "axios";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { 
    ShieldAlert,
    Loader2, Clock, Star,
    RotateCcw, Trash2, CheckCircle, XCircle,
    ChevronRight, Filter, Lock, Search, Download
} from "lucide-react";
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
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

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

const AdminRecruitmentDashboard = () => {
    const navigate = useNavigate();
    const { isAdmin } = useAuth();
    const [loading, setLoading] = useState(true);
    const [executing, setExecuting] = useState<number[]>([]);
    const [data, setData] = useState<StatsData | null>(null);
    const [activeTab, setActiveTab] = useState("jobs");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [jobStatus, setJobStatus] = useState<string>("all");
    const [appStatus, setAppStatus] = useState<string>("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [dataScope, setDataScope] = useState<string>("all");
    const [jobType, setJobType] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage] = useState(20);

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

    const handleExport = () => {
        const type = activeTab === 'applications' ? 'applications' : 'jobs';
        const params = new URLSearchParams();
        if (jobStatus !== "all") params.append("job_status", jobStatus);
        if (appStatus !== "all") params.append("app_status", appStatus);
        if (searchTerm) params.append("search", searchTerm);
        if (dataScope !== "all") params.append("scope", dataScope);
        
        window.location.href = `/api/dashboard/admin/recruitment/export?type=${type}&${params.toString()}`;
        toast.success("Export started");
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
            interviewed: "bg-purple-500"
        };
        return (
            <div className="flex items-center gap-1.5 ml-1">
                <div className={cn("h-1.5 w-1.5 rounded-full shrink-0", variants[status] || "bg-muted")} />
                <span className="text-[10px] uppercase font-bold text-muted-foreground/70 tracking-tight">{status}</span>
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
            <div className="p-4 md:p-10 space-y-10 max-w-7xl mx-auto pb-32">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
                    <div className="space-y-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Recruitment Operations</h1>
                            <Button 
                                variant="outline" 
                                size="icon" 
                                className="h-8 w-8 md:h-9 md:w-9 rounded-xl border-muted/30 bg-muted/5 hover:bg-muted/10 shrink-0" 
                                onClick={handleExport}
                                title="Export Data"
                            >
                                <Download className="h-3.5 w-3.5 md:h-4 w-4" />
                            </Button>
                        </div>
                        <p className="text-muted-foreground font-medium text-xs md:text-sm">Action-oriented moderation center</p>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4 items-center mb-10">
                    <div className="relative flex-1 w-full max-w-2xl">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                        <Input 
                            placeholder="Search everything..." 
                            className="pl-10 h-10 bg-muted/20 border-muted/30 focus:border-primary/30 rounded-xl"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <Tabs value={dataScope} onValueChange={setDataScope} className="w-full md:w-auto">
                            <TabsList className="h-10 bg-muted/20 p-1 rounded-xl border border-muted/30">
                                <TabsTrigger value="all" className="rounded-lg text-xs font-bold px-4 capitalize">All</TabsTrigger>
                                <TabsTrigger value="platform" className="rounded-lg text-xs font-bold px-4 capitalize">Platform</TabsTrigger>
                                <TabsTrigger value="external" className="rounded-lg text-xs font-bold px-4 capitalize">External</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>
                </div>

                <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full space-y-6 md:space-y-8">
                    <div className="w-full overflow-x-auto no-scrollbar pb-1">
                        <TabsList className="bg-transparent border-b rounded-none w-full justify-start h-auto p-0 gap-4 md:gap-8 flex-nowrap min-w-max">
                            <TabsTrigger 
                                value="jobs" 
                                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-4 font-bold text-sm bg-transparent shadow-none transition-none"
                            >
                                Manage jobs
                            </TabsTrigger>
                            <TabsTrigger 
                                value="applications" 
                                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-4 font-bold text-sm bg-transparent shadow-none transition-none"
                            >
                                Job applications
                            </TabsTrigger>
                            <TabsTrigger 
                                value="pending" 
                                className="rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:bg-transparent px-2 py-4 font-bold text-sm bg-transparent shadow-none transition-none"
                            >
                                Pending approvals
                                {data.summary.pending_jobs > 0 && (
                                    <span className="ml-2 bg-amber-50 text-amber-600 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                                        {data.summary.pending_jobs}
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger 
                                value="safety" 
                                className="rounded-none border-b-2 border-transparent data-[state=active]:border-rose-500 data-[state=active]:bg-transparent px-2 py-4 font-bold text-sm bg-transparent shadow-none transition-none"
                            >
                                Safety
                                {data.summary.safety_alerts > 0 && (
                                    <span className="ml-2 bg-rose-50 text-rose-600 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                                        {data.summary.safety_alerts}
                                    </span>
                                )}
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="jobs" className="space-y-1 outline-none">
                        <div className="flex items-center justify-between gap-4 py-2 px-2 border-b-2 border-muted/20">
                            {(() => {
                                const queue = data.queues.jobs;
                                if (!queue) return null;
                                const items = Array.isArray(queue) ? queue : queue.data;
                                if (items.length === 0) return null;
                                return (
                                    <div className="flex items-center gap-3">
                                        <Checkbox checked={selectedIds.length === items.length} onCheckedChange={toggleAll} />
                                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Select All Jobs</span>
                                    </div>
                                );
                            })()}
                            <div className="flex items-center gap-2 ml-auto">
                                <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                                <Select value={jobStatus} onValueChange={setJobStatus}>
                                    <SelectTrigger className="h-8 w-[130px] text-xs font-bold">
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Jobs</SelectItem>
                                        <SelectItem value="active">Active Only</SelectItem>
                                        <SelectItem value="pending">Pending Only</SelectItem>
                                        <SelectItem value="closed">Closed Only</SelectItem>
                                        <SelectItem value="suspended">Suspended Only</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select value={jobType} onValueChange={setJobType}>
                                    <SelectTrigger className="h-8 w-[130px] text-xs font-bold">
                                        <SelectValue placeholder="All Types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="full-time">Full-Time</SelectItem>
                                        <SelectItem value="part-time">Part-Time</SelectItem>
                                        <SelectItem value="contract">Contract</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        {(() => {
                            const queue = data.queues.jobs;
                            if (!queue) return <div className="py-20 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground/30" /></div>;
                            
                            const items = Array.isArray(queue) ? queue : queue.data;
                            
                            if (items.length === 0) {
                                return <div className="py-20 text-center text-muted-foreground italic text-sm">No jobs found on platform.</div>;
                            }

                            return (
                                <>
                                    {items.map(job => (
                                        <div key={job.id} 
                                            className={cn(
                                                "group flex items-center justify-between py-3 md:py-4 px-3 md:px-2 border-b last:border-0 hover:bg-muted/30 transition-colors gap-3 md:gap-4 cursor-pointer",
                                                selectedIds.includes(job.id) && "bg-primary/5"
                                            )}
                                            onClick={() => navigate(`/dashboard/admin/jobs/${job.id}`)}
                                        >
                                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                                <div onClick={(e) => e.stopPropagation()}>
                                                    <Checkbox checked={selectedIds.includes(job.id)} onCheckedChange={() => toggleSelection(job.id)} />
                                                </div>
                                                <div className="space-y-0.5 min-w-0 flex-1">
                                                    <div className="flex items-center gap-2 min-w-0 w-full overflow-hidden">
                                                        <h3 className="font-bold text-sm md:text-base truncate flex-1 min-w-0">{job.title}</h3>
                                                        {getInternalBadge(job.is_internal)}
                                                        {job.is_featured && <Star className="h-3 w-3 fill-gold text-gold shrink-0" />}
                                                        <div className="shrink-0">
                                                            {getStatusIndicator(job.status)}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3 text-[10px] md:text-xs text-muted-foreground font-medium truncate">
                                                        <span className="font-bold text-foreground/70 truncate max-w-[120px] md:max-w-none">
                                                            {job.employer}
                                                        </span>
                                                        <span className="flex items-center gap-1 shrink-0">
                                                            <Clock className="h-3 w-3" />
                                                            {job.created_at}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 md:gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                                                {isAdmin && (
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon" 
                                                        className={cn("h-8 w-8 md:h-9 md:w-9", job.is_featured ? "text-gold" : "text-muted-foreground/30")}
                                                        onClick={() => handleAction('feature', [job.id], 'Priority Update', 'feature')}
                                                        disabled={executing.includes(job.id)}
                                                    >
                                                        <Star className={cn("h-4 w-4", job.is_featured && "fill-current")} />
                                                    </Button>
                                                )}
                                                <Button variant="ghost" size="icon" className="h-8 w-8 md:h-9 md:w-9 text-muted-foreground/40" onClick={() => navigate(`/dashboard/admin/jobs/${job.id}`)}>
                                                    <ChevronRight className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                    {!Array.isArray(queue) && queue.last_page > 1 && (
                                        <div className="py-6">
                                            <DataTablePagination
                                                total={queue.total}
                                                from={queue.from}
                                                to={queue.to}
                                                currentPage={currentPage}
                                                lastPage={queue.last_page}
                                                perPage={queue.per_page}
                                                onPageChange={setCurrentPage}
                                                onPerPageChange={() => {}} 
                                            />
                                        </div>
                                    )}
                                </>
                            );
                        })()}
                    </TabsContent>

                    <TabsContent value="applications" className="space-y-1 outline-none">
                        <div className="flex items-center justify-between gap-4 py-2 px-2 border-b-2 border-muted/20">
                            {(() => {
                                const queue = data.queues.applications;
                                if (!queue) return null;
                                const items = Array.isArray(queue) ? queue : queue.data;
                                if (items.length === 0) return null;
                                return (
                                    <div className="flex items-center gap-3">
                                        <Checkbox checked={selectedIds.length === items.length} onCheckedChange={toggleAll} />
                                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Select All Applications</span>
                                    </div>
                                );
                            })()}
                            <div className="flex items-center gap-2 ml-auto">
                                <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                                <Select value={appStatus} onValueChange={setAppStatus}>
                                    <SelectTrigger className="h-8 w-[130px] text-xs font-bold">
                                        <SelectValue placeholder="All Stages" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Stages</SelectItem>
                                        <SelectItem value="pending">New/Pending</SelectItem>
                                        <SelectItem value="reviewed">Reviewed</SelectItem>
                                        <SelectItem value="shortlisted">Shortlisted</SelectItem>
                                        <SelectItem value="interviewed">Interviewed</SelectItem>
                                        <SelectItem value="offered">Offered</SelectItem>
                                        <SelectItem value="hired">Hired</SelectItem>
                                        <SelectItem value="rejected">Rejected</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        {(() => {
                            const queue = data.queues.applications;
                            if (!queue) return <div className="py-20 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground/30" /></div>;

                            const items = Array.isArray(queue) ? queue : queue.data;

                            if (items.length === 0) {
                                return <div className="py-20 text-center text-muted-foreground italic text-sm">No applications found on platform.</div>;
                            }

                            return (
                                <>
                                    {items.map(app => (
                                        <div key={app.id} 
                                            className={cn(
                                                "group flex items-center justify-between py-3 md:py-4 px-3 md:px-2 border-b last:border-0 hover:bg-muted/30 transition-colors gap-3 md:gap-4 cursor-pointer",
                                                selectedIds.includes(app.id) && "bg-primary/5"
                                            )}
                                            onClick={() => navigate(`/dashboard/admin/jobs/applications/${app.id}`)}
                                        >
                                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                                <div onClick={(e) => e.stopPropagation()}>
                                                    <Checkbox checked={selectedIds.includes(app.id)} onCheckedChange={() => toggleSelection(app.id)} />
                                                </div>
                                                <Avatar className="h-9 w-9 border shrink-0">
                                                    <AvatarImage src={app.avatar} />
                                                    <AvatarFallback className="bg-primary/5 text-[10px] font-bold text-primary">{app.applicant?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                <div className="space-y-0.5 min-w-0 flex-1">
                                                    <div className="flex items-center gap-2 min-w-0 w-full overflow-hidden">
                                                        <h3 className="font-bold text-sm md:text-base truncate flex-1 min-w-0">{app.applicant}</h3>
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            {getScoreIndicator(app.match_score)}
                                                            {getStatusIndicator(app.status)}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-x-3 text-[10px] md:text-xs text-muted-foreground font-medium truncate">
                                                        <span className="text-blue-600 font-bold truncate max-w-[120px] flex items-center gap-1">
                                                            {!app.is_manageable && <Lock className="h-2.5 w-2.5 shrink-0 text-muted-foreground/50" />}
                                                            {app.job}
                                                        </span>
                                                        <span className="flex items-center gap-1 shrink-0">
                                                            {app.created_at}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center shrink-0" onClick={(e) => e.stopPropagation()}>
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon" 
                                                    className="h-8 w-8 md:h-9 md:w-9 text-muted-foreground/40"
                                                    onClick={() => navigate(`/dashboard/admin/jobs/applications/${app.id}`)}
                                                >
                                                    <ChevronRight className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                    {!Array.isArray(queue) && queue.last_page > 1 && (
                                        <div className="py-6">
                                            <DataTablePagination
                                                total={queue.total}
                                                from={queue.from}
                                                to={queue.to}
                                                currentPage={currentPage}
                                                lastPage={queue.last_page}
                                                perPage={queue.per_page}
                                                onPageChange={setCurrentPage}
                                                onPerPageChange={() => {}} 
                                            />
                                        </div>
                                    )}
                                </>
                            );
                        })()}
                    </TabsContent>

                    <TabsContent value="pending" className="space-y-1 outline-none">
                        {data.queues.pending && data.queues.pending.length > 0 && (
                            <div className="flex items-center gap-3 py-2 px-2 border-b-2 border-muted/20">
                                <Checkbox checked={selectedIds.length === data.queues.pending.length} onCheckedChange={toggleAll} />
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Select All Pending</span>
                            </div>
                        )}
                        {!data.queues.pending ? (
                             <div className="py-20 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground/30" /></div>
                        ) : data.queues.pending.length === 0 ? (
                            <div className="py-20 text-center text-muted-foreground italic text-sm">No jobs awaiting approval.</div>
                        ) : (
                            data.queues.pending.map(job => (
                                <div key={job.id} 
                                    className={cn(
                                        "group flex items-center justify-between py-3 md:py-4 px-3 md:px-2 border-b last:border-0 hover:bg-muted/30 transition-colors gap-3 md:gap-4 cursor-pointer",
                                        selectedIds.includes(job.id) && "bg-amber-50/30"
                                    )}
                                    onClick={() => navigate(`/dashboard/admin/jobs/${job.id}`)}
                                >
                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                        <div onClick={(e) => e.stopPropagation()}>
                                            <Checkbox checked={selectedIds.includes(job.id)} onCheckedChange={() => toggleSelection(job.id)} />
                                        </div>
                                        <div className="space-y-0.5 min-w-0 flex-1">
                                            <div className="flex items-center gap-2 min-w-0 w-full overflow-hidden">
                                                <h3 className="font-bold text-sm md:text-base truncate flex-1 min-w-0">{job.title}</h3>
                                                {getInternalBadge(job.is_internal)}
                                                {job.is_featured && <Star className="h-3 w-3 fill-gold text-gold shrink-0" />}
                                                <div className="shrink-0">
                                                    {getStatusIndicator('pending')}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 text-[10px] md:text-xs text-muted-foreground font-medium truncate">
                                                <span className="font-bold text-foreground/70 truncate max-w-[120px]">
                                                    {job.employer}
                                                </span>
                                                <span className="flex items-center gap-1 shrink-0">
                                                    <Clock className="h-3 w-3" />
                                                    {job.created_at}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 md:gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="h-8 w-8 md:h-9 md:w-9 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                                            onClick={() => handleAction('job', [job.id], 'Approval', 'active')}
                                            disabled={executing.includes(job.id)}
                                        >
                                            <CheckCircle className="h-4 w-4" />
                                        </Button>
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="h-8 w-8 md:h-9 md:w-9 text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                                            onClick={() => handleAction('job', [job.id], 'Rejection', 'rejected')}
                                            disabled={executing.includes(job.id)}
                                        >
                                            <XCircle className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </TabsContent>

                    <TabsContent value="safety" className="space-y-1 outline-none">
                        {!data.queues.safety ? (
                             <div className="py-20 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground/30" /></div>
                        ) : data.queues.safety.length === 0 ? (
                            <div className="py-20 text-center text-rose-400 italic text-sm">System integrity clear. No reports pending.</div>
                        ) : (
                            data.queues.safety.map(report => (
                                <div key={report.id} className="group flex flex-col md:flex-row md:items-center justify-between py-5 px-4 md:px-2 border-b border-rose-50 last:border-0 hover:bg-rose-50/20 transition-colors gap-4">
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <ShieldAlert className="h-4 w-4 text-rose-600" />
                                            <h3 className="font-bold text-lg md:text-base text-rose-600 uppercase tracking-tight">{report.reason}</h3>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground font-medium">
                                            <span className="font-bold text-foreground">{report.job}</span>
                                            <span className="flex items-center gap-1.5 italic">
                                                Reported by {report.reporter}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <Clock className="h-3.5 w-3.5" />
                                                {report.created_at}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="h-9 px-6 font-bold text-xs text-rose-600 hover:bg-rose-50 w-full md:w-auto"
                                            onClick={() => handleAction('report', [report.id], 'Resolution', 'resolved')}
                                            disabled={executing.includes(report.id)}
                                        >
                                            Dismiss report
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </TabsContent>
                </Tabs>

                {selectedIds.length > 0 && (
                    <div className="fixed bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300 w-[calc(100%-1.5rem)] md:w-auto">
                        <div className="bg-slate-900 border border-white/10 text-white rounded-2xl md:rounded-full px-4 md:px-6 py-3 md:py-4 shadow-2xl backdrop-blur-xl flex flex-col md:flex-row items-center gap-4 md:gap-8 max-w-lg mx-auto">
                            <div className="flex items-center justify-between w-full md:w-auto md:pr-6 md:border-r border-white/10">
                                <div className="flex items-center gap-3">
                                    <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center text-[10px] font-bold">
                                        {selectedIds.length}
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-widest whitespace-nowrap">Selected</span>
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

                            <div className="flex items-center gap-2 md:gap-4 w-full md:w-auto justify-center">
                                {(activeTab === "pending" || activeTab === "jobs") && (
                                    <>
                                        {activeTab === "pending" ? (
                                            <Button 
                                                size="sm" 
                                                className="h-10 bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 rounded-full transition-all hover:scale-105 active:scale-95"
                                                onClick={() => handleAction('job', selectedIds, 'Bulk Approval', 'active')}
                                            >
                                                <CheckCircle className="mr-2 h-4 w-4" />
                                                Approve All
                                            </Button>
                                        ) : (
                                            <Button 
                                                size="sm" 
                                                className="h-10 bg-rose-500 hover:bg-rose-600 text-white font-bold px-6 rounded-full transition-all hover:scale-105 active:scale-95"
                                                onClick={() => handleAction('job', selectedIds, 'Bulk Closure', 'closed')}
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Close Selection
                                            </Button>
                                        )}
                                    </>
                                )}

                                {activeTab === "applications" && (
                                    <>
                                        <Button 
                                            size="sm" 
                                            className="h-10 bg-blue-500 hover:bg-blue-600 text-white font-bold px-6 rounded-full transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:grayscale disabled:scale-100"
                                            onClick={() => handleAction('app', selectedIds, 'Bulk Shortlist', 'shortlisted')}
                                            disabled={!isSelectionManageable()}
                                        >
                                            <Star className="mr-2 h-4 w-4 fill-current" />
                                            Shortlist Selection
                                        </Button>
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="h-10 text-white/60 hover:text-rose-400 font-bold px-4 hover:bg-white/5 rounded-full disabled:opacity-30 disabled:hover:text-white/60"
                                            onClick={() => handleAction('app', selectedIds, 'Bulk Rejection', 'rejected')}
                                            disabled={!isSelectionManageable()}
                                        >
                                            <XCircle className="mr-2 h-4 w-4" />
                                            Reject
                                        </Button>
                                        {!isSelectionManageable() && (
                                            <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider ml-2 bg-white/5 px-3 py-2 rounded-full border border-white/10">
                                                View-Only Oversight
                                            </span>
                                        )}
                                    </>
                                )}
                            </div>

                            <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => setSelectedIds([])}
                            >
                                <RotateCcw className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default AdminRecruitmentDashboard;
