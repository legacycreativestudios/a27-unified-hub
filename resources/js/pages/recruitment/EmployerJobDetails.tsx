import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Edit,
    Users,
    Eye,
    Clock,
    Briefcase,
    DollarSign,
    MapPin,
    Loader2,
    TrendingUp,
    ChevronRight,
    Search,
    Share2
} from "lucide-react";
import { JobFlierDialog } from "@/components/recruitment/JobFlierDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const axios = (window as any).axios;
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { useConfirm } from "@/hooks/useConfirm";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

const EmployerJobDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [job, setJob] = useState<any>(null);
    const [insights, setInsights] = useState<any>(null);
    const [applications, setApplications] = useState<any[]>([]);
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFlierOpen, setIsFlierOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [matchesLoading, setMatchesLoading] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [currentTab, setCurrentTab] = useState("applicants");
    const { confirm } = useConfirm();

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;

            try {
                // 1. Fetch Job Critical Data first
                const jobRes = await axios.get(`/jobs/${id}`);
                setJob(jobRes.data.job);

                // 2. Fetch Secondary Data (Insights, Apps) - Don't block page if these fail
                try {
                    const params = new URLSearchParams();
                    if (statusFilter !== 'all') params.append('status', statusFilter);

                    const [insightsRes, appsRes] = await Promise.all([
                        axios.get(`/jobs/${id}/insights`),
                        axios.get(`/jobs/${id}/applications?${params.toString()}`)
                    ]);
                    setInsights(insightsRes.data);
                    setApplications(appsRes.data.data || appsRes.data);
                } catch (secondaryError) {
                    console.error("Secondary data failed", secondaryError);
                }

            } catch (error) {
                console.error("Critical job fetch failed", error);
                toast.error("Failed to fetch job details");
                navigate("/dashboard/recruitment/employer/manage");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, navigate, statusFilter]);

    const fetchMatches = async () => {
        setMatchesLoading(true);
        try {
            const response = await axios.get(`/jobs/${id}/matches`);
            setMatches(response.data);
        } catch (error) {
            console.error("Failed to fetch matches:", error);
        } finally {
            setMatchesLoading(false);
        }
    };

    const handleCloseJob = async () => {
        const isConfirmed = await confirm({
            title: "Close Job Listing",
            description: "Are you sure you want to close this job? Candidates will no longer be able to apply.",
            confirmText: "Close Job",
        });

        if (!isConfirmed) return;

        setProcessing(true);
        try {
            await axios.post(`/jobs/${id}/close`);
            toast.success("Job closed successfully");
            // Refresh
            const { data } = await axios.get(`/jobs/${id}`);
            setJob(data.job);
        } catch (error) {
            toast.error("Failed to close job");
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            
                <div className="max-w-6xl mx-auto space-y-6">
                    <Skeleton className="h-20 w-full" />
                    <div className="grid grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full" />)}
                    </div>
                    <Skeleton className="h-[400px] w-full" />
                </div>
            
        );
    }

    if (!job) return null;

    const filteredApplications = applications.filter(app => {
        // Search Filter
        const matchesSearch = searchQuery === "" ||
            app.applicant?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.applicant?.email?.toLowerCase().includes(searchQuery.toLowerCase());

        return matchesSearch;
    });

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-20">
            {/* Header Section */}
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <Button variant="ghost" size="sm" className="h-6 px-0 hover:bg-transparent text-muted-foreground hover:text-primary transition-colors text-xs font-bold" onClick={() => navigate("/dashboard/recruitment/employer?tab=jobs")}>
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs
                    </Button>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="flex flex-col gap-4">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-black tracking-tight text-foreground leading-none">{job?.title}</h1>
                            </div>
                            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
                                <div className="flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5 text-primary/60" /> {job?.type}</div>
                                <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-primary/60" /> {job?.location}</div>
                                {job?.salary_min && (
                                    <div className="flex items-center gap-1.5"><DollarSign className="h-3.5 w-3.5 text-primary/60" /> {parseInt(job.salary_min).toLocaleString()} - {parseInt(job.salary_max).toLocaleString()}</div>
                                )}
                                <div className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-primary/60" /> Posted {format(new Date(job?.created_at || new Date()), 'MMM d, yyyy')}</div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant={job.status === 'active' ? 'default' : 'secondary'} className="rounded-none px-2 py-0.5 font-bold text-[9px] tracking-tight shadow-none lowercase border-none bg-primary/10 text-primary">
                                    {job.status}
                                </Badge>
                                <span className="text-[10px] font-medium text-muted-foreground opacity-30">Status</span>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 md:gap-3">
                            <Button variant="outline" asChild className="rounded-none px-5 font-bold border-muted/20 h-10 text-xs">
                                <a href={`/jobs/${job?.identifier || job?.slug || id}`} target="_blank" rel="noopener noreferrer">
                                    <Eye className="mr-2 h-3.5 w-3.5" /> View portal
                                </a>
                            </Button>
                            <Button onClick={() => setIsFlierOpen(true)} className="rounded-none px-5 font-bold h-10 text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm">
                                <Share2 className="mr-2 h-3.5 w-3.5" /> Share flier
                            </Button>
                            <Button asChild className="rounded-none px-5 font-bold h-10 text-xs shadow-sm bg-slate-900 text-white hover:bg-slate-800">
                                <Link to={`/dashboard/recruitment/jobs/${id}/edit`}>
                                    <Edit className="mr-2 h-3.5 w-3.5" /> Edit job
                                </Link>
                            </Button>
                            {job.status === 'active' && (
                                <Button variant="destructive" onClick={handleCloseJob} disabled={processing} className="rounded-none px-5 font-bold h-10 text-xs">
                                    Close listing
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-card p-5 border-b border-muted/10 shadow-none rounded-none">
                        <p className="text-[10px] font-medium text-muted-foreground mb-1">Job views</p>
                        <p className="text-2xl font-bold tracking-tight text-foreground">{insights?.views || 0}</p>
                    </div>
                    <div className="bg-card p-5 border-b border-muted/10 shadow-none rounded-none">
                        <p className="text-[10px] font-medium text-muted-foreground mb-1">Applied</p>
                        <p className="text-2xl font-bold tracking-tight text-foreground">{applications.length || 0}</p>
                    </div>
                    <div className="bg-card p-5 border-b border-muted/10 shadow-none rounded-none">
                        <p className="text-[10px] font-medium text-muted-foreground mb-1">Shortlisted</p>
                        <p className="text-2xl font-bold tracking-tight text-primary font-black">{applications.filter(a => ['shortlisted', 'interviewed', 'offered'].includes(a.status)).length}</p>
                    </div>
                    <div className="bg-card p-5 border-b border-muted/10 shadow-none rounded-none">
                        <p className="text-[10px] font-medium text-muted-foreground mb-1">Average fit</p>
                        <p className="text-2xl font-bold tracking-tight text-foreground">{Math.round(applications.reduce((acc, curr) => acc + (curr.match_score || 0), 0) / (applications.length || 1))}%</p>
                    </div>
                </div>
            </div>

            <Tabs defaultValue="applicants" onValueChange={(val) => {
                setCurrentTab(val);
                if (val === 'matches') fetchMatches();
            }} className="w-full">
                <TabsList className="w-full justify-start h-12 bg-transparent border-b p-0 gap-8 rounded-none mb-8">
                    <TabsTrigger value="details" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 font-bold text-xs text-muted-foreground data-[state=active]:text-foreground relative top-[1px]">Job overview</TabsTrigger>
                    <TabsTrigger value="applicants" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 font-bold text-xs text-muted-foreground data-[state=active]:text-foreground relative top-[1px]">
                        Applications <Badge className="ml-2 rounded-full h-4 px-1.5 text-[9px] bg-primary/10 text-primary border-none">{applications.length}</Badge>
                    </TabsTrigger>
                    <TabsTrigger value="matches" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 font-bold text-xs text-muted-foreground data-[state=active]:text-foreground relative top-[1px]">
                        Suggested talents <Badge variant="secondary" className="ml-2 rounded-full h-4 px-1.5 text-[9px] bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 border-none font-medium">Suggested</Badge>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="mt-0 p-0">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-2 space-y-12">
                            <div className="space-y-12">
                                <h3 className="text-xs font-bold text-muted-foreground/60 border-b border-muted/10 pb-3">
                                    Job overview
                                </h3>
                                <div className="space-y-12">
                                    <div>
                                        <h4 className="text-[11px] font-semibold text-muted-foreground/40 mb-6">Description</h4>
                                        <div className="prose prose-sm max-w-none text-muted-foreground/80 leading-relaxed text-base antialiased" dangerouslySetInnerHTML={{ __html: job.description || '<p>No description provided.</p>' }} />
                                    </div>
                                    {job.requirements && (
                                        <div>
                                            <h4 className="text-[11px] font-semibold text-muted-foreground/40 mb-6">Requirements</h4>
                                            <div className="text-sm text-muted-foreground font-medium leading-relaxed whitespace-pre-wrap">{job.requirements}</div>
                                        </div>
                                    )}
                                    {job.skills && (
                                        <div>
                                            <h4 className="text-[11px] font-semibold text-muted-foreground/40 mb-6">Key skills</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {Array.isArray(job.skills) ? 
                                                    job.skills.map((s: string) => <Badge key={s} variant="outline" className="rounded-md px-3 py-1 font-bold text-[10px] border-muted/40 text-muted-foreground/60 hover:text-primary hover:border-primary/50 transition-all lowercase">{s}</Badge>) : 
                                                    <Badge variant="outline" className="rounded-md px-3 py-1 font-bold text-[10px] border-muted/40 text-muted-foreground/60 hover:text-primary hover:border-primary/50 transition-all lowercase">{job.skills}</Badge>
                                                }
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <h3 className="text-xs font-bold text-muted-foreground/60 border-b border-muted/10 pb-3">Quick engagement</h3>
                            <div className="grid grid-cols-1 gap-4">
                                <div className="bg-muted/5 p-5 border border-muted/10">
                                    <p className="text-[10px] font-bold text-muted-foreground/40 mb-2">Discovery status</p>
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-xs font-bold text-foreground">Actively sourcing</span>
                                    </div>
                                </div>
                                <div className="bg-muted/5 p-5 border border-muted/10">
                                    <p className="text-[10px] font-bold text-muted-foreground/40 mb-2">Engagement</p>
                                    <div className="flex items-center gap-2">
                                        <Users size={14} className="text-primary/40" />
                                        <span className="text-xs font-bold text-foreground">{applications.length} Applicants found</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="applicants" className="mt-0 p-0">
                    <div className="space-y-8">
                        <div className="px-0 py-6 border-b border-muted/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div>
                                <h3 className="text-xs font-bold text-muted-foreground/60">Active Applicants</h3>
                                <p className="text-[11px] text-muted-foreground/40 font-medium mt-1">Found {filteredApplications.length} candidates for this position.</p>
                            </div>
                            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                                <div className="relative w-full md:w-64 group">
                                    <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30 group-focus-within:text-primary/50 transition-colors" />
                                    <Input
                                        placeholder="Search candidates..."
                                        className="pl-7 h-10 rounded-none bg-transparent border-0 border-b border-muted/20 focus-visible:ring-0 focus-visible:border-primary/50 text-[11px] font-medium placeholder:text-muted-foreground/20"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>

                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-full md:w-36 h-10 rounded-none bg-transparent border-0 border-b border-muted/20 focus:ring-0 text-[11px] font-bold py-0">
                                        <SelectValue placeholder="All Statuses" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-border/50 shadow-2xl">
                                        <SelectItem value="all">All Stages</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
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

                        <div className="p-0">
                            {filteredApplications.length === 0 ? (
                                <div className="text-center py-32 text-muted-foreground flex flex-col items-center gap-6">
                                    <Users className="h-12 w-12 opacity-30" />
                                    <p className="font-bold text-xl tracking-tight">{searchQuery || statusFilter !== 'all' ? 'No candidates match your filters.' : 'No candidates tracked yet.'}</p>
                                </div>
                            ) : (
                                <div className="space-y-0">
                                    {currentTab === 'applicants' && (
                                        <div className="flex items-center justify-between gap-4 py-3 px-4 md:px-6 border-b border-muted/10 font-medium text-[10px] text-muted-foreground bg-muted/[0.02]">
                                            <div className="flex-1 pl-12 text-[11px]">Candidate</div>
                                            <div className="hidden lg:block w-24 text-center text-[11px]">Fit score</div>
                                            <div className="w-48 text-right pr-4 md:pr-12 text-[11px]">Status / Applied</div>
                                        </div>
                                    )}
                                    {filteredApplications.map((app: any) => (
                                        <div key={app.id} 
                                            className="group flex items-center justify-between py-4 px-4 md:px-6 border-b border-muted/10 last:border-0 hover:bg-muted/30 transition-colors gap-4 cursor-pointer"
                                            onClick={() => navigate(`/dashboard/recruitment/employer/applications/${app.id}`, { state: { from: 'job', jobId: id } })}
                                        >
                                            <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                                                <Avatar className="h-8 md:h-9 w-8 md:w-9 border shrink-0">
                                                    <AvatarImage src={`/storage/${app.applicant?.avatar?.replace(/^\/?storage\//, '')}`} />
                                                    <AvatarFallback className="bg-primary/5 text-[9px] md:text-[10px] font-bold text-primary">{app.applicant?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                <div className="space-y-0 min-w-0 flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-bold text-sm md:text-base truncate pr-1 tracking-tight" title={app.applicant?.name}>
                                                            {app.applicant?.name}
                                                        </h3>
                                                        {!app.employer_viewed_at && (
                                                            <div className="h-1.5 w-1.5 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.4)] shrink-0 animate-pulse" />
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-[9px] md:text-[10px] text-muted-foreground font-medium truncate opacity-60">{app.applicant?.email}</p>
                                                        <span className="lg:hidden text-[9px] font-bold text-primary italic shrink-0">· {Math.round(app.match_score || 0)}% fit</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="w-32 md:w-48 flex items-center justify-end gap-3 md:gap-6 pr-4 md:pr-12 shrink-0">
                                                <div className="hidden lg:flex flex-col items-center w-24 text-center">
                                                    <span className={cn(
                                                        "text-lg font-bold tracking-tighter leading-none px-2 py-1 rounded-sm",
                                                        (app.match_score || 0) > 70 ? "text-emerald-500 bg-emerald-500/5" : "text-amber-500 bg-amber-500/5"
                                                    )}>
                                                        {Math.round(app.match_score || 0)}%
                                                    </span>
                                                </div>
                                                <div className="flex flex-col items-end gap-1">
                                                    <span className="capitalize font-bold text-xs text-primary whitespace-nowrap tracking-tight">
                                                        {app.status}
                                                    </span>
                                                    <span className="hidden sm:block text-[10px] font-medium text-muted-foreground opacity-30">
                                                        {format(new Date(app.created_at), 'MMM d, yyyy')}
                                                    </span>
                                                </div>
                                                <ChevronRight className="h-4 w-4 text-muted-foreground/30" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="py-8 px-6 border-t border-muted/10 bg-muted/5 flex justify-end">
                                <Button variant="link" asChild className="font-bold text-primary text-[11px] p-0 h-auto hover:no-underline">
                                    <Link to={`/dashboard/recruitment/employer/applications?job=${id}`}>
                                        View full pipeline <ChevronRight className="ml-1 h-3 w-3" />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="matches" className="mt-0 p-0">
                    <div className="space-y-0">
                        <div className="px-0 py-6 border-b border-muted/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div>
                                <h3 className="text-xs font-bold text-muted-foreground/60">Suggested Candidates</h3>
                                <p className="text-[11px] text-muted-foreground/40 font-medium mt-1">Sourcing registered talent who exceed the role requirements.</p>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => { setMatches([]); fetchMatches(); }} 
                                disabled={matchesLoading} 
                                className="h-10 px-0 font-bold text-[11px] text-muted-foreground/50 hover:text-primary hover:bg-transparent transition-all w-full md:w-auto flex items-center justify-start md:justify-end"
                            >
                                {matchesLoading ? <Loader2 className="h-4 w-4 animate-spin mr-3" /> : <TrendingUp size={14} className="mr-3 text-primary/40" />}
                                Refresh suggested talent
                            </Button>
                        </div>
                        <div className="p-0">
                            {matchesLoading ? (
                                <div className="flex flex-col items-center justify-center py-40 space-y-6">
                                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                    <p className="font-bold text-[11px] animate-pulse">Checking candidates...</p>
                                </div>
                            ) : (!matches || matches.length === 0) ? (
                                <div className="text-center py-32 text-muted-foreground flex flex-col items-center gap-6">
                                    <Users className="h-12 w-12 opacity-30" />
                                    <p className="font-bold text-xl tracking-tight">No Perfect Matches</p>
                                </div>
                            ) : (
                                <div className="space-y-0">
                                    <div className="flex items-center justify-between gap-4 py-3 px-4 md:px-6 border-b border-muted/10 font-medium text-[10px] text-muted-foreground bg-muted/[0.02]">
                                        <div className="flex-1 pl-12 text-[11px]">Candidate</div>
                                        <div className="hidden lg:block w-24 text-center text-[11px]">Fit score</div>
                                        <div className="w-48 text-right pr-4 md:pr-12 text-[11px]">Suitability / Tier</div>
                                    </div>
                                    {matches?.map((m: any, i: number) => (
                                        <div key={i} 
                                            className="group flex items-center justify-between py-4 px-4 md:px-6 border-b border-muted/10 last:border-0 hover:bg-muted/30 transition-colors gap-4 cursor-pointer"
                                            onClick={() => navigate(`/dashboard/recruitment/employer/candidates/${m.user?.id}?job_id=${id}`)}
                                        >
                                            <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                                                <Avatar className="h-8 md:h-9 w-8 md:w-9 border shrink-0">
                                                    <AvatarImage src={`/storage/${m.user?.avatar?.replace(/^\/?storage\//, '')}`} />
                                                    <AvatarFallback className="bg-primary/5 text-[9px] md:text-[10px] font-bold text-primary">{m.user?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                <div className="space-y-0 min-w-0 flex-1">
                                                    <h3 className="font-bold text-sm md:text-base truncate pr-2 tracking-tight" title={m.user?.name}>{m.user?.name}</h3>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-600 italic opacity-80">
                                                            <TrendingUp size={12} className="shrink-0" />
                                                            <span>{m.skill_match_percent || 0}% skill match</span>
                                                        </div>
                                                        {m.has_invited && (
                                                            <Badge variant="outline" className={cn(
                                                                "rounded-full px-2 py-0.5 font-bold text-[9px] tracking-tight uppercase border shadow-none shrink-0",
                                                                m.invitation_status === 'pending' && "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50",
                                                                m.invitation_status === 'accepted' && "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50",
                                                                m.invitation_status === 'rejected' && "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/50",
                                                                m.invitation_status === 'expired' && "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-950/20 dark:text-slate-400 dark:border-slate-900/50"
                                                            )}>
                                                                Invited ({m.invitation_status})
                                                            </Badge>
                                                        )}
                                                        <span className="lg:hidden text-[9px] font-bold text-primary italic shrink-0">· {Math.round(m.score || 0)}% fit</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="w-32 md:w-48 flex items-center justify-end gap-3 md:gap-6 pr-4 md:pr-12 shrink-0">
                                                <div className="hidden lg:flex flex-col items-center w-24 text-center">
                                                    <span className={cn(
                                                        "text-lg font-bold tracking-tighter leading-none px-2 py-1 rounded-sm",
                                                        (m.score || 0) > 70 ? "text-emerald-500 bg-emerald-500/5" : "text-amber-500 bg-amber-500/5"
                                                    )}>
                                                        {Math.round(m.score || 0)}%
                                                    </span>
                                                </div>
                                                <div className="flex flex-col items-end gap-1">
                                                    <span className={cn(
                                                        "font-bold text-xs whitespace-nowrap tracking-tight",
                                                        (m.score || 0) >= 80 ? "text-emerald-500" : 
                                                        (m.score || 0) >= 60 ? "text-amber-500" : "text-muted-foreground/60"
                                                    )}>
                                                        {(m.score || 0) >= 80 ? 'Premium match' : ((m.score || 0) >= 60 ? 'Strong match' : 'Potential')}
                                                    </span>
                                                    <span className="hidden sm:block text-[10px] font-medium text-muted-foreground opacity-30">
                                                        Suggested
                                                    </span>
                                                </div>
                                                <ChevronRight className="h-4 w-4 text-muted-foreground/30" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
            <JobFlierDialog open={isFlierOpen} onOpenChange={setIsFlierOpen} job={job} />
        </div>
    );
};

export default EmployerJobDetails;
