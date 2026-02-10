import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
    CheckCircle2,
    Building2,
    Clock,
    Edit,
    Eye,
    X,
    Star,
    Trash2,
    Users,
    DollarSign,
    Briefcase,
    FileText,
    TrendingUp,
    Sparkles,
    Loader2,
    Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { isSameDay } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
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
    const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);

    const { confirm } = useConfirm();

    // Profile Popup State
    const [profileDialogOpen, setProfileDialogOpen] = useState(false);
    const [selectedCandidateId, setSelectedCandidateId] = useState<number | string | null>(null);
    const [selectedCandidateName, setSelectedCandidateName] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. Fetch Job Details first (Always allowed for Admin)
                const { data: jobData } = await axios.get(`/jobs/${id}`);
                const fetchedJob = jobData.job;
                setJob(fetchedJob);
                setNote(fetchedJob.internal_notes || "");

                // 2. Fetch Sensitive Data (Always for Admin in this view)
                try {
                    const [insightsRes, appsRes] = await Promise.all([
                        axios.get(`/jobs/${id}/insights`),
                        axios.get(`/jobs/${id}/applications`)
                    ]);
                    setInsights(insightsRes.data);
                    setApplications(appsRes.data.data || appsRes.data);
                } catch (err) {
                    console.warn("Could not fetch insights/applications", err);
                }
            } catch (error) {
                toast.error("Failed to fetch job details");
                navigate("/dashboard/admin/jobs");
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
            setJob({ ...job, is_featured: !job.is_featured });
            toast.success(job.is_featured ? "Job unfeatured" : "Job marked as featured");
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
            navigate("/dashboard/admin/jobs");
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
            <DashboardLayout>
                <div className="max-w-4xl mx-auto space-y-6">
                    <Skeleton className="h-10 w-1/3" />
                    <Skeleton className="h-[400px] w-full" />
                </div>
            </DashboardLayout>
        );
    }

    if (!job) return null;

    const filteredApplications = applications.filter(app => {
        // Search Filter
        const matchesSearch = searchQuery === "" ||
            app.applicant?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.applicant?.email?.toLowerCase().includes(searchQuery.toLowerCase());

        // Date Filter
        const matchesDate = !dateFilter || isSameDay(new Date(app.created_at), dateFilter);

        // Status Filter
        const matchesStatus = statusFilter === 'all' || app.status === statusFilter;

        return matchesSearch && matchesDate && matchesStatus;
    });

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto space-y-6 pb-20">
                <Tabs defaultValue="details" onValueChange={(val) => val === 'matches' && fetchMatches()} className="space-y-8">
                    {/* Hero Section */}
                    <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-b from-card/80 to-card/40 backdrop-blur-xl">
                        {/* Decorative background glow */}
                        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

                        <div className="p-8 md:p-10 relative z-10">
                            {/* Header Line 1: Back + Title + Status */}
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                                <div className="flex items-start gap-5">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">{job.title}</h1>
                                            {job.is_featured && (
                                                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                                                    <Star size={10} fill="currentColor" /> Featured
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-medium">
                                            <Badge variant={job.status === 'active' ? 'default' : 'secondary'} className="rounded-lg px-2.5 py-0.5 font-bold uppercase text-[10px] tracking-widest shadow-none">
                                                {job.status}
                                            </Badge>
                                            <div className="flex items-center gap-1.5">
                                                <Building2 size={14} className="text-primary/70" />
                                                <span>{job.employer?.company_name || job.employer?.name}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 font-mono text-xs opacity-70">
                                                <span>ID: #{id}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Clock size={14} className="text-primary/70" />
                                                <span>{format(new Date(job.created_at), 'MMM d, yyyy')}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-3 w-full md:w-auto">
                                    <Button asChild variant="outline" className="flex-1 md:flex-none rounded-xl h-11 border-white/5 bg-white/5 hover:bg-white/10 font-semibold">
                                        <Link to={`/dashboard/admin/jobs/${id}/edit`}>
                                            <Edit size={16} className="mr-2 opacity-70" /> Edit
                                        </Link>
                                    </Button>
                                    <Button asChild variant="outline" className="flex-1 md:flex-none rounded-xl h-11 border-white/5 bg-white/5 hover:bg-white/10 font-semibold">
                                        <a href={`/jobs/${job.slug || id}`} target="_blank" rel="noopener noreferrer">
                                            <Eye size={16} className="mr-2 opacity-70" /> View Live
                                        </a>
                                    </Button>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="secondary" className="flex-1 md:flex-none rounded-xl h-11 font-bold">
                                                Actions...
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-64 p-2 rounded-2xl border-border/50">
                                            <DropdownMenuLabel className="px-3 pb-2 text-xs font-bold uppercase text-muted-foreground tracking-widest">Listing Control</DropdownMenuLabel>
                                            {job.status !== 'active' && (
                                                <DropdownMenuItem onClick={() => handleStatusChange('active')} className="rounded-xl py-3 cursor-pointer">
                                                    <CheckCircle2 size={18} className="mr-3 text-emerald-500" />
                                                    <span className="font-bold">Approve Listing</span>
                                                </DropdownMenuItem>
                                            )}
                                            {job.status !== 'rejected' && job.status !== 'closed' && (
                                                <DropdownMenuItem onClick={() => handleStatusChange('rejected')} className="rounded-xl py-3 cursor-pointer text-destructive">
                                                    <X size={18} className="mr-3 shrink-0" />
                                                    <span className="font-bold">Reject Listing</span>
                                                </DropdownMenuItem>
                                            )}
                                            {job.status === 'active' && (
                                                <DropdownMenuItem onClick={() => handleStatusChange('closed')} className="rounded-xl py-3 cursor-pointer" disabled={processing}>
                                                    <Clock size={18} className="mr-3 text-amber-500" />
                                                    <span className="font-bold">Close Listing</span>
                                                </DropdownMenuItem>
                                            )}
                                            <DropdownMenuSeparator className="my-2" />
                                            <DropdownMenuItem onClick={handleToggleFeatured} className="rounded-xl py-3 cursor-pointer" disabled={processing}>
                                                <Star size={18} className={`mr-3 ${job.is_featured ? 'text-muted-foreground' : 'text-amber-500'}`} fill={job.is_featured ? "none" : "currentColor"} />
                                                <span className="font-bold">{job.is_featured ? 'Remove Featured' : 'Mark as Featured'}</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator className="my-2" />
                                            <DropdownMenuItem onClick={handleDeleteJob} className="rounded-xl py-3 cursor-pointer text-destructive focus:bg-destructive/10" disabled={processing}>
                                                <Trash2 size={18} className="mr-3" />
                                                <span className="font-bold">Permanent Delete</span>
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>

                            {/* Modern Stats Grid */}
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="bg-background/40 backdrop-blur-sm border border-white/5 rounded-2xl p-5 hover:bg-background/60 transition-colors cursor-default group">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Views</p>
                                        <div className="bg-blue-500/10 p-2 rounded-xl text-blue-500 group-hover:scale-110 transition-transform">
                                            <Eye size={18} />
                                        </div>
                                    </div>
                                    <h3 className="text-2xl font-bold">{insights?.views || job.views_count || 0}</h3>
                                </div>

                                <div className="bg-background/40 backdrop-blur-sm border border-white/5 rounded-2xl p-5 hover:bg-background/60 transition-colors cursor-default group">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Applications</p>
                                        <div className="bg-emerald-500/10 p-2 rounded-xl text-emerald-500 group-hover:scale-110 transition-transform">
                                            <Users size={18} />
                                        </div>
                                    </div>
                                    <h3 className="text-2xl font-bold">{insights?.total_applications || job.applications_count || 0}</h3>
                                </div>

                                <div className="bg-background/40 backdrop-blur-sm border border-white/5 rounded-2xl p-5 hover:bg-background/60 transition-colors cursor-default group">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Salary</p>
                                        <div className="bg-amber-500/10 p-2 rounded-xl text-amber-500 group-hover:scale-110 transition-transform">
                                            <DollarSign size={18} />
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-bold truncate" title={job.salary_min ? `₦${(job.salary_min / 1000).toFixed(0)}k - ₦${(job.salary_max / 1000).toFixed(0)}k` : 'Negotiable'}>
                                        {job.salary_min ? `₦${(job.salary_min / 1000).toFixed(0)}k+` : 'Negotiable'}
                                    </h3>
                                </div>

                                <div className="bg-background/40 backdrop-blur-sm border border-white/5 rounded-2xl p-5 hover:bg-background/60 transition-colors cursor-default group">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Type</p>
                                        <div className="bg-purple-500/10 p-2 rounded-xl text-purple-500 group-hover:scale-110 transition-transform">
                                            <Briefcase size={18} />
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-bold capitalize">{job.job_type?.replace('-', ' ') || 'Unspecified Type'}</h3>
                                </div>
                            </div>
                        </div>

                        {/* Integrated Tab Navigation Bar */}
                        <div className="px-8 pb-0 pt-2 border-t border-white/5 bg-black/20">
                            <TabsList className="h-16 bg-transparent p-0 w-full justify-start gap-8 overflow-x-auto whitespace-nowrap scrollbar-hide">
                                <TabsTrigger
                                    value="details"
                                    className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-1 font-bold text-sm uppercase tracking-widest text-muted-foreground data-[state=active]:text-foreground transition-all"
                                >
                                    Overview
                                </TabsTrigger>
                                <>
                                    <TabsTrigger
                                        value="applicants"
                                        className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-1 font-bold text-sm uppercase tracking-widest text-muted-foreground data-[state=active]:text-foreground transition-all"
                                    >
                                        Applicants
                                        {(insights?.total_applications > 0 || job.applications_count > 0) && (
                                            <span className="ml-2.5 bg-primary/20 text-primary text-[10px] px-2 py-0.5 rounded-full">
                                                {insights?.total_applications || job.applications_count}
                                            </span>
                                        )}
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="matches"
                                        className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-1 font-bold text-sm uppercase tracking-widest text-muted-foreground data-[state=active]:text-foreground transition-all group"
                                    >
                                        Talent Match
                                        <Sparkles size={14} className="ml-2 text-muted-foreground group-data-[state=active]:text-amber-500 transition-colors" />
                                    </TabsTrigger>
                                </>
                            </TabsList>
                        </div>
                    </div>

                    <TabsContent value="details" className="mt-8">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="md:col-span-2 space-y-8">
                                <div className="bg-card rounded-3xl border p-6 md:p-10">
                                    <h3 className="text-lg font-bold mb-8 flex items-center gap-3 tracking-tight">
                                        <div className="bg-primary/10 p-2 rounded-xl text-primary"><FileText size={20} /></div>
                                        Description & Requirements
                                    </h3>
                                    <div className="space-y-10">
                                        <div>
                                            <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-[0.2em] mb-6">Position Overview</h4>
                                            <div className="prose prose-sm max-w-none text-muted-foreground/90 leading-relaxed text-base" dangerouslySetInnerHTML={{ __html: job.description || '<p>No description provided.</p>' }} />
                                        </div>
                                        {job.requirements && (
                                            <div>
                                                <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-[0.2em] mb-6">Core Requirements</h4>
                                                <div className="text-sm md:text-base text-muted-foreground/90 leading-relaxed whitespace-pre-wrap bg-muted/20 p-6 md:p-8 rounded-2xl border border-dashed border-border/60">{job.requirements}</div>
                                            </div>
                                        )}
                                        {job.skills && (
                                            <div>
                                                <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-[0.2em] mb-6">Tech Stack & Tools</h4>
                                                <div className="flex flex-wrap gap-2.5">
                                                    {Array.isArray(job.skills) ? job.skills.map((s: string) => <Badge key={s} variant="secondary" className="rounded-full px-5 py-2 font-semibold bg-muted/40 hover:bg-muted/60">{s}</Badge>) : <Badge variant="secondary" className="rounded-full px-5 py-2 font-semibold bg-muted/40 hover:bg-muted/60">{job.skills}</Badge>}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Only show Employer Details if NOT posted by an admin */}
                            {job.employer?.role !== 'admin' && (
                                <div className="space-y-8">
                                    <div className="bg-card rounded-3xl border p-6 md:p-10">
                                        <h3 className="text-lg font-bold mb-8 tracking-tight">Employer Hub</h3>
                                        <div className="space-y-8">
                                            <Link to={`/dashboard/admin/users/${job.employer_id}`} className="flex items-center gap-4 p-5 rounded-3xl border bg-muted/10 hover:bg-muted/30 transition-all group border-dashed">
                                                <Avatar className="h-14 w-14 border-4 border-background">
                                                    <AvatarImage src={`/storage/${job.employer?.avatar?.replace(/^\/?storage\//, '')}`} />
                                                    <AvatarFallback className="bg-primary/20 text-primary font-bold text-xl">{job.employer?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                <div className="overflow-hidden">
                                                    <p className="font-bold truncate group-hover:text-primary transition-colors text-lg">{job.employer?.company_name || job.employer?.name}</p>
                                                    <p className="text-xs text-muted-foreground truncate font-medium">{job.employer?.email}</p>
                                                </div>
                                            </Link>

                                            <div className="space-y-4 pt-4 border-t border-dashed">
                                                <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Internal Moderation</p>
                                                <Textarea
                                                    className="w-full min-h-[160px] p-5 text-sm bg-muted/10 rounded-2xl border-none focus-visible:ring-2 focus-visible:ring-primary/50 leading-relaxed resize-none"
                                                    placeholder="Write persistent notes about this Listing... Only visible to management."
                                                    value={note}
                                                    onChange={(e) => setNote(e.target.value)}
                                                    disabled={processing}
                                                />
                                                <Button variant="secondary" className="w-full font-bold py-6 rounded-2xl text-sm uppercase tracking-widest" onClick={handleSaveNote} disabled={processing}>
                                                    {processing ? <Loader2 className="animate-spin" /> : "Update Note"}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Admins internal notes fallback */}
                            {job.employer?.role === 'admin' && (
                                <div className="bg-card rounded-3xl border p-6 md:p-10">
                                    <h3 className="text-lg font-bold mb-8 tracking-tight">Management Notes</h3>
                                    <div className="space-y-4">
                                        <Textarea
                                            className="w-full min-h-[200px] p-6 text-base bg-muted/10 rounded-2xl border-none focus-visible:ring-2 focus-visible:ring-primary/50 leading-relaxed resize-none"
                                            placeholder="Write internal findings or audit notes here..."
                                            value={note}
                                            onChange={(e) => setNote(e.target.value)}
                                            disabled={processing}
                                        />
                                        <Button variant="secondary" className="w-full font-bold py-7 rounded-2xl text-sm uppercase tracking-widest" onClick={handleSaveNote} disabled={processing}>
                                            {processing ? <Loader2 className="animate-spin" /> : "Save Audit Note"}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </TabsContent>



                    {/* Applicants and Talent Match sections are always visible to Admins in this view */}
                    <>
                        <TabsContent value="applicants" className="mt-8">
                            <div className="bg-card rounded-3xl border shadow-sm overflow-hidden">
                                <div className="p-8 md:p-10 border-b bg-muted/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div>
                                        <h3 className="text-2xl font-extrabold tracking-tight">Active Applicants</h3>
                                        <p className="text-sm text-muted-foreground font-medium mt-1">Found {filteredApplications.length} candidates for this position.</p>
                                    </div>
                                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                                        <div className="relative w-full md:w-64">
                                            <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                placeholder="Search candidates..."
                                                className="pl-9 h-11 rounded-xl bg-background border-muted-foreground/20"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>

                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant={"outline"}
                                                    className={cn(
                                                        "w-full md:w-[180px] h-11 justify-start text-left font-normal rounded-xl border-muted-foreground/20",
                                                        !dateFilter && "text-muted-foreground"
                                                    )}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <Clock className="h-4 w-4" />
                                                        {dateFilter ? format(dateFilter, "MMM d, yyyy") : <span>Filter by date</span>}
                                                    </div>
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={dateFilter}
                                                    onSelect={setDateFilter}
                                                    initialFocus
                                                />
                                                {dateFilter && (
                                                    <div className="p-2 border-t">
                                                        <Button variant="ghost" size="sm" className="w-full text-xs" onClick={() => setDateFilter(undefined)}>Clear Date</Button>
                                                    </div>
                                                )}
                                            </PopoverContent>
                                        </Popover>

                                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                                            <SelectTrigger className="w-full md:w-[180px] h-11 rounded-xl bg-background border-muted-foreground/20 font-bold text-xs">
                                                <SelectValue placeholder="All Statuses" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Applicants</SelectItem>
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
                                        <div className="text-center py-24 text-muted-foreground">
                                            {searchQuery || dateFilter || statusFilter !== 'all' ? 'No candidates match your filters.' : 'No candidates tracked yet.'}
                                        </div>
                                    ) : (
                                        <Table className="hidden md:table">
                                            <TableHeader>
                                                <TableRow className="hover:bg-transparent border-none">
                                                    <TableHead className="pl-6 py-3 font-extrabold uppercase text-[10px] tracking-widest text-muted-foreground/70">Candidate</TableHead>
                                                    <TableHead className="py-3 font-extrabold uppercase text-[10px] tracking-widest text-muted-foreground/70">Progress</TableHead>
                                                    <TableHead className="py-3 font-extrabold uppercase text-[10px] tracking-widest text-muted-foreground/70">Fit Score</TableHead>
                                                    <TableHead className="hidden md:table-cell py-3 font-extrabold uppercase text-[10px] tracking-widest text-right text-muted-foreground/70">Applied On</TableHead>
                                                    <TableHead className="pr-6 py-3 text-right font-extrabold uppercase text-[10px] tracking-widest text-muted-foreground/70">Action</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody className="border-t border-border/40">
                                                {filteredApplications.map((app: any) => (
                                                    <TableRow key={app.id} className="group transition-all hover:bg-muted/20 border-border/40">
                                                        <TableCell className="pl-6 py-2.5">
                                                            <div className="flex items-center gap-3">
                                                                <Avatar className="h-8 w-8 border-2 border-background">
                                                                    <AvatarImage src={`/storage/${app.applicant?.avatar?.replace(/^\/?storage\//, '')}`} />
                                                                    <AvatarFallback className="font-extrabold text-[10px] bg-primary/10 text-primary">{app.applicant?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                                </Avatar>
                                                                <div className="min-w-0">
                                                                    <div
                                                                        className="font-extrabold text-sm tracking-tight truncate cursor-pointer hover:text-primary transition-colors"
                                                                        onClick={() => {
                                                                            setSelectedCandidateId(app.applicant_id);
                                                                            setSelectedCandidateName(app.applicant?.name);
                                                                            setProfileDialogOpen(true);
                                                                        }}
                                                                    >
                                                                        {app.applicant?.name}
                                                                    </div>
                                                                    <div className="text-[10px] text-muted-foreground truncate hidden sm:block font-medium">{app.applicant?.email}</div>
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-2.5">
                                                            <Badge variant="outline" className="capitalize rounded-full px-2.5 py-0.5 font-bold text-[9px] tracking-widest border-primary/20 bg-primary/5 text-primary">
                                                                {app.status}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="py-2.5">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-14 h-1.5 bg-muted rounded-full overflow-hidden border p-[1px]">
                                                                    <div className={cn("h-full rounded-full transition-all duration-1000", (app.match_score || 0) > 70 ? "bg-emerald-500" : "bg-amber-500")} style={{ width: `${app.match_score || 0}%` }} />
                                                                </div>
                                                                <span className="text-[10px] font-extrabold italic">{Math.round(app.match_score || 0)}%</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-2.5 text-[11px] font-extrabold hidden md:table-cell text-right text-muted-foreground whitespace-nowrap">
                                                            {format(new Date(app.created_at), 'MMM d, yyyy')}
                                                        </TableCell>
                                                        <TableCell className="pr-6 py-2.5 text-right">
                                                            <div className="flex items-center justify-end gap-2">
                                                                <Button
                                                                    variant="secondary"
                                                                    size="sm"
                                                                    className="rounded-full px-4 font-extrabold text-[9px] uppercase tracking-widest h-7 border hover:bg-background hover:border-primary/50 transition-colors"
                                                                    onClick={() => {
                                                                        setSelectedCandidateId(app.applicant_id);
                                                                        setSelectedCandidateName(app.applicant?.name);
                                                                        setProfileDialogOpen(true);
                                                                    }}
                                                                >
                                                                    Audit
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    )}

                                    {/* Mobile Cards View */}
                                    {filteredApplications.length > 0 && (
                                        <div className="md:hidden divide-y divide-border/40">
                                            {filteredApplications.map((app: any) => (
                                                <div key={app.id} className="p-3 space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <Avatar className="h-9 w-9 border-2 border-background shadow-sm">
                                                                <AvatarImage src={`/storage/${app.applicant?.avatar?.replace(/^\/?storage\//, '')}`} />
                                                                <AvatarFallback className="font-extrabold text-xs bg-primary/10 text-primary">{app.applicant?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                            </Avatar>
                                                            <div className="min-w-0">
                                                                <div
                                                                    className="font-extrabold text-sm tracking-tight truncate cursor-pointer hover:text-primary transition-colors"
                                                                    onClick={() => {
                                                                        setSelectedCandidateId(app.applicant_id);
                                                                        setSelectedCandidateName(app.applicant?.name);
                                                                        setProfileDialogOpen(true);
                                                                    }}
                                                                >
                                                                    {app.applicant?.name}
                                                                </div>
                                                                <div className="text-[10px] text-muted-foreground font-medium">{format(new Date(app.created_at), 'MMM d, yyyy')}</div>
                                                            </div>
                                                        </div>
                                                        <Badge variant="outline" className="capitalize rounded-full px-2.5 py-0 text-[10px] font-bold tracking-widest border-primary/20 bg-primary/5 text-primary">
                                                            {app.status}
                                                        </Badge>
                                                    </div>

                                                    <div className="flex items-center justify-between bg-muted/30 rounded-lg p-2.5 border border-border/40">
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Fit Score</span>
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-16 h-1.5 bg-background rounded-full overflow-hidden border p-[1px]">
                                                                    <div className={cn("h-full rounded-full transition-all duration-1000", (app.match_score || 0) > 70 ? "bg-emerald-500" : "bg-amber-500")} style={{ width: `${app.match_score || 0}%` }} />
                                                                </div>
                                                                <span className="text-[10px] font-extrabold italic">{Math.round(app.match_score || 0)}%</span>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            variant="secondary"
                                                            size="sm"
                                                            className="rounded-full px-4 font-bold text-[10px] uppercase tracking-widest h-7 shadow-sm"
                                                            onClick={() => {
                                                                setSelectedCandidateId(app.applicant_id);
                                                                setSelectedCandidateName(app.applicant?.name);
                                                                setProfileDialogOpen(true);
                                                            }}
                                                        >
                                                            Audit
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="matches" className="mt-8">
                            <div className="bg-card rounded-3xl border shadow-sm overflow-hidden">
                                <div className="p-8 md:p-10 border-b bg-gradient-to-r from-amber-500/5 to-transparent flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div>
                                        <h3 className="text-xl font-bold tracking-tight flex items-center gap-3">
                                            <div className="bg-amber-500/10 p-2 rounded-xl text-amber-500"><Sparkles size={24} /></div>
                                            Talent Discovery
                                        </h3>
                                        <p className="text-sm text-muted-foreground font-medium mt-1">Uncovering registered candidates who exceed the role requirements.</p>
                                    </div>
                                    <Button variant="outline" size="sm" onClick={() => { setMatches([]); fetchMatches(); }} disabled={matchesLoading} className="rounded-full px-6 h-12 font-bold uppercase text-[10px] tracking-widest border-amber-200 hover:bg-amber-500/10 transition-all w-full md:w-auto">
                                        {matchesLoading ? <Loader2 className="h-4 w-4 animate-spin mr-3" /> : <TrendingUp size={16} className="mr-3 text-amber-500" />}
                                        Refresh Radar
                                    </Button>
                                </div>
                                <div className="p-2 overflow-x-auto">
                                    {matchesLoading ? (
                                        <div className="flex flex-col items-center justify-center py-40 space-y-6">
                                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                            <p className="font-extrabold tracking-widest uppercase animate-pulse">Scanning Database...</p>
                                        </div>
                                    ) : (!matches || matches.length === 0) ? (
                                        <div className="text-center py-32 text-muted-foreground flex flex-col items-center gap-6">
                                            <Users className="h-12 w-12 opacity-30" />
                                            <p className="font-bold text-xl tracking-tight">No Perfect Matches</p>
                                        </div>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="hover:bg-transparent border-none">
                                                    <TableHead className="pl-8 py-6 font-bold uppercase text-[10px] tracking-widest">Matched Talent</TableHead>
                                                    <TableHead className="hidden sm:table-cell py-6 font-bold uppercase text-[10px] tracking-widest">Alignment Radar</TableHead>
                                                    <TableHead className="py-6 font-bold uppercase text-[10px] tracking-widest">Skill Match</TableHead>
                                                    <TableHead className="hidden md:table-cell py-6 font-bold uppercase text-[10px] tracking-widest">Status</TableHead>
                                                    <TableHead className="pr-8 py-6 text-right font-bold uppercase text-[10px] tracking-widest">Action</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody className="border-t">
                                                {matches?.map((m: any, i: number) => (
                                                    <TableRow key={i} className="group transition-all hover:bg-amber-500/[0.02] border-border/40">
                                                        <TableCell className="pl-8 py-6">
                                                            <div className="flex items-center gap-4">
                                                                <Avatar className="h-12 w-12 border-2 border-background">
                                                                    <AvatarImage src={`/storage/${m.user?.avatar?.replace(/^\/?storage\//, '')}`} />
                                                                    <AvatarFallback className="font-bold bg-amber-500/10 text-amber-600">{m.user?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                                </Avatar>
                                                                <div className="min-w-0">
                                                                    <div
                                                                        className="font-bold text-base tracking-tight truncate cursor-pointer hover:text-primary transition-colors"
                                                                        onClick={() => {
                                                                            setSelectedCandidateId(m.user?.id);
                                                                            setSelectedCandidateName(m.user?.name);
                                                                            setProfileDialogOpen(true);
                                                                        }}
                                                                    >
                                                                        {m.user?.name}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="hidden sm:table-cell">
                                                            <div className="flex flex-col gap-2 w-40">
                                                                <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                                                                    <span>Compatibility</span>
                                                                    <span className="text-foreground">{m.score || 0}%</span>
                                                                </div>
                                                                <div className="h-2.5 bg-muted rounded-full overflow-hidden border p-[1px]">
                                                                    <div
                                                                        className={cn(
                                                                            "h-full rounded-full transition-all duration-1500",
                                                                            (m.score || 0) >= 80 ? "bg-emerald-500" : ((m.score || 0) >= 60 ? "bg-emerald-400" : ((m.score || 0) >= 40 ? "bg-amber-500" : "bg-destructive"))
                                                                        )}
                                                                        style={{ width: `${m.score || 0}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-600 italic">
                                                                <TrendingUp size={16} className="shrink-0" />
                                                                <span>{m.skill_match_percent || 0}%</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="hidden md:table-cell">
                                                            <Badge variant="outline" className={cn(
                                                                "text-[10px] font-extrabold uppercase rounded-full px-3 py-1 border",
                                                                (m.score || 0) >= 80 ? "text-emerald-700 bg-emerald-50 border-emerald-200" :
                                                                    ((m.score || 0) >= 60 ? "text-teal-700 bg-teal-50 border-teal-200" :
                                                                        ((m.score || 0) >= 40 ? "text-amber-700 bg-amber-50 border-amber-200" : "text-rose-700 bg-rose-50 border-rose-200"))
                                                            )}>
                                                                {(m.score || 0) >= 80 ? '✓ Top Match' :
                                                                    ((m.score || 0) >= 60 ? 'Strong Candidate' :
                                                                        ((m.score || 0) >= 40 ? 'Potential Match' : 'Weak Match'))}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="pr-8 text-right">
                                                            <Button
                                                                size="sm"
                                                                className="rounded-full px-7 font-bold text-[10px] uppercase tracking-widest bg-primary hover:bg-primary/90 h-10 border border-primary/20"
                                                                onClick={() => {
                                                                    setSelectedCandidateId(m.user?.id);
                                                                    setSelectedCandidateName(m.user?.name);
                                                                    setProfileDialogOpen(true);
                                                                }}
                                                            >
                                                                Audit
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    )}
                                </div>
                            </div>
                        </TabsContent>
                    </>
                </Tabs >
                <CandidateProfileDialog
                    open={profileDialogOpen}
                    onOpenChange={setProfileDialogOpen}
                    candidateId={selectedCandidateId}
                    jobId={id ?? null}
                    candidateName={selectedCandidateName}
                />
            </div >
        </DashboardLayout >
    );
};

export default AdminJobDetails;
