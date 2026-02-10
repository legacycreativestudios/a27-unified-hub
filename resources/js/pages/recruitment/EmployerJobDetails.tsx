import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Edit,
    Users,
    Eye,
    Star,
    Clock,
    Sparkles,
    Briefcase,
    DollarSign,
    MapPin,
    Loader2,
    TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

// Fix for strict checks
declare global {
    interface Window {
        axios: any;
    }
}
const axios = window.axios;
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { format, isSameDay } from "date-fns";
import { useConfirm } from "@/hooks/useConfirm";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

const EmployerJobDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [job, setJob] = useState<any>(null);
    const [insights, setInsights] = useState<any>(null);
    const [applications, setApplications] = useState<any[]>([]);
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);
    const [matchesLoading, setMatchesLoading] = useState(false);
    const [processing, setProcessing] = useState(false);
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
            <DashboardLayout>
                <div className="max-w-6xl mx-auto space-y-6">
                    <Skeleton className="h-20 w-full" />
                    <div className="grid grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full" />)}
                    </div>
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

        return matchesSearch && matchesDate;
    });

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto space-y-8 pb-20">
                {/* Header Section Placeholder */}
                {/* Header Section */}
                {loading ? (
                    <div className="space-y-4">
                        <Skeleton className="h-8 w-2/3" />
                        <Skeleton className="h-4 w-1/3" />
                    </div>
                ) : (
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col gap-2">
                            <Button variant="ghost" className="w-fit pl-0 hover:bg-transparent hover:text-primary mb-2" onClick={() => navigate('/dashboard/recruitment/employer/manage')}>
                                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs
                            </Button>
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div>
                                    <h1 className="text-3xl md:text-4xl font-black tracking-tight text-foreground">{job?.title}</h1>
                                    <div className="flex flex-wrap gap-4 mt-3 text-muted-foreground font-medium text-sm">
                                        <div className="flex items-center gap-1.5"><Briefcase className="h-4 w-4 text-primary" /> {job?.type}</div>
                                        <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-primary" /> {job?.location}</div>
                                        {job?.salary_min && (
                                            <div className="flex items-center gap-1.5"><DollarSign className="h-4 w-4 text-primary" /> {parseInt(job.salary_min).toLocaleString()} - {parseInt(job.salary_max).toLocaleString()}</div>
                                        )}
                                        <div className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-primary" /> Posted {format(new Date(job?.created_at || new Date()), 'MMM d, yyyy')}</div>
                                    </div>
                                    <div className="mt-4">
                                        <Badge variant={job.status === 'active' ? 'default' : 'secondary'} className="rounded-lg px-2.5 py-0.5 font-bold uppercase text-[10px] tracking-widest shadow-none">
                                            {job.status}
                                        </Badge>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    <Button variant="outline" asChild className="rounded-full px-6 font-bold border-2 h-11">
                                        <a href={`/jobs/${job?.identifier || job?.slug || id}`} target="_blank" rel="noopener noreferrer">
                                            <Eye className="mr-2 h-4 w-4" /> View Live
                                        </a>
                                    </Button>
                                    <Button asChild className="rounded-full px-6 font-bold h-11 shadow-lg shadow-primary/20">
                                        <Link to={`/dashboard/recruitment/jobs/${id}/edit`}>
                                            <Edit className="mr-2 h-4 w-4" /> Edit Job
                                        </Link>
                                    </Button>
                                    {job.status === 'active' && (
                                        <Button variant="destructive" onClick={handleCloseJob} disabled={processing} className="rounded-full px-6 font-bold h-11">
                                            Close Listing
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-card p-5 rounded-2xl border shadow-sm">
                                <p className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Total Views</p>
                                <p className="text-2xl font-black tracking-tight">{insights?.views || 0}</p>
                            </div>
                            <div className="bg-card p-5 rounded-2xl border shadow-sm">
                                <p className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Applications</p>
                                <p className="text-2xl font-black tracking-tight">{applications.length || 0}</p>
                            </div>
                            <div className="bg-card p-5 rounded-2xl border shadow-sm">
                                <p className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">In Pipeline</p>
                                <p className="text-2xl font-black tracking-tight text-primary">{applications.filter(a => ['shortlisted', 'interviewed', 'offered'].includes(a.status)).length}</p>
                            </div>
                            <div className="bg-card p-5 rounded-2xl border shadow-sm">
                                <p className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Avg. Match</p>
                                <p className="text-2xl font-black tracking-tight">{Math.round(applications.reduce((acc, curr) => acc + (curr.match_score || 0), 0) / (applications.length || 1))}%</p>
                            </div>
                        </div>
                    </div>
                )}

                <Tabs defaultValue="applicants" onValueChange={(val) => val === 'matches' && fetchMatches()} className="w-full">
                    <TabsList className="w-full justify-start h-12 bg-transparent border-b p-0 gap-8 rounded-none mb-8">
                        <TabsTrigger value="details" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 font-bold text-muted-foreground data-[state=active]:text-foreground relative top-[1px]">Job Details</TabsTrigger>
                        <TabsTrigger value="applicants" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 font-bold text-muted-foreground data-[state=active]:text-foreground relative top-[1px]">
                            Applicants <Badge className="ml-2 rounded-full h-5 px-1.5 text-[10px]">{applications.length}</Badge>
                        </TabsTrigger>
                        <TabsTrigger value="matches" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 font-bold text-muted-foreground data-[state=active]:text-foreground relative top-[1px]">
                            Smart Matches <Badge variant="secondary" className="ml-2 rounded-full h-5 px-1.5 text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">beta</Badge>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="details">
                        {/* Details Content Placeholder */}
                        <div className="bg-card rounded-3xl border shadow-sm p-8 md:p-10 space-y-8">
                            <div className="space-y-10">
                                <div className="prose prose-sm max-w-none text-muted-foreground/90 leading-relaxed text-base" dangerouslySetInnerHTML={{ __html: job.description || '<p>No description provided.</p>' }} />
                                {job.requirements && (
                                    <div>
                                        <h4 className="text-[10px] font-extrabold uppercase text-muted-foreground tracking-[0.2em] mb-6">Core Requirements</h4>
                                        <div className="text-sm md:text-base text-muted-foreground/90 leading-relaxed whitespace-pre-wrap bg-muted/20 p-6 md:p-8 rounded-2xl border border-dashed border-border/60">{job.requirements}</div>
                                    </div>
                                )}
                                {job.skills && (
                                    <div>
                                        <h4 className="text-[10px] font-extrabold uppercase text-muted-foreground tracking-[0.2em] mb-6">Tech Stack & Tools</h4>
                                        <div className="flex flex-wrap gap-2.5">
                                            {Array.isArray(job.skills) ? job.skills.map((s: string) => <Badge key={s} variant="secondary" className="rounded-full px-5 py-2 font-bold bg-muted/40 hover:bg-muted/60">{s}</Badge>) : <Badge variant="secondary" className="rounded-full px-5 py-2 font-bold bg-muted/40 hover:bg-muted/60">{job.skills}</Badge>}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="applicants" className="mt-8">
                        {/* Applicants Content Placeholder */}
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
                                                                <div className="font-extrabold text-sm tracking-tight truncate">{app.applicant?.name}</div>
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
                                                            <Button variant="secondary" size="sm" asChild className="rounded-full px-4 font-extrabold text-[9px] uppercase tracking-widest h-7 border hover:bg-background hover:border-primary/50 transition-colors">
                                                                <Link to={`/dashboard/recruitment/employer/applications/${app.id}`}>
                                                                    Review
                                                                </Link>
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}

                                {/* Mobile Cards View */}
                                {!loading && filteredApplications.length > 0 && (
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
                                                            <div className="font-extrabold text-sm tracking-tight truncate">{app.applicant?.name}</div>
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
                                                    <Button variant="secondary" size="sm" asChild className="rounded-full px-4 font-bold text-[10px] uppercase tracking-widest h-7 shadow-sm">
                                                        <Link to={`/dashboard/recruitment/employer/applications/${app.id}`}>
                                                            Review
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <div className="p-3 border-t bg-muted/5 flex justify-end">
                                    <Button variant="link" asChild className="font-bold text-primary text-xs">
                                        <Link to={`/dashboard/recruitment/employer/applications?job=${id}`}>
                                            View Full Pipeline <ArrowLeft className="ml-2 h-3 w-3 rotate-180" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="matches" className="mt-8">
                        {/* Matches Content Placeholder */}
                        <div className="bg-card rounded-3xl border shadow-sm overflow-hidden">
                            <div className="p-8 md:p-10 border-b bg-gradient-to-r from-amber-500/5 to-transparent flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div>
                                    <h3 className="text-2xl font-extrabold tracking-tight flex items-center gap-3">
                                        <div className="bg-amber-500/10 p-2 rounded-xl text-amber-500"><Sparkles size={24} /></div>
                                        Talent Discovery <span className="text-amber-500/60 font-black text-xs ml-2 tracking-widest uppercase">(Beta)</span>
                                    </h3>
                                    <p className="text-sm text-muted-foreground font-medium mt-1">Uncovering registered candidates who exceed the role requirements.</p>
                                </div>
                                <Button variant="outline" size="sm" onClick={() => { setMatches([]); fetchMatches(); }} disabled={matchesLoading} className="rounded-full px-6 h-12 font-extrabold uppercase text-[10px] tracking-widest border-amber-200 hover:bg-amber-500/10 transition-all w-full md:w-auto">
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
                                        <p className="font-extrabold text-xl tracking-tight">No Perfect Matches</p>
                                    </div>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="hover:bg-transparent border-none">
                                                <TableHead className="pl-8 py-6 font-extrabold uppercase text-[10px] tracking-widest">Matched Talent</TableHead>
                                                <TableHead className="hidden sm:table-cell py-6 font-extrabold uppercase text-[10px] tracking-widest">Alignment Radar</TableHead>
                                                <TableHead className="py-6 font-extrabold uppercase text-[10px] tracking-widest">Skill Match</TableHead>
                                                <TableHead className="hidden md:table-cell py-6 font-extrabold uppercase text-[10px] tracking-widest">Status</TableHead>
                                                <TableHead className="pr-8 py-6 text-right font-extrabold uppercase text-[10px] tracking-widest">Action</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody className="border-t">
                                            {matches?.map((m: any, i: number) => (
                                                <TableRow key={i} className="group transition-all hover:bg-amber-500/[0.02] border-border/40">
                                                    <TableCell className="pl-8 py-6">
                                                        <div className="flex items-center gap-4">
                                                            <Avatar className="h-12 w-12 border-2 border-background">
                                                                <AvatarImage src={`/storage/${m.user?.avatar?.replace(/^\/?storage\//, '')}`} />
                                                                <AvatarFallback className="font-extrabold bg-amber-500/10 text-amber-600">{m.user?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                            </Avatar>
                                                            <div className="min-w-0">
                                                                <div className="font-extrabold text-base tracking-tight truncate">{m.user?.name}</div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="hidden sm:table-cell">
                                                        <div className="flex flex-col gap-2 w-40">
                                                            <div className="flex items-center justify-between text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted-foreground">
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
                                                        <Button size="sm" className="rounded-full px-7 font-extrabold text-[10px] uppercase tracking-widest bg-primary hover:bg-primary/90 h-10 border border-primary/20" asChild>
                                                            <Link to={`/dashboard/recruitment/employer/candidates/${m.user?.id}?job_id=${id}`}>
                                                                Audit
                                                            </Link>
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
                </Tabs>
            </div>
        </DashboardLayout>
    );
};

export default EmployerJobDetails;
