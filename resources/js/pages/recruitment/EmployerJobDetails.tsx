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
import { format } from "date-fns";
import { useConfirm } from "@/hooks/useConfirm";
import { cn } from "@/lib/utils";

const EmployerJobDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [job, setJob] = useState<any>(null);
    const [insights, setInsights] = useState<any>(null);
    const [applications, setApplications] = useState<any[]>([]);
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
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
                    const [insightsRes, appsRes] = await Promise.all([
                        axios.get(`/jobs/${id}/insights`),
                        axios.get(`/jobs/${id}/applications`)
                    ]);
                    setInsights(insightsRes.data);
                    setApplications(appsRes.data.data || appsRes.data);
                } catch (secondaryError) {
                    console.error("Secondary data failed", secondaryError);
                    // Do not redirect, just warn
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
    }, [id, navigate]);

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
                                            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-foreground">{job.title}</h1>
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
                                                <MapPin size={14} className="text-primary/70" />
                                                <span>{[job.city, job.state].filter(Boolean).join(', ') || 'Remote / Unspecified'}</span>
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
                                    <Button asChild variant="outline" className="flex-1 md:flex-none rounded-xl h-11 border-white/5 bg-white/5 hover:bg-white/10 font-semibold" disabled={processing}>
                                        <Link to={`/dashboard/recruitment/jobs/${id}/edit`}>
                                            <Edit size={16} className="mr-2 opacity-70" /> Edit
                                        </Link>
                                    </Button>
                                    <Button asChild variant="outline" className="flex-1 md:flex-none rounded-xl h-11 border-white/5 bg-white/5 hover:bg-white/10 font-semibold">
                                        <a href={`/jobs/${job.slug || id}`} target="_blank" rel="noopener noreferrer">
                                            <Eye size={16} className="mr-2 opacity-70" /> View Live
                                        </a>
                                    </Button>
                                    {job.status === 'active' && (
                                        <Button variant="destructive" onClick={handleCloseJob} disabled={processing} className="flex-1 md:flex-none rounded-xl h-11 font-bold">
                                            Close Listing
                                        </Button>
                                    )}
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
                                    <h3 className="text-2xl font-black">{insights?.views || job.views_count || 0}</h3>
                                </div>

                                <div className="bg-background/40 backdrop-blur-sm border border-white/5 rounded-2xl p-5 hover:bg-background/60 transition-colors cursor-default group">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Applications</p>
                                        <div className="bg-emerald-500/10 p-2 rounded-xl text-emerald-500 group-hover:scale-110 transition-transform">
                                            <Users size={18} />
                                        </div>
                                    </div>
                                    <h3 className="text-2xl font-black">{insights?.total_applications || job.applications_count || 0}</h3>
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
                                <TabsTrigger
                                    value="applicants"
                                    className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-1 font-bold text-sm uppercase tracking-widest text-muted-foreground data-[state=active]:text-foreground transition-all"
                                >
                                    Applicants
                                    {insights?.total_applications > 0 && (
                                        <span className="ml-2.5 bg-primary/20 text-primary text-[10px] px-2 py-0.5 rounded-full">
                                            {insights?.total_applications}
                                        </span>
                                    )}
                                </TabsTrigger>
                                <TabsTrigger
                                    value="matches"
                                    className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-1 font-bold text-sm uppercase tracking-widest text-muted-foreground data-[state=active]:text-foreground transition-all group"
                                >
                                    Talent Match <span className="ml-1 opacity-60">(Beta)</span>
                                    <Sparkles size={14} className="ml-2 text-muted-foreground group-data-[state=active]:text-amber-500 transition-colors" />
                                </TabsTrigger>
                            </TabsList>
                        </div>
                    </div>

                    {/* Main Content Area Removed Redundant Tabs Wrap */}
                    <TabsContent value="details" className="mt-8">
                        <div className="bg-card rounded-3xl border p-8 md:p-10">
                            <h3 className="text-xl font-extrabold mb-8 flex items-center gap-3 tracking-tight">
                                <div className="bg-primary/10 p-2 rounded-xl text-primary"><Briefcase size={20} /></div>
                                Position Overview
                            </h3>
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
                        <div className="bg-card rounded-3xl border shadow-sm overflow-hidden">
                            <div className="p-8 md:p-10 border-b bg-muted/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div>
                                    <h3 className="text-2xl font-extrabold tracking-tight">Active Applicants</h3>
                                    <p className="text-sm text-muted-foreground font-medium mt-1">Found {applications.length || 0} candidates for this position.</p>
                                </div>
                            </div>
                            <div className="p-2">
                                {applications.length === 0 ? (
                                    <div className="text-center py-24 text-muted-foreground">No candidates tracked yet.</div>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="hover:bg-transparent border-none">
                                                <TableHead className="pl-8 py-6 font-extrabold uppercase text-[10px] tracking-widest">Candidate</TableHead>
                                                <TableHead className="py-6 font-extrabold uppercase text-[10px] tracking-widest">Progress</TableHead>
                                                <TableHead className="py-6 font-extrabold uppercase text-[10px] tracking-widest">Fit Score</TableHead>
                                                <TableHead className="hidden md:table-cell py-6 font-extrabold uppercase text-[10px] tracking-widest text-right">Applied On</TableHead>
                                                <TableHead className="pr-8 py-6 text-right font-extrabold uppercase text-[10px] tracking-widest">Action</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody className="border-t">
                                            {applications.map((app: any) => (
                                                <TableRow key={app.id} className="group transition-all hover:bg-muted/20 border-border/40">
                                                    <TableCell className="pl-8 py-6">
                                                        <div className="flex items-center gap-4">
                                                            <Avatar className="h-11 w-11 border-2 border-background">
                                                                <AvatarImage src={`/storage/${app.applicant?.avatar?.replace(/^\/?storage\//, '')}`} />
                                                                <AvatarFallback className="font-extrabold bg-primary/10 text-primary">{app.applicant?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                            </Avatar>
                                                            <div className="min-w-0">
                                                                <div className="font-extrabold text-base tracking-tight truncate">{app.applicant?.name}</div>
                                                                <div className="text-xs text-muted-foreground truncate hidden sm:block font-medium">{app.applicant?.email}</div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline" className="capitalize rounded-full px-4 py-1 font-bold text-[10px] tracking-widest border-primary/20 bg-primary/5 text-primary">
                                                            {app.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-24 h-2 bg-muted rounded-full overflow-hidden border p-[1px]">
                                                                <div className={cn("h-full rounded-full transition-all duration-1000", (app.match_score || 0) > 70 ? "bg-emerald-500" : "bg-amber-500")} style={{ width: `${app.match_score || 0}%` }} />
                                                            </div>
                                                            <span className="text-xs font-extrabold italic">{Math.round(app.match_score || 0)}%</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-sm font-extrabold hidden md:table-cell text-right text-muted-foreground">
                                                        {format(new Date(app.created_at), 'MMM d, yyyy')}
                                                    </TableCell>
                                                    <TableCell className="pr-8 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <Button variant="secondary" size="sm" asChild className="rounded-full px-6 font-extrabold text-[10px] uppercase tracking-widest h-9 border">
                                                                <Link to={`/dashboard/recruitment/employer/applications/${app.id}`}>
                                                                    Review Profile
                                                                </Link>
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}
                                <div className="p-4 border-t bg-muted/5 flex justify-end">
                                    <Button variant="link" asChild className="font-bold text-primary">
                                        <Link to={`/dashboard/recruitment/employer/applications?job=${id}`}>
                                            View Full Pipeline <ArrowLeft className="ml-2 h-4 w-4 rotate-180" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="matches" className="mt-8">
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
                                                <TableHead className="py-6 font-extrabold uppercase text-[10px] tracking-widest">Velocity</TableHead>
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
                                                                        (m.score || 0) > 70 ? "bg-emerald-500" : (m.score || 0) > 40 ? "bg-amber-500" : "bg-destructive"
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
                                                        <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-200 text-[10px] font-extrabold uppercase rounded-full px-3 py-1">
                                                            ✓ Primed for Role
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
