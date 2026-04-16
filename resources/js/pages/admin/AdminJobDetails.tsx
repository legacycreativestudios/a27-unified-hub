import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
    CheckCircle2,
    Building2,
    Clock,
    Edit,
    Eye,
    Search,
    Star,
    Trash2,
    Users,
    TrendingUp,
    MoreVertical,
    Loader2,
    ArrowLeft,
    ChevronRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { useAuth } from "@/contexts/AuthContext";

import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { useConfirm } from "@/hooks/useConfirm";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CandidateProfileDialog } from "@/components/recruitment/CandidateProfileDialog";

declare global {
    interface Window {
        axios: any;
    }
}
const axios = window.axios;

const AdminJobDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [job, setJob] = useState<any>(null);
    const [insights, setInsights] = useState<any>(null);
    const [applications, setApplications] = useState<any[]>([]);
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [matchesLoading, setMatchesLoading] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [note, setNote] = useState("");

    // Filter State
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    const { confirm } = useConfirm();

    // Profile Popup State
    const [profileDialogOpen, setProfileDialogOpen] = useState(false);
    const [selectedCandidateId, setSelectedCandidateId] = useState<number | string | null>(null);
    const [selectedCandidateName, setSelectedCandidateName] = useState("");
    const [currentTab, setCurrentTab] = useState("details");

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch all core data in parallel to avoid waterfalls
                const [jobRes, insightsRes, appsRes] = await Promise.all([
                    axios.get(`/jobs/${id}`),
                    axios.get(`/jobs/${id}/insights`),
                    axios.get(`/jobs/${id}/applications`)
                ]);

                const fetchedJob = jobRes.data.job;
                setJob(fetchedJob);
                setNote(fetchedJob.internal_notes || "");
                setInsights(insightsRes.data);
                setApplications(appsRes.data.data || appsRes.data);
                
            } catch (error) {
                toast.error("Failed to fetch job details");
                navigate("/dashboard/admin/recruitment");
            } finally {
                setLoading(false);
            }
        };

        if (id && user) fetchData();
    }, [id, navigate, user]);

    const fetchMatches = async () => {
        if (!id || matches.length > 0) return;
        setMatchesLoading(true);
        try {
            const { data } = await axios.get(`/jobs/${id}/matches`);
            setMatches(data);
        } catch (error) {
            toast.error("Failed to fetch matches");
        } finally {
            setMatchesLoading(false);
        }
    };

    const handleStatusChange = async (status: 'active' | 'rejected' | 'closed') => {
        const isConfirmed = await confirm({
            title: status === 'active' ? 'Approve Job Listing' : (status === 'closed' ? 'Close Job Listing' : 'Reject Job Listing'),
            description: `Are you sure you want to ${status === 'active' ? 'approve' : (status === 'closed' ? 'close' : 'reject')} this job?`,
            variant: status === 'rejected' ? 'destructive' : 'default',
            confirmText: status.charAt(0).toUpperCase() + status.slice(1),
        });
        if (!isConfirmed) return;

        setProcessing(true);
        try {
            if (status === 'closed') {
                await axios.post(`/jobs/${id}/close`);
            } else {
                await axios.put(`/admin/jobs/${id}/status`, { status });
            }
            toast.success(`Job Updated Successfully`);
            // Refresh
            const { data } = await axios.get(`/jobs/${id}`);
            setJob(data.job);
        } catch (error) {
            console.error(error);
            toast.error("Failed to update status");
        } finally {
            setProcessing(false);
        }
    };

    const handleToggleFeatured = async () => {
        setProcessing(true);
        try {
            await axios.post(`/admin/jobs/${id}/toggle-featured`);
            setJob({ ...job, is_featured: job.is_featured ? 0 : 1 });
            toast.success(job.is_featured ? "Job removed from featured" : "Job marked as featured");
        } catch (error) {
            toast.error("Failed to update featured status");
        } finally {
            setProcessing(false);
        }
    };

    const handleDeleteJob = async () => {
        const isConfirmed = await confirm({
            title: "Delete Job Listing",
            description: "Are you sure? This will permanently remove the job and all associated applications.",
            variant: "destructive",
            confirmText: "Delete Permanently",
        });

        if (!isConfirmed) return;

        setProcessing(true);
        try {
            await axios.delete(`/jobs/${id}`);
            toast.success("Job deleted");
            navigate("/dashboard/admin/recruitment");
        } catch (error) {
            toast.error("Failed to delete job");
            setProcessing(false);
        }
    };

    const handleSaveNote = async () => {
        setProcessing(true);
        try {
            await axios.put(`/jobs/${id}/internal-notes`, { internal_notes: note });
            toast.success("Internal note updated successfully");
            // Update local state
            setJob((prev: any) => prev ? { ...prev, internal_notes: note } : null);
        } catch (error) {
            console.error("Failed to save note:", error);
            toast.error("Failed to update note");
        } finally {
            setProcessing(false);
        }
    };

    if (!user) return null;

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto space-y-6">
                <Skeleton className="h-10 w-1/3" />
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

        const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="max-w-6xl mx-auto space-y-0 pb-20 border-x-0 md:border-x border-muted/10 min-h-screen">
            <Tabs defaultValue="details" onValueChange={(val) => {
                setCurrentTab(val);
                if (val === 'matches') fetchMatches();
            }} className="space-y-0">
                {/* Zero-Box Header Section */}
                <div className="px-4 md:px-6 py-6 border-b border-muted/10">
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" className="h-6 px-0 hover:bg-transparent text-muted-foreground/40 hover:text-primary transition-colors text-[10px] font-medium" onClick={() => navigate("/dashboard/admin/recruitment")}>
                                <ArrowLeft size={12} className="mr-2" />
                                Go back
                            </Button>
                        </div>

                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-4">
                                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">{job.title}</h1>
                                    <Badge variant={job.status === 'active' ? 'default' : 'secondary'} className="rounded-none px-2 py-0.5 font-bold text-[10px] bg-primary/10 text-primary border-none">
                                        {job.status}
                                    </Badge>
                                </div>
                                <div className="flex flex-wrap items-center gap-6 text-[10px] font-medium text-muted-foreground/50">
                                    <div className="flex items-center gap-2">
                                        <Building2 size={13} className="text-primary/40" />
                                        <span>{job.employer?.company_name || job.employer?.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock size={13} />
                                        <span>{format(new Date(job.created_at), 'MMMM d, yyyy')}</span>
                                    </div>
                                    <div className="opacity-30">Reference: #{id}</div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 w-full md:w-auto">
                                <Button asChild variant="outline" size="sm" className="flex-1 md:flex-none h-10 px-6 font-bold text-[11px] border-muted/30 hover:bg-primary/5 hover:text-primary transition-all rounded-none">
                                    <a href={`/jobs/${job.slug || id}`} target="_blank" rel="noopener noreferrer">
                                        <Eye size={14} className="mr-2" /> View portal
                                    </a>
                                </Button>
                                <Button asChild variant="outline" size="sm" className="flex-1 md:flex-none h-10 px-6 font-bold text-[11px] border-muted/30 hover:bg-primary/5 hover:text-primary transition-all rounded-none">
                                    <Link to={`/dashboard/admin/jobs/${id}/edit`}>
                                        <Edit size={14} className="mr-2" /> Edit job
                                    </Link>
                                </Button>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="sm" className="h-10 px-4 border-muted/30 hover:bg-primary/5 transition-all rounded-none">
                                            <MoreVertical size={16} />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-64 rounded-xl border-border/50 shadow-2xl p-2">
                                        <DropdownMenuLabel className="px-3 pb-2 text-[10px] font-bold text-muted-foreground/50">Quick actions</DropdownMenuLabel>
                                        {job.status !== 'active' && (
                                            <DropdownMenuItem onClick={() => handleStatusChange('active')} className="py-3 cursor-pointer focus:bg-emerald-500/10 rounded-none">
                                                <CheckCircle2 size={16} className="mr-3 text-emerald-500" />
                                                <span className="font-bold text-xs">Approve listing</span>
                                            </DropdownMenuItem>
                                        )}
                                        {job.status === 'active' && (
                                            <DropdownMenuItem onClick={() => handleStatusChange('closed')} className="py-3 cursor-pointer focus:bg-amber-500/10 rounded-none" disabled={processing}>
                                                <Clock size={16} className="mr-3 text-amber-500" />
                                                <span className="font-bold text-xs">Close listing</span>
                                            </DropdownMenuItem>
                                        )}
                                        <DropdownMenuSeparator className="rounded-none bg-muted/10" />
                                        <DropdownMenuItem onClick={handleToggleFeatured} className="py-3 cursor-pointer rounded-none" disabled={processing}>
                                            <Star size={16} className={`mr-3 ${job.is_featured ? 'text-muted-foreground' : 'text-amber-500'}`} fill={job.is_featured ? "none" : "currentColor"} />
                                            <span className="font-bold text-xs">{job.is_featured ? 'Remove from featured' : 'Mark as featured'}</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator className="rounded-none bg-muted/10" />
                                        <DropdownMenuItem onClick={handleDeleteJob} className="py-3 cursor-pointer text-destructive focus:bg-destructive/10 rounded-none" disabled={processing}>
                                            <Trash2 size={16} className="mr-3" />
                                            <span className="font-bold text-xs">Delete permanently</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Zero-Box Visibility Configuration Row */}
                <div className="px-4 md:px-6 py-4 border-b border-muted/10 bg-muted/[0.02]">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3">
                            <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">Promote this job</span>
                            <Switch checked={job.is_featured === 1} onCheckedChange={() => handleToggleFeatured()} />
                            <span className="text-[11px] font-semibold text-foreground">{job.is_featured ? 'Featured listing' : 'Standard listing'}</span>
                        </div>
                    </div>
                </div>
                {/* Zero-Box High-Density Stats Bar - 4 Columns Mobile/Desktop - Color Coded */}
                <div className="grid grid-cols-4 items-start py-6 border-b border-muted/10 px-4 md:px-6 bg-muted/[0.01]">
                        <div className="flex flex-col gap-1 px-1">
                            <span className="text-[10px] font-bold text-muted-foreground/50">Views</span>
                            <div className="flex items-center">
                                <span className="text-xl sm:text-2xl font-bold tracking-tight text-indigo-500">{insights?.views || job.views_count || 0}</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-1 border-l border-muted/20 px-2 sm:pl-8">
                            <span className="text-[10px] font-bold text-muted-foreground/50">Applications</span>
                            <div className="flex items-center">
                                <span className="text-xl sm:text-2xl font-bold tracking-tight text-emerald-500">{insights?.total_applications || job.applications_count || 0}</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-1 border-l border-muted/20 px-2 sm:pl-8">
                            <span className="text-[10px] font-bold text-muted-foreground/50">Budget</span>
                            <div className="flex flex-col">
                                <span className="text-sm sm:text-base font-bold tracking-tight text-amber-500">
                                    {job.salary_min ? `₦${(job.salary_min / 1000).toFixed(0)}k+` : 'Flexible'}
                                </span>
                                <span className="hidden sm:inline text-[9px] font-medium text-muted-foreground opacity-60 italic">Market rate</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-1 border-l border-muted/20 px-2 sm:pl-8">
                            <span className="text-[10px] font-bold text-muted-foreground/50">Role type</span>
                            <div className="flex flex-col">
                                <span className="text-sm sm:text-base font-bold tracking-tight capitalize truncate text-violet-500">{job.job_type?.split('-')[0]}</span>
                                <span className="hidden sm:inline text-[9px] font-medium text-muted-foreground opacity-60 italic">Contract</span>
                            </div>
                        </div>
                    </div>

                    {/* Minimalist Tabs Header */}
                {/* Minimalist Tabs Header with Integrated Controls */}
                <div className="pt-2 border-b border-muted/10 flex flex-col md:flex-row md:items-center justify-between gap-4 px-4 md:px-6 bg-muted/[0.02]">
                    <TabsList className="h-10 bg-transparent p-0 justify-start gap-8 md:gap-12 rounded-none">
                            <TabsTrigger
                                value="details"
                                className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 font-bold text-xs text-muted-foreground/60 data-[state=active]:text-foreground transition-all"
                            >
                                Job details
                            </TabsTrigger>
                            <TabsTrigger
                                value="applicants"
                                className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 font-bold text-xs text-muted-foreground/60 data-[state=active]:text-foreground transition-all flex items-center gap-2"
                            >
                                Applications
                                {(insights?.total_applications > 0 || job.applications_count > 0) && (
                                    <span className="bg-primary/5 text-primary text-[10px] font-bold px-1.5 rounded-full">
                                        {insights?.total_applications || job.applications_count}
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger
                                value="matches"
                                className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 font-bold text-xs text-muted-foreground/60 data-[state=active]:text-foreground transition-all flex items-center gap-2"
                            >
                                Candidates
                            </TabsTrigger>
                        </TabsList>

                        {/* Integrated Contextual Controls */}
                        <div className="h-auto md:h-10 flex items-center justify-start md:justify-end gap-3 md:gap-4 pb-4 md:pb-0 w-full md:w-auto">
                            {currentTab === 'applicants' && (
                                <div className="flex items-center gap-3 w-full md:w-auto animate-in fade-in slide-in-from-right-2 duration-300">
                                    <div className="relative flex-1 md:w-60 group">
                                        <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30 group-focus-within:text-primary/50 transition-colors" />
                                        <Input
                                            placeholder="Search name/email..."
                                            className="pl-7 h-10 md:h-8 rounded-none bg-transparent border-0 border-b border-muted/20 focus-visible:ring-0 focus-visible:border-primary/50 text-xs md:text-[11px] font-medium placeholder:text-muted-foreground/30"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                                        <SelectTrigger className="w-32 md:w-28 h-10 md:h-8 rounded-none bg-transparent border-0 border-b border-muted/20 focus:ring-0 text-[11px] font-medium py-0">
                                            <SelectValue placeholder="All" />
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
                            )}

                            {currentTab === 'matches' && (
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={() => { setMatches([]); fetchMatches(); }} 
                                    disabled={matchesLoading} 
                                    className="h-10 md:h-8 px-4 md:px-0 font-medium text-[11px] text-muted-foreground/50 hover:text-primary hover:bg-transparent transition-all animate-in fade-in slide-in-from-right-2 w-full md:w-auto justify-start md:justify-end rounded-none"
                                >
                                    <TrendingUp size={14} className="mr-2 text-primary/40" />
                                    Refresh suggested talent
                                </Button>
                            )}
                        </div>
                    </div>

                <TabsContent value="details" className="mt-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-2 space-y-8">
                            <div className="space-y-12">
                                <h3 className="text-xs font-bold text-muted-foreground/60 border-b border-muted/10 pb-3">
                                    Job overview
                                </h3>
                                <div className="space-y-12">
                                    <div>
                                        <h4 className="text-[11px] font-semibold text-muted-foreground/40 mb-6">Description</h4>
                                        <div className="prose prose-sm max-w-none text-muted-foreground/90 leading-relaxed text-base antialiased" dangerouslySetInnerHTML={{ __html: job.description || '<p>No description provided.</p>' }} />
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
                                                {Array.isArray(job.skills) ? job.skills.map((s: string) => <Badge key={s} variant="outline" className="rounded-md px-3 py-1 font-bold text-[10px] border-muted/40 text-muted-foreground/60 hover:text-primary hover:border-primary/50 transition-all">{s}</Badge>) : <Badge variant="outline" className="rounded-md px-3 py-1 font-bold text-[10px] border-muted/40 text-muted-foreground/60 hover:text-primary hover:border-primary/50 transition-all">{job.skills}</Badge>}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Only show Employer Details if NOT posted by an admin */}
                        {job.employer?.role !== 'admin' && (
                            <div className="space-y-8">
                                <div className="space-y-10">
                                    <h3 className="text-xs font-bold text-muted-foreground/60 border-b border-muted/10 pb-3">About employer</h3>
                                    <div className="space-y-10">
                                        <Link to={`/dashboard/admin/users/${job.employer_id}`} className="flex items-center gap-4 transition-all group">
                                            <Avatar className="h-12 w-12 grayscale hover:grayscale-0 transition-all border">
                                                <AvatarImage src={`/storage/${job.employer?.avatar?.replace(/^\/?storage\//, '')}`} />
                                                <AvatarFallback className="bg-muted text-muted-foreground font-bold text-lg">{job.employer?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                            </Avatar>
                                            <div className="overflow-hidden space-y-0">
                                                <p className="font-bold truncate group-hover:text-primary transition-colors text-base tracking-tight">{job.employer?.company_name || job.employer?.name}</p>
                                                <p className="text-[10px] text-muted-foreground/50 truncate font-semibold">{job.employer?.email}</p>
                                            </div>
                                        </Link>

                                        <div className="space-y-4 pt-6 border-t border-muted/10">
                                            <p className="text-[11px] font-semibold text-muted-foreground/40">Admin notes</p>
                                            <Textarea
                                                className="w-full min-h-[160px] p-0 text-sm bg-transparent border-none focus-visible:ring-0 leading-relaxed resize-none font-medium text-muted-foreground/70"
                                                placeholder="Enter audit notes..."
                                                value={note}
                                                onChange={(e) => setNote(e.target.value)}
                                                disabled={processing}
                                            />
                                            <Button variant="ghost" className="h-10 px-0 font-bold text-[10px] text-muted-foreground/40 hover:text-primary hover:bg-transparent transition-all" onClick={handleSaveNote} disabled={processing}>
                                                {processing ? <Loader2 className="animate-spin" /> : "Save notes"}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Admins internal notes fallback */}
                        {job.employer?.role === 'admin' && (
                            <div className="space-y-10">
                                <h3 className="text-xs font-bold text-muted-foreground/60 border-b border-muted/10 pb-3">Internal findings</h3>
                                <div className="space-y-4">
                                    <Textarea
                                        className="w-full min-h-[160px] p-0 text-sm bg-transparent border-none focus-visible:ring-0 leading-relaxed resize-none font-medium text-muted-foreground/70"
                                        placeholder="Write internal findings or audit notes here..."
                                        value={note}
                                        onChange={(e) => setNote(e.target.value)}
                                        disabled={processing}
                                    />
                                    <Button variant="ghost" className="h-10 px-0 font-bold text-[10px] text-muted-foreground/40 hover:text-primary hover:bg-transparent transition-all" onClick={handleSaveNote} disabled={processing}>
                                        {processing ? <Loader2 className="animate-spin" /> : "Save Audit Note"}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="applicants" className="mt-0 p-0">
                    <div className="space-y-8">
                        {/* Tab header controls moved to header row */}

                        <div className="space-y-0">
                            <div className="flex items-center justify-between gap-4 py-3 px-4 md:px-6 border-b border-muted/10 font-medium text-[10px] text-muted-foreground bg-muted/5">
                                <div className="flex-1 pl-12 text-[11px]">Candidate</div>
                                <div className="hidden lg:block w-24 text-center text-[11px]">Fit score</div>
                                <div className="w-32 md:w-48 text-right pr-4 md:pr-12 text-[11px]">Current status</div>
                            </div>

                            {filteredApplications.length === 0 ? (
                                <div className="text-center py-24 text-muted-foreground text-sm italic bg-muted/5">
                                    {searchQuery || statusFilter !== 'all' ? 'No candidates match your filters.' : 'No candidates tracked yet.'}
                                </div>
                            ) : (
                                filteredApplications.map((app: any) => (
                                    <div key={app.id} 
                                        className="group flex items-center justify-between py-4 px-4 md:px-6 border-b border-muted/10 last:border-0 hover:bg-muted/30 transition-colors gap-4 cursor-pointer"
                                        onClick={() => {
                                            setSelectedCandidateId(app.applicant_id);
                                            setSelectedCandidateName(app.applicant?.name);
                                            setProfileDialogOpen(true);
                                        }}
                                    >
                                        <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                                            <Avatar className="h-8 md:h-9 w-8 md:w-9 border shrink-0">
                                                <AvatarImage src={`/storage/${app.applicant?.avatar?.replace(/^\/?storage\//, '')}`} />
                                                <AvatarFallback className="bg-primary/5 text-[9px] md:text-[10px] font-bold text-primary">{app.applicant?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                            </Avatar>
                                            <div className="space-y-0 min-w-0 flex-1">
                                                <h3 className="font-bold text-sm md:text-base truncate pr-2" title={app.applicant?.name}>{app.applicant?.name}</h3>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-[9px] md:text-[10px] text-muted-foreground font-medium truncate">{app.applicant?.email}</p>
                                                    <span className="lg:hidden text-[9px] font-bold text-primary italic shrink-0">· {Math.round(app.match_score || 0)}% fit</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="w-32 md:w-48 flex items-center justify-end gap-3 md:gap-6 pr-4 md:pr-12 shrink-0">
                                            <div className="hidden lg:flex flex-col items-center w-24">
                                                <span className={cn(
                                                    "text-lg font-bold tracking-tighter leading-none",
                                                    (app.match_score || 0) > 70 ? "text-emerald-500" : "text-amber-500"
                                                )}>
                                                    {Math.round(app.match_score || 0)}%
                                                </span>
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                            <span className={cn(
                                                "font-semibold text-xs whitespace-nowrap",
                                                app.status === 'hired' ? "text-emerald-500" :
                                                app.status === 'interviewed' ? "text-amber-500" :
                                                app.status === 'shortlisted' ? "text-indigo-500" :
                                                app.status === 'rejected' ? "text-rose-500" : "text-muted-foreground/60"
                                            )}>
                                                {app.status}
                                            </span>
                                                <span className="hidden sm:block text-[10px] font-medium text-muted-foreground opacity-60">
                                                    {format(new Date(app.created_at), 'MMM d')}
                                                </span>
                                            </div>
                                            <ChevronRight className="h-4 w-4 text-muted-foreground/30" />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="matches" className="mt-0 p-0">
                    <div className="space-y-0">
                        {matchesLoading ? (
                            <div className="flex flex-col items-center justify-center py-40 space-y-6">
                                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                <p className="font-semibold text-[11px] animate-pulse">Checking candidates...</p>
                            </div>
                        ) : (!matches || matches.length === 0) ? (
                            <div className="text-center py-32 text-muted-foreground flex flex-col items-center gap-6">
                                <Users className="h-12 w-12 opacity-30" />
                                <p className="font-bold text-xl tracking-tight">No Perfect Matches</p>
                            </div>
                        ) : (
                            <div className="space-y-0">
                                <div className="flex items-center justify-between gap-4 py-3 px-4 md:px-6 border-b border-muted/10 font-medium text-[10px] text-muted-foreground bg-muted/5">
                                    <div className="flex-1 pl-12 text-[11px]">Candidate</div>
                                    <div className="hidden lg:block w-24 text-center text-[11px]">Fit score</div>
                                    <div className="w-32 md:w-48 text-right pr-4 md:pr-12 text-[11px]">Suitability / Tier</div>
                                </div>
                                {matches.map((m: any) => (
                                    <div key={m.user?.id} 
                                        className="group flex items-center justify-between py-4 px-4 md:px-6 border-b border-muted/10 last:border-0 hover:bg-muted/30 transition-colors gap-4 cursor-pointer"
                                        onClick={() => {
                                            setSelectedCandidateId(m.user?.id);
                                            setSelectedCandidateName(m.user?.name);
                                            setProfileDialogOpen(true);
                                        }}
                                    >
                                        <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                                            <Avatar className="h-8 md:h-9 w-8 md:w-9 border shrink-0">
                                                <AvatarImage src={`/storage/${m.user?.avatar?.replace(/^\/?storage\//, '')}`} />
                                                <AvatarFallback className="bg-primary/5 text-[9px] md:text-[10px] font-bold text-primary">{m.user?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                            </Avatar>
                                            <div className="space-y-0 min-w-0 flex-1">
                                                <h3 className="font-bold text-sm md:text-base truncate pr-2" title={m.user?.name}>{m.user?.name}</h3>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-[9px] md:text-[10px] text-muted-foreground font-medium truncate">{m.user?.email}</p>
                                                    <span className="lg:hidden text-[9px] font-bold text-primary italic shrink-0">· {Math.round(m.score || 0)}% fit</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="w-32 md:w-48 flex items-center justify-end gap-3 md:gap-6 pr-4 md:pr-12 shrink-0">
                                            <div className="hidden lg:flex flex-col items-center w-24">
                                                <span className={cn(
                                                    "text-lg font-bold tracking-tighter leading-none",
                                                    (m.score || 0) > 70 ? "text-emerald-500" : "text-amber-500"
                                                )}>
                                                    {Math.round(m.score || 0)}%
                                                </span>
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                <span className={cn(
                                                    "font-semibold text-xs whitespace-nowrap",
                                                    (m.score || 0) >= 80 ? "text-emerald-500" : 
                                                    (m.score || 0) >= 60 ? "text-amber-500" : "text-muted-foreground/60"
                                                )}>
                                                    {(m.score || 0) >= 80 ? 'Premium match' : ((m.score || 0) >= 60 ? 'Strong match' : 'Potential')}
                                                </span>
                                                <span className="hidden sm:block text-[10px] font-medium text-muted-foreground opacity-60">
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
                </TabsContent>
            </Tabs>

            <CandidateProfileDialog
                open={profileDialogOpen}
                onOpenChange={setProfileDialogOpen}
                candidateId={selectedCandidateId}
                jobId={id ?? null}
                candidateName={selectedCandidateName}
            />
        </div>
    );
};

export default AdminJobDetails;
