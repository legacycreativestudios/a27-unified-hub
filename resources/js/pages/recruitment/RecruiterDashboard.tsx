import { useState, useEffect } from "react";
import axios from "axios";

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
    Search, ShieldAlert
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
                let method = "put";
                let payload = { status };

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
            <div className="px-4 pt-2 md:px-10 md:pt-4 space-y-2 max-w-7xl mx-auto pb-32">
                 {/* Header */}
                 <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-0 pb-2 text-center md:text-left">
                    <div className="space-y-1 w-full">
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Organization Recruitment</h1>
                        <p className="text-muted-foreground font-medium text-[10px] md:text-sm italic md:not-italic opacity-60 md:opacity-100">Manage your hiring pipeline & job listings</p>
                    </div>
                </div>

                {/* High-Density Operations Ribbon (Emulating Reference UI) */}
                <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4 py-2 px-4 md:px-8 border-b border-muted/10">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-muted-foreground/60">Active Jobs</span>
                        <span className="text-base font-bold text-emerald-500">{data.kpis.active_jobs || 0}</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-muted-foreground/60">Applications</span>
                        <span className="text-base font-bold text-blue-500">{data.kpis.total_applications || 0}</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-muted-foreground/60">Interviews</span>
                        <span className="text-base font-bold text-purple-500">{data.kpis.interviews_scheduled || 0}</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-muted-foreground/60">Hired</span>
                        <span className="text-base font-bold text-orange-500">{data.kpis.hired_candidates || 0}</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-muted-foreground/60">Safety Alerts</span>
                        <span className="text-base font-bold text-rose-500">{data.kpis.safety_alerts || 0}</span>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="relative flex-1 w-full max-w-2xl group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                        <Input
                            placeholder="Search everything..."
                            className="h-12 pl-11 pr-4 border-muted/20 rounded-full bg-muted/10 border-0 focus-visible:ring-1 focus-visible:ring-primary/20 transition-all font-medium text-sm placeholder:text-muted-foreground/40"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full space-y-4 md:space-y-6">
                    <div className="w-full flex flex-col md:flex-row md:items-center justify-between border-b border-muted/10 pr-2 gap-2 md:gap-0">
                        <div className="overflow-x-auto no-scrollbar pt-1 md:pb-1">
                            <TabsList className="bg-transparent border-0 rounded-none justify-start h-auto p-0 gap-4 md:gap-8 flex-nowrap min-w-max">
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
                                    {data.kpis.total_applications > 0 && (
                                        <span className="ml-2 bg-primary/10 text-primary text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                                            {data.kpis.total_applications}
                                        </span>
                                    )}
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="pending" 
                                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:bg-transparent px-2 py-4 font-bold text-sm bg-transparent shadow-none transition-none"
                                >
                                    Pending approvals
                                    {data.queues.pending.length > 0 && (
                                        <span className="ml-2 bg-amber-50 text-amber-600 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                                            {data.queues.pending.length}
                                        </span>
                                    )}
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="interviews" 
                                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-500 data-[state=active]:bg-transparent px-2 py-4 font-bold text-sm bg-transparent shadow-none transition-none"
                                >
                                    Interviews
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="safety" 
                                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-rose-500 data-[state=active]:bg-transparent px-2 py-4 font-bold text-sm bg-transparent shadow-none transition-none"
                                >
                                    Safety alerts
                                    {data.kpis.safety_alerts > 0 && (
                                        <span className="ml-2 bg-rose-50 text-rose-600 text-[10px] px-1.5 py-0.5 rounded-full font-bold animate-pulse">
                                            {data.kpis.safety_alerts}
                                        </span>
                                    )}
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        <div className="flex items-center gap-4 w-full md:w-auto ml-auto shrink-0 pb-3 md:pb-0 px-2 group">
                            {activeTab === 'jobs' && (
                                <div className="flex items-center gap-2 w-full md:w-auto">
                                    <Filter className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors hidden md:block" />
                                    <Select value={jobStatus} onValueChange={setJobStatus}>
                                        <SelectTrigger className="h-8 w-full md:w-[120px] rounded-full border-muted/20 bg-muted/5 text-[10px] font-black uppercase tracking-tight px-3">
                                            <SelectValue placeholder="Status" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-muted/20">
                                            <SelectItem value="all">All Jobs</SelectItem>
                                            <SelectItem value="active">Active Only</SelectItem>
                                            <SelectItem value="pending">Pending Only</SelectItem>
                                            <SelectItem value="closed">Closed Only</SelectItem>
                                            <SelectItem value="draft">Drafts Only</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            {activeTab === 'applications' && (
                                <div className="flex items-center gap-2 w-full md:w-auto">
                                    <Filter className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors hidden md:block" />
                                    <Select value={appStatus} onValueChange={setAppStatus}>
                                        <SelectTrigger className="h-8 w-full md:w-[130px] rounded-full border-muted/20 bg-muted/5 text-[10px] font-black uppercase tracking-tight px-3">
                                            <SelectValue placeholder="All Stages" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-muted/20">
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
                            )}
                        </div>
                    </div>

                    <TabsContent value="jobs" className="space-y-1 outline-none">
                        {data.queues.jobs.length > 0 && selectedIds.length > 0 && (
                            <div className="flex items-center justify-between gap-4 py-2 px-3 border-b-2 border-orange-500/10 bg-orange-500/[0.02] animate-in slide-in-from-top-1 duration-200">
                                <div className="flex items-center gap-3">
                                    <Checkbox checked={selectedIds.length === data.queues.jobs.length} onCheckedChange={toggleAll} className="rounded-full border-orange-500/30" />
                                    <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">SELECT ALL ({data.queues.jobs.length})</span>
                                </div>
                                <div className="flex items-center gap-2">
                                     <span className="text-[10px] font-bold text-muted-foreground italic uppercase opacity-40">Bulk Management Active</span>
                                </div>
                            </div>
                        )}
                        {data.queues.jobs.length === 0 ? (
                            <div className="py-20 text-center text-muted-foreground italic text-sm">No jobs posted yet.</div>
                        ) : (
                            data.queues.jobs.map(job => (
                                <div key={job.id} 
                                    className={cn(
                                        "group flex items-center justify-between py-2 md:py-2.5 px-3 md:px-2 border-b last:border-0 hover:bg-muted/30 transition-colors gap-2 md:gap-4 cursor-pointer",
                                        selectedIds.includes(job.id) && "bg-primary/5"
                                    )}
                                    onClick={() => navigate(`/dashboard/recruitment/employer/jobs/${job.id}`)}
                                >
                                    <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
                                        <div onClick={(e) => e.stopPropagation()}>
                                            <Checkbox checked={selectedIds.includes(job.id)} onCheckedChange={() => toggleSelection(job.id)} className="rounded-full" />
                                        </div>
                                        <div className="space-y-0.5 min-w-0 flex-1">
                                            <div className="flex items-center gap-1 md:gap-2 min-w-0 w-full overflow-hidden">
                                                <h3 className="font-bold text-xs md:text-sm md:text-base truncate flex-1 min-w-0">{job.title}</h3>
                                                <div className="shrink-0">
                                                    {getStatusIndicator(job.status)}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 md:gap-3 text-[10px] md:text-xs text-muted-foreground font-medium truncate">
                                                <span className="flex items-center gap-1 shrink-0">
                                                    <Clock className="h-3 w-3" />
                                                    {job.created_at}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 md:gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                                        <Button variant="ghost" size="icon" asChild className="h-8 w-8 md:h-9 md:w-9 text-muted-foreground/40 hover:text-primary">
                                            <Link to={`/dashboard/recruitment/employer/jobs/${job.id}`}><Eye className="h-4 w-4" /></Link>
                                        </Button>
                                        <Button variant="ghost" size="icon" asChild className="h-8 w-8 md:h-9 md:w-9 text-muted-foreground/40 hover:text-amber-600">
                                            <Link to={`/dashboard/recruitment/jobs/${job.id}/edit`}><Edit className="h-4 w-4" /></Link>
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </TabsContent>

                    <TabsContent value="applications" className="space-y-1 outline-none">
                        {data.queues.applications.length > 0 && selectedIds.length > 0 && (
                            <div className="flex items-center justify-between gap-4 py-2 px-3 border-b-2 border-primary/10 bg-primary/[0.02] animate-in slide-in-from-top-1 duration-200">
                                <div className="flex items-center gap-3">
                                    <Checkbox checked={selectedIds.length === data.queues.applications.length} onCheckedChange={toggleAll} className="rounded-full border-primary/30" />
                                    <span className="text-[10px] font-black text-primary uppercase tracking-widest">SELECT ALL ({data.queues.applications.length})</span>
                                </div>
                                <div className="flex items-center gap-2">
                                     <span className="text-[10px] font-bold text-muted-foreground italic uppercase opacity-40">Bulk Vetting Active</span>
                                </div>
                            </div>
                        )}
                        {data.queues.applications.length === 0 ? (
                            <div className="py-20 text-center text-muted-foreground italic text-sm">No applications received yet.</div>
                        ) : (
                            data.queues.applications.map(app => (
                                <div key={app.id} 
                                    className={cn(
                                        "group flex items-center justify-between py-2 md:py-2.5 px-3 md:px-2 border-b last:border-0 hover:bg-muted/30 transition-colors gap-3 md:gap-4 cursor-pointer",
                                        selectedIds.includes(app.id) && "bg-primary/5"
                                    )}
                                    onClick={() => navigate(`/dashboard/recruitment/employer/applications/${app.id}`)}
                                >
                                    <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0 mr-2">
                                        <div onClick={(e) => e.stopPropagation()}>
                                            <Checkbox checked={selectedIds.includes(app.id)} onCheckedChange={() => toggleSelection(app.id)} className="rounded-full" />
                                        </div>
                                        <Avatar className="h-9 w-9 border shrink-0 hidden md:flex">
                                            <AvatarImage src={app.avatar} />
                                            <AvatarFallback className="bg-primary/5 text-[10px] font-bold text-primary">{app.applicant?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                        </Avatar>
                                        <div className="space-y-0.5 min-w-0 flex-1 overflow-hidden">
                                            <div className="flex items-center gap-2 min-w-0 w-full overflow-hidden">
                                                <h3 className="font-bold text-sm md:text-base truncate flex-1 min-w-0">{app.applicant}</h3>
                                                <div className="flex items-center gap-1 md:gap-2 shrink-0">
                                                    {getScoreIndicator(app.match_score)}
                                                    {getStatusIndicator(app.status)}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 text-[10px] md:text-xs text-muted-foreground font-medium truncate">
                                                <span className="text-blue-600 font-bold truncate max-w-[80px] md:max-w-[120px] shrink-0">{app.job}</span>
                                                <span className="h-1 w-1 rounded-full bg-muted-foreground/30 shrink-0" />
                                                <span className="truncate opacity-60 italic">{app.created_at}</span>
                                                {!app.employer_viewed_at && (
                                                    <span title="Unread" className="ml-auto shrink-0">
                                                        <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]" />
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 md:gap-4 shrink-0 ml-auto" onClick={(e) => e.stopPropagation()}>
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="h-8 w-8 md:h-9 md:w-9 text-muted-foreground/40"
                                            onClick={() => navigate(`/dashboard/recruitment/employer/applications/${app.id}`)}
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </TabsContent>

                    <TabsContent value="pending" className="space-y-1 outline-none">
                        {data.queues.pending.length === 0 ? (
                            <div className="py-20 text-center text-muted-foreground italic text-sm">All jobs are currently active or resolved.</div>
                        ) : (
                            data.queues.pending.map(job => (
                                <div key={job.id} className="group flex flex-col md:flex-row md:items-center justify-between py-2.5 md:py-3 px-3 md:px-2 border-b last:border-0 hover:bg-muted/30 transition-colors gap-3 md:gap-4">
                                    <div className="flex items-start md:items-center gap-4 flex-1">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-lg md:text-base">{job.title}</h3>
                                                <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-100 text-[10px] uppercase font-bold py-0">Pending Review</Badge>
                                            </div>
                                            <p className="text-xs text-muted-foreground font-medium">Posted {job.created_at}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-bold text-muted-foreground/60 italic">Awaiting Admin Approval</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </TabsContent>

                    <TabsContent value="interviews" className="space-y-1 outline-none">
                        {data.queues.interviews.length === 0 ? (
                            <div className="py-20 text-center text-muted-foreground italic text-sm">No interviews scheduled yet.</div>
                        ) : (
                            data.queues.interviews.map(int => (
                                <div key={int.id} className="group flex flex-col md:flex-row md:items-center justify-between py-2.5 md:py-3 px-3 md:px-2 border-b last:border-0 hover:bg-muted/30 transition-colors gap-3 md:gap-4">
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-blue-500" />
                                            <h3 className="font-bold text-lg md:text-base">{int.applicant}</h3>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground font-medium">
                                            <span className="font-bold text-foreground">{int.job}</span>
                                            <span className="flex items-center gap-1.5 text-blue-600 font-bold">
                                                {int.scheduled_at}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Badge variant="outline" className="capitalize font-bold">{int.status}</Badge>
                                    </div>
                                </div>
                            ))
                        )}
                    </TabsContent>
                    
                    <TabsContent value="safety" className="space-y-1 outline-none">
                        {(data.queues.safety?.length || 0) === 0 ? (
                            <div className="py-20 text-center text-muted-foreground italic text-sm">No safety alerts or job reports found.</div>
                        ) : (
                            data.queues.safety?.map(report => (
                                <div key={report.id} className="group flex flex-col md:flex-row md:items-center justify-between py-3 px-3 md:px-2 border-b last:border-0 hover:bg-muted/30 transition-colors gap-3 md:gap-4 relative overflow-hidden">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-rose-500 opacity-20" />
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="h-10 w-10 rounded-full bg-rose-50 flex items-center justify-center shrink-0">
                                            <ShieldAlert className="h-5 w-5 text-rose-500" />
                                        </div>
                                        <div className="space-y-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="font-bold text-base tracking-tight text-rose-700">{report.reason}</h3>
                                                <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                                                <span className="text-sm font-bold text-blue-600">{report.job}</span>
                                            </div>
                                            <p className="text-sm text-muted-foreground line-clamp-2 max-w-3xl leading-relaxed">
                                                {report.description || "No detailed description provided."}
                                            </p>
                                            <div className="flex items-center gap-3 text-[10px] uppercase font-black tracking-widest text-muted-foreground/50">
                                                <span>{report.reporter}</span>
                                                <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                                                <span>{report.created_at}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 ml-auto md:ml-0">
                                        <Button 
                                            variant="outline" 
                                            size="sm" 
                                            className="h-8 rounded-full text-[10px] font-bold uppercase tracking-wider border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                                            onClick={() => navigate(`/dashboard/recruitment/jobs/${report.id}/edit`)} // Placeholder link to job edit
                                        >
                                            Investigate Job
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </TabsContent>
                </Tabs>

                {/* Floating Bulk Action Bar */}
                {selectedIds.length > 0 && (
                    <div className="fixed bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-8 duration-500 w-[calc(100%-1rem)] md:w-auto">
                        <div className="bg-slate-950/90 border border-white/10 text-white rounded-2xl md:rounded-full px-5 md:px-8 py-3 md:py-4 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] backdrop-blur-3xl flex flex-col md:flex-row items-center gap-4 md:gap-8 max-w-3xl mx-auto">
                            <div className="flex items-center justify-between w-full md:w-auto md:pr-8 md:border-r border-white/10">
                                <div className="flex items-center gap-3">
                                    <div className="h-4 w-4 rounded-full bg-orange-500 animate-pulse shadow-[0_0_15px_rgba(249,115,22,0.5)]" />
                                    <div className="flex flex-col text-left">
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

                            <div className="flex items-center gap-2 md:gap-4 w-full md:w-auto justify-center">
                                {activeTab === "jobs" && (
                                    <>
                                        <Button 
                                            variant="ghost" 
                                            className="h-10 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white font-bold px-8 rounded-full transition-all uppercase text-[10px] tracking-widest border border-rose-500/20"
                                            onClick={() => handleAction('job', selectedIds, 'Bulk Closure', 'closed')}
                                        >
                                            Close Selection
                                        </Button>
                                    </>
                                )}

                                {activeTab === "applications" && (
                                    <>
                                        <Button 
                                            variant="ghost" 
                                            className="h-10 bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-white font-bold px-8 rounded-full transition-all uppercase text-[10px] tracking-widest border border-blue-500/20"
                                            onClick={() => handleAction('app', selectedIds, 'Bulk Shortlist', 'shortlisted')}
                                        >
                                            Shortlist 
                                        </Button>
                                        <Button 
                                            variant="ghost" 
                                            className="h-10 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white font-bold px-8 rounded-full transition-all uppercase text-[10px] tracking-widest border border-rose-500/20"
                                            onClick={() => handleAction('app', selectedIds, 'Bulk Rejection', 'rejected')}
                                        >
                                            Reject
                                        </Button>
                                    </>
                                )}
                            </div>

                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-10 w-10 text-white/20 hover:text-white hover:bg-white/5 rounded-full ml-auto hidden md:flex"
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

export default RecruiterDashboard;
