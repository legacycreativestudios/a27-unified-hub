import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Mail,
    MapPin,
    Calendar,
    Briefcase,
    Activity,
    Sparkles,
    CheckCircle2,
    TrendingUp,
    Loader2,
    Check,
    X,
    MessageSquareQuote,
    Gauge,
    Phone
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import axios from "axios";
import { toast } from "sonner";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import {
    Dialog,
    DialogContent,
    DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface CandidateProfileViewProps {
    candidateId: number | string;
    jobId?: string | number | null;
    initialData?: any;
    showActions?: boolean;
}

export const CandidateProfileView = ({
    candidateId,
    jobId,
    initialData,
    showActions = true
}: CandidateProfileViewProps) => {
    const { user: currentUser } = useAuth();
    const [data, setData] = useState<any>(initialData || null);
    const [loading, setLoading] = useState(!initialData);
    const [inviting, setInviting] = useState(false);
    const [hasInvited, setHasInvited] = useState(false);

    const isAdminOrStaff = currentUser?.role === 'admin' || currentUser?.role === 'staff';

    useEffect(() => {
        const fetchCandidate = async () => {
            if (initialData) return;

            setLoading(true);
            try {
                const response = await axios.get(`/jobs/candidates/${candidateId}${jobId ? `?job_id=${jobId}` : ""}`);
                setData(response.data);
                if (response.data.has_invited) {
                    setHasInvited(true);
                }
            } catch (error: any) {
                const message = error.response?.data?.message || "Failed to fetch candidate profile";
                toast.error(message);
            } finally {
                setLoading(false);
            }
        };

        fetchCandidate();
    }, [candidateId, jobId, initialData]);

    useEffect(() => {
        if (data?.has_invited) {
            setHasInvited(true);
        }
    }, [data]);

    const handleInvite = async () => {
        if (!jobId || inviting || hasInvited) return;

        setInviting(true);
        try {
            await axios.post(`/invitations`, { job_id: jobId, candidate_id: candidateId });
            toast.success("Invitation sent successfully!");
            setHasInvited(true);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to send invitation");
        } finally {
            setInviting(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-8 animate-pulse">
                <div className="flex items-center gap-6 pb-6 border-b border-border/40">
                    <Skeleton className="h-24 w-24 rounded-full" />
                    <div className="space-y-2 flex-1">
                        <Skeleton className="h-8 w-1/3" />
                        <Skeleton className="h-4 w-1/4" />
                    </div>
                </div>
                <Skeleton className="h-32 w-full rounded-[2rem]" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="h-40 rounded-3xl" />
                    <Skeleton className="h-40 rounded-3xl" />
                    <Skeleton className="h-40 rounded-3xl" />
                </div>
            </div>
        );
    }

    if (!data || !data.user) return (
        <div className="p-12 text-center text-muted-foreground">
            <Activity className="mx-auto h-12 w-12 opacity-20 mb-4" />
            <p>Candidate profile not found or access denied.</p>
        </div>
    );

    const { user, applications } = data;
    const primaryResume = user.resumes?.find((r: any) => r.is_primary) || user.resumes?.[0];

    return (
        <div className="space-y-12 pb-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-border/40">
                <div className="flex items-center gap-4 md:gap-6">
                    <Avatar className="h-16 w-16 md:h-24 md:w-24 border-4 border-primary/10 shadow-xl shrink-0">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="text-xl md:text-2xl bg-primary/5 text-primary font-black uppercase">
                            {user.name.substring(0, 2)}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-black tracking-tight font-heading uppercase mb-2">
                            {user.name}
                        </h1>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-full font-black tracking-widest uppercase whitespace-nowrap">ID: {user.id}</span>
                            {user.is_beta_discovery && (
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <button className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10 active:scale-95 whitespace-nowrap">
                                            <Sparkles size={10} className="text-amber-500" />
                                            Discovery Active
                                        </button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-md bg-slate-950 text-white border-slate-800 rounded-[2.5rem] p-0 overflow-hidden">
                                        <div className="p-6 space-y-6">
                                            <div className="flex items-start gap-4">
                                                <div className="bg-amber-500 p-3 rounded-2xl shadow-lg shadow-amber-500/20 shrink-0">
                                                    <Sparkles size={24} className="text-black" />
                                                </div>
                                                <div className="space-y-1">
                                                    <h4 className="text-lg font-black uppercase tracking-tight font-heading italic">Talent Discovery Mode</h4>
                                                    <p className="text-slate-400 text-sm font-medium leading-relaxed">
                                                        You are auditing this candidate through our high-privacy **Talent Discovery** network.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <div className="p-5 bg-white/5 rounded-3xl border border-white/5 space-y-3">
                                                    <p className="text-xs text-slate-300 font-medium">
                                                        To protect candidate privacy during the initial audit, direct contact information and full CV files are encrypted.
                                                    </p>
                                                    <div className="flex items-center gap-3 py-1">
                                                        <div className="flex -space-x-3">
                                                            {[1, 2, 3].map(i => (
                                                                <div key={i} className="h-7 w-7 rounded-full bg-slate-800 border-2 border-slate-950 flex items-center justify-center">
                                                                    <span className="text-[7px] font-black">{i}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <div className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                                                            Protected • Encrypted
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="p-5 bg-primary/10 rounded-3xl border border-primary/20">
                                                    <p className="text-xs font-bold text-primary mb-0.5">How to unlock?</p>
                                                    <p className="text-[11px] text-slate-400 leading-normal">
                                                        Sending an invitation that gets accepted or a direct application reveals all contact details.
                                                    </p>
                                                </div>
                                            </div>

                                            <Button variant="outline" className="w-full rounded-2xl bg-white/5 border-white/10 hover:bg-white/10 text-[9px] font-black uppercase tracking-widest h-10" onClick={(e) => (e.target as HTMLElement).closest('button')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))}>
                                                I Understand
                                            </Button>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            )}
                        </div>
                        <p className="text-muted-foreground font-medium flex items-center gap-2">
                            {primaryResume?.title || "Professional Talent Portfolio"}
                            <span className="h-1 w-1 bg-muted-foreground/30 rounded-full" />
                            {user.profile?.city}, {user.profile?.state}
                        </p>
                        {isAdminOrStaff && (
                            <div className="flex flex-wrap gap-4 mt-2">
                                <span className="text-[11px] font-bold text-primary flex items-center gap-1.5 bg-primary/5 px-2.5 py-1 rounded-full border border-primary/10">
                                    <Mail size={10} /> {user.email}
                                </span>
                                {user.profile?.phone && (
                                    <span className="text-[11px] font-bold text-primary flex items-center gap-1.5 bg-primary/5 px-2.5 py-1 rounded-full border border-primary/10">
                                        <Phone size={10} /> {user.profile.phone}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {showActions && (
                    <div className="flex items-center gap-3">
                        {jobId && (
                            (() => {
                                const existingApplication = data.applications?.find((app: any) => app.job_id == jobId);

                                return existingApplication ? (
                                    <Button
                                        variant="outline"
                                        className="rounded-full px-8 h-12 font-bold text-xs uppercase tracking-widest border-primary/20 text-primary bg-primary/5 hover:bg-primary/10"
                                        asChild
                                    >
                                        <Link to={`/dashboard/recruitment/employer/applications/${existingApplication.id}`}>
                                            <span className="flex items-center gap-2">
                                                <Briefcase size={16} />
                                                {existingApplication.status === 'hired' ? 'Hired' :
                                                    existingApplication.status === 'interviewed' ? 'Interviewing' :
                                                        'View Application'}
                                            </span>
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button
                                        variant={hasInvited ? "outline" : "default"}
                                        className={cn(
                                            "rounded-full px-8 h-12 font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/10 transition-all",
                                            hasInvited && "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100 italic"
                                        )}
                                        onClick={handleInvite}
                                        disabled={inviting || hasInvited || (!!jobId && !data?.is_job_owner)}
                                    >
                                        {hasInvited ? (
                                            <span className="flex items-center gap-2"><CheckCircle2 size={16} /> Already Invited</span>
                                        ) : inviting ? (
                                            <span className="flex items-center gap-2 animate-pulse"><Loader2 size={16} className="animate-spin" /> Sending...</span>
                                        ) : !data?.is_job_owner ? (
                                            <span className="flex items-center gap-2 opacity-50"><X size={16} /> Restricted to Owner</span>
                                        ) : (
                                            <span className="flex items-center gap-2"><Sparkles size={16} /> Send Invitation</span>
                                        )}
                                    </Button>
                                );
                            })()
                        )}

                        {(isAdminOrStaff || !user.is_beta_discovery) && (
                            <>
                                <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 hover:bg-primary/5 text-primary" asChild>
                                    <a href={`mailto:${user.email}`} title="Send Email"><Mail size={20} /></a>
                                </Button>
                                {user.profile?.phone && (
                                    <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 hover:bg-primary/5 text-primary" asChild>
                                        <a href={`tel:${user.profile.phone}`} title="Call Candidate"><Phone size={20} /></a>
                                    </Button>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>



            <div className="space-y-16">
                {/* Match Intelligence Section */}
                {data.match_breakdown && (
                    <div className="space-y-10">
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                            <div className="space-y-1">
                                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground font-heading flex items-center gap-2">
                                    <Gauge size={14} className="text-primary" />
                                    Match Intelligence
                                </h3>
                                <p className="text-lg md:text-2xl font-black uppercase tracking-tight">Vetting Analytics</p>
                            </div>
                            <div className="flex items-center gap-4 bg-primary/5 p-2 rounded-2xl border border-primary/10">
                                <div className="text-right">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Overall Strength</p>
                                    <p className="text-xl md:text-2xl font-black text-primary">{data.score}%</p>
                                </div>
                                <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                                    <Sparkles size={20} />
                                </div>
                            </div>
                        </div>

                        {/* Reasoning Hero */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-primary/[0.03] border-l-4 border-l-primary p-6 rounded-r-3xl relative overflow-hidden group"
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <MessageSquareQuote size={120} />
                            </div>
                            <div className="relative z-10 flex gap-6 items-start">
                                <div className="bg-primary/10 p-3 rounded-2xl text-primary shrink-0">
                                    <Sparkles size={24} />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Match Reasoning</p>
                                    <p className="text-lg font-bold leading-relaxed text-foreground/80 italic">
                                        "{data.reasoning || "Analyzing candidate data points to determine role compatibility..."}"
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        <div className="flex flex-col gap-4">
                            <AnimatePresence>
                                {[
                                    {
                                        label: 'Skills Alignment',
                                        data: data.match_breakdown.skills,
                                        icon: TrendingUp,
                                        details: (
                                            <div className="flex-1 space-y-3">
                                                {data.match_breakdown.skills.must_have.matched.length > 0 && (
                                                    <div className="space-y-1.5">
                                                        <p className="text-[9px] font-black uppercase tracking-widest text-emerald-600">Matched Must-Haves</p>
                                                        <div className="flex flex-wrap gap-1">
                                                            {data.match_breakdown.skills.must_have.matched.slice(0, 8).map((s: string, i: number) => (
                                                                <span key={i} className="text-[9px] font-bold bg-emerald-500/10 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-500/10 flex items-center gap-1">
                                                                    <Check size={8} /> {s}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                                {data.match_breakdown.skills.must_have.missing.length > 0 && (
                                                    <div className="space-y-1.5">
                                                        <p className="text-[9px] font-black uppercase tracking-widest text-rose-600">Missing Critical</p>
                                                        <div className="flex flex-wrap gap-1">
                                                            {data.match_breakdown.skills.must_have.missing.slice(0, 8).map((s: string, i: number) => (
                                                                <span key={i} className="text-[9px] font-bold bg-rose-500/10 text-rose-700 px-1.5 py-0.5 rounded border border-rose-500/10 flex items-center gap-1">
                                                                    <X size={8} /> {s}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    },
                                    {
                                        label: 'Educational Depth',
                                        data: data.match_breakdown.education,
                                        icon: Calendar,
                                        details: (
                                            <div className="space-y-2">
                                                <div className="flex gap-2 sm:gap-4">
                                                    <div className="flex-1 p-2 sm:p-3 bg-background rounded-2xl border border-border/40 min-w-0">
                                                        <p className="text-[7px] sm:text-[8px] font-black uppercase tracking-widest text-muted-foreground mb-1 truncate">Required</p>
                                                        <p className="text-[10px] sm:text-[11px] font-black truncate" title={data.match_breakdown.education.required}>{data.match_breakdown.education.required}</p>
                                                    </div>
                                                    <div className={cn(
                                                        "flex-1 p-2 sm:p-3 rounded-2xl border min-w-0",
                                                        data.match_breakdown.education.status === 'match'
                                                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-900 dark:text-emerald-100"
                                                            : (data.match_breakdown.education.status === 'gap'
                                                                ? "bg-amber-500/10 border-amber-500/20 text-amber-900 dark:text-amber-100"
                                                                : "bg-muted/30 border-border/40 text-muted-foreground")
                                                    )}>
                                                        <p className={cn(
                                                            "text-[7px] sm:text-[8px] font-black uppercase tracking-widest mb-1 truncate opacity-70",
                                                            data.match_breakdown.education.status === 'match' ? "text-emerald-700 dark:text-emerald-400" :
                                                                (data.match_breakdown.education.status === 'gap' ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground")
                                                        )}>Provided</p>
                                                        <p className="text-[10px] sm:text-[11px] font-black truncate" title={data.match_breakdown.education.provided}>{data.match_breakdown.education.provided}</p>
                                                    </div>
                                                </div>
                                                <p className={cn("text-[10px] font-medium leading-relaxed",
                                                    data.match_breakdown.education.status === 'match' ? "text-emerald-600/80" :
                                                        (data.match_breakdown.education.status === 'gap' ? "text-amber-600/80" : "text-muted-foreground/80")
                                                )}>
                                                    {data.match_breakdown.education.status === 'match'
                                                        ? `Match Verified: Job requires ${data.match_breakdown.education.required} and candidate meets this with ${data.match_breakdown.education.provided}.`
                                                        : (data.match_breakdown.education.status === 'skipped'
                                                            ? "No Match Required: This job has no specific education requirements."
                                                            : `Gap Detected: Job requires ${data.match_breakdown.education.required} but candidate has ${data.match_breakdown.education.provided}.`)
                                                    }
                                                </p>
                                            </div>
                                        )
                                    },
                                    {
                                        label: 'Experience Tenure',
                                        data: data.match_breakdown.experience,
                                        icon: Briefcase,
                                        details: (
                                            <div className="space-y-2">
                                                <div className="flex gap-2 sm:gap-4">
                                                    <div className="flex-1 p-2 sm:p-3 bg-background rounded-2xl border border-border/40 min-w-0">
                                                        <p className="text-[7px] sm:text-[8px] font-black uppercase tracking-widest text-muted-foreground mb-1 truncate">Min. Level</p>
                                                        <p className="text-[10px] sm:text-[11px] font-black truncate" title={data.match_breakdown.experience.required}>{data.match_breakdown.experience.required}</p>
                                                    </div>
                                                    <div className={cn(
                                                        "flex-1 p-2 sm:p-3 rounded-2xl border min-w-0",
                                                        data.match_breakdown.experience.status === 'match'
                                                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-900 dark:text-emerald-100"
                                                            : (data.match_breakdown.experience.status === 'gap'
                                                                ? "bg-amber-500/10 border-amber-500/20 text-amber-900 dark:text-amber-100"
                                                                : "bg-muted/30 border-border/40 text-muted-foreground")
                                                    )}>
                                                        <p className={cn(
                                                            "text-[7px] sm:text-[8px] font-black uppercase tracking-widest mb-1 truncate opacity-70",
                                                            data.match_breakdown.experience.status === 'match' ? "text-emerald-700 dark:text-emerald-400" :
                                                                (data.match_breakdown.experience.status === 'gap' ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground")
                                                        )}>Candidate</p>
                                                        <p className="text-[10px] sm:text-[11px] font-black truncate" title={data.match_breakdown.experience.provided}>{data.match_breakdown.experience.provided}</p>
                                                    </div>
                                                </div>
                                                <p className={cn("text-[10px] font-medium leading-relaxed",
                                                    data.match_breakdown.experience.status === 'match' ? "text-emerald-600/80" :
                                                        (data.match_breakdown.experience.status === 'gap' ? "text-amber-600/80" : "text-muted-foreground/80")
                                                )}>
                                                    {data.match_breakdown.experience.status === 'match'
                                                        ? `Match Verified: Job requires ${data.match_breakdown.experience.required} level and candidate is at ${data.match_breakdown.experience.provided}.`
                                                        : (data.match_breakdown.experience.status === 'skipped'
                                                            ? "No Match Required: This job has no specific experience requirements."
                                                            : `Gap Detected: Job requires ${data.match_breakdown.experience.required} level but candidate is at ${data.match_breakdown.experience.provided}.`)
                                                    }
                                                </p>
                                            </div>
                                        )
                                    },
                                    { label: 'Logistic Match', data: data.match_breakdown.location, icon: MapPin },
                                    { label: 'Work Preferences', data: data.match_breakdown.job_type, icon: Activity }
                                ].map((item, idx, arr) => (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="py-8 first:pt-0 relative group"
                                    >
                                        <div className="flex flex-col md:flex-row md:items-start gap-3 md:gap-6">
                                            {/* Header Row on Mobile / Left Col on Desktop */}
                                            <div className="flex items-center justify-between w-full md:w-auto md:shrink-0 md:min-w-[200px] gap-2 pt-1">
                                                <div className="flex items-center gap-3 md:gap-4">
                                                    <div className="bg-primary/5 p-2 md:p-2.5 rounded-2xl text-primary group-hover:scale-110 transition-transform shrink-0">
                                                        <item.icon size={16} className="md:w-5 md:h-5" />
                                                    </div>

                                                    {/* Label on Mobile */}
                                                    <div className="md:hidden">
                                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">{item.label}</h4>
                                                    </div>

                                                    {/* Label on Desktop */}
                                                    <div className="hidden md:block">
                                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">{item.label}</h4>
                                                        <Badge variant="outline" className={cn(
                                                            "text-[8px] font-black tracking-widest uppercase border-0 px-2 rounded-full",
                                                            item.data.status === 'match' ? "bg-emerald-500/10 text-emerald-600" :
                                                                (item.data.status === 'gap' ? "bg-amber-500/10 text-amber-600" : "bg-muted/30 text-muted-foreground")
                                                        )}>
                                                            {item.data.status === 'match' ? 'Verified Match' : (item.data.status === 'gap' ? 'Gap Detected' : 'Not Specified')}
                                                        </Badge>
                                                    </div>
                                                </div>

                                                {/* Status Badge on Mobile (Right aligned) */}
                                                <div className="md:hidden">
                                                    <Badge variant="outline" className={cn(
                                                        "text-[8px] font-black tracking-widest uppercase border-0 px-2 rounded-full",
                                                        item.data.status === 'match' ? "bg-emerald-500/10 text-emerald-600" :
                                                            (item.data.status === 'gap' ? "bg-amber-500/10 text-amber-600" : "bg-muted/30 text-muted-foreground")
                                                    )}>
                                                        {item.data.status === 'match' ? 'Verified' : (item.data.status === 'gap' ? 'Gap Detected' : 'N/A')}
                                                    </Badge>
                                                </div>
                                            </div>

                                            {/* Content Section - Full Width on Mobile */}
                                            <div className="flex-1 min-w-0 w-full md:w-auto pl-2 md:pl-0">
                                                {item.details ? (
                                                    item.details
                                                ) : (
                                                    <p className="text-[11px] md:text-[12px] font-bold leading-relaxed mb-2 md:mb-3 text-foreground/90">
                                                        {item.data.summary || item.data.message}
                                                    </p>
                                                )}
                                            </div>

                                            {!item.details && (
                                                <div className="w-16 md:w-32 pt-1 hidden sm:block">
                                                    <div className="bg-muted/30 rounded-full h-1.5 overflow-hidden">
                                                        <motion.div
                                                            initial={{ width: 0 }}
                                                            animate={{ width: item.data.percent ? `${item.data.percent}%` : (item.data.status === 'match' || item.data.status === 'skipped' ? '100%' : '40%') }}
                                                            transition={{ duration: 1, delay: idx * 0.1 + 0.3 }}
                                                            className={cn("h-full",
                                                                item.data.status === 'match' ? "bg-emerald-500" :
                                                                    (item.data.status === 'gap' ? "bg-amber-500" : "bg-muted-foreground/30")
                                                            )}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        {idx < arr.length - 1 && <div className="absolute bottom-0 left-0 right-0 h-px bg-border/40" />}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.4 }}
                                className="p-8 rounded-[2rem] bg-slate-900 text-white flex flex-col items-center md:flex-row justify-between gap-8 relative overflow-hidden group shadow-xl"
                            >
                                <div className="absolute bottom-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                    <Sparkles size={100} />
                                </div>
                                <div className="relative z-10 flex-1 space-y-4">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">System Confidence</p>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-4xl font-black">{data.confidence || 0}%</span>
                                            <span className="text-[10px] font-bold text-slate-500 uppercase">Data Completeness</span>
                                        </div>
                                    </div>
                                    <p className="text-xs font-medium text-slate-400 leading-relaxed max-w-xl">
                                        This score indicates the reliability of our analysis based on the candidate's profile completeness. A higher score means we have more data points to verify their match.
                                    </p>
                                </div>
                                <div className="relative z-10 w-full md:w-auto">
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button variant="outline" className="w-full md:w-auto rounded-2xl bg-white/5 border-white/10 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest h-10 px-8 transition-all hover:scale-105 active:scale-95">
                                                View Scoring Logic
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-2xl bg-slate-950 text-white border-slate-800 rounded-[2.5rem] p-0 overflow-hidden">
                                            <div className="p-8 space-y-8">
                                                <div className="space-y-2">
                                                    <h3 className="text-2xl font-black uppercase tracking-tight font-heading flex items-center gap-3">
                                                        <Sparkles className="text-primary" />
                                                        Vetting Intelligence Logic
                                                    </h3>
                                                    <p className="text-slate-400 font-medium">How we verify and rank this candidate.</p>
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-8">
                                                    {/* Overall Score Logic */}
                                                    <div className="space-y-6">
                                                        <div className="bg-primary/10 p-4 rounded-3xl border border-primary/20">
                                                            <h4 className="text-sm font-black uppercase tracking-widest text-primary mb-4">Match Strength (100%)</h4>
                                                            <ul className="space-y-3">
                                                                <li className="flex items-center justify-between text-xs font-bold">
                                                                    <span>Education</span>
                                                                    <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">40%</span>
                                                                </li>
                                                                <li className="flex items-center justify-between text-xs font-bold">
                                                                    <span>Skills Match</span>
                                                                    <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">30%</span>
                                                                </li>
                                                                <li className="flex items-center justify-between text-xs font-bold">
                                                                    <span>Experience</span>
                                                                    <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">20%</span>
                                                                </li>
                                                                <li className="flex items-center justify-between text-xs font-bold">
                                                                    <span>Logistics</span>
                                                                    <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">10%</span>
                                                                </li>
                                                            </ul>
                                                        </div>
                                                        <p className="text-[11px] text-slate-500 leading-relaxed">
                                                            This weighted score represents how closely the candidate's qualifications align with your specific job requirements.
                                                        </p>
                                                    </div>

                                                    {/* Confidence Logic */}
                                                    <div className="space-y-6">
                                                        <div className="bg-emerald-500/10 p-4 rounded-3xl border border-emerald-500/20">
                                                            <h4 className="text-sm font-black uppercase tracking-widest text-emerald-500 mb-4">System Confidence</h4>
                                                            <ul className="space-y-3">
                                                                <li className="flex items-center justify-between text-xs font-bold">
                                                                    <span>Profile Bio</span>
                                                                    <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                                </li>
                                                                <li className="flex items-center justify-between text-xs font-bold">
                                                                    <span>Skills Listed</span>
                                                                    <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                                </li>
                                                                <li className="flex items-center justify-between text-xs font-bold">
                                                                    <span>Work History</span>
                                                                    <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                                </li>
                                                                <li className="flex items-center justify-between text-xs font-bold">
                                                                    <span>Education</span>
                                                                    <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                                </li>
                                                            </ul>
                                                        </div>
                                                        <p className="text-[11px] text-slate-500 leading-relaxed">
                                                            Confidence measures data completeness. A low confidence score suggests the candidate might be a better match than the data currently shows.
                                                        </p>
                                                    </div>
                                                </div>

                                                <Button variant="outline" className="w-full rounded-2xl bg-white/5 border-white/10 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest h-12" onClick={(e) => (e.target as HTMLElement).closest('button')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))}>
                                                    Close Analysis
                                                </Button>
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                )
                }

                {/* Bio / Summary */}
                {
                    primaryResume?.bio && (
                        <div className="relative py-12 border-y border-border/40">
                            <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-background px-4">
                                <Activity size={24} className="text-primary opacity-20" />
                            </div>
                            <p className="text-2xl md:text-3xl font-serif text-foreground/80 leading-relaxed italic text-center max-w-3xl mx-auto">
                                "{primaryResume.bio}"
                            </p>
                        </div>
                    )
                }

                {/* Timeline & Skills */}
                <div className="space-y-16">
                    <div className="space-y-8">
                        <div className="flex items-baseline gap-4">
                            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground font-heading italic">Professional Experience</h3>
                            <div className="h-px flex-1 bg-border/40" />
                        </div>
                        <div className="relative pl-8 space-y-12 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-border/60">
                            {primaryResume?.experience?.map((exp: any, i: number) => (
                                <div key={i} className="relative group">
                                    <div className="absolute -left-[35px] top-1 h-5 w-5 rounded-full bg-background border-4 border-primary group-hover:scale-125 transition-transform shadow-sm" />
                                    <div className="space-y-4">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                            <h4 className="text-2xl font-black uppercase tracking-tight group-hover:text-primary transition-colors font-heading">{exp.position}</h4>
                                            <div className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full bg-muted/50 text-muted-foreground border">
                                                {exp.start_date ? format(new Date(exp.start_date), 'MMM yyyy') : ''} — {exp.current ? ' Present' : exp.end_date ? format(new Date(exp.end_date), 'MMM yyyy') : ''}
                                            </div>
                                        </div>
                                        <p className="text-lg font-bold text-muted-foreground/80">{exp.company}</p>
                                        <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap max-w-3xl">{exp.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-6">
                        <div className="space-y-8">
                            <div className="flex items-baseline gap-4">
                                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground font-heading italic">Education</h3>
                                <div className="h-px flex-1 bg-border/40" />
                            </div>
                            <div className="space-y-6">
                                {primaryResume?.education?.map((edu: any, i: number) => (
                                    <div key={i} className="p-6 rounded-3xl bg-muted/20 border border-border/50 hover:bg-muted/30 transition-all">
                                        <h4 className="text-base font-black uppercase tracking-tight mb-2 font-heading">{edu.institution}</h4>
                                        <p className="text-sm font-bold text-muted-foreground/90">{edu.degree}</p>
                                        <p className="text-xs font-medium text-muted-foreground/60">{edu.field_of_study}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="flex items-baseline gap-4">
                                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground font-heading italic">Skills</h3>
                                <div className="h-px flex-1 bg-border/40" />
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {primaryResume?.skills?.map((skill: string, i: number) => (
                                    <Badge key={i} variant="secondary" className="px-4 py-2 rounded-xl bg-background border border-border/50 text-foreground font-bold text-[10px] uppercase tracking-wider">
                                        {skill}
                                    </Badge>
                                ))}
                            </div>

                            {isAdminOrStaff && applications && applications.length > 0 && (
                                <div className="pt-6 space-y-6">
                                    <div className="flex items-baseline gap-4">
                                        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground font-heading opacity-50">Interactions</h3>
                                        <div className="h-px flex-1 bg-border/20" />
                                    </div>
                                    <div className="grid grid-cols-1 gap-4">
                                        {applications.map((app: any) => (
                                            <Link
                                                key={app.id}
                                                to={`/dashboard/recruitment/employer/applications/${app.id}`}
                                                className="group flex items-center justify-between p-4 rounded-2xl border border-border/40 hover:bg-muted/50 transition-all"
                                            >
                                                <div>
                                                    <p className="text-[10px] font-black uppercase mb-1 group-hover:text-primary transition-colors">{app.job?.title}</p>
                                                    <p className="text-[10px] font-bold text-muted-foreground">{format(new Date(app.created_at), 'MMM yyyy')}</p>
                                                </div>
                                                <Badge variant="outline" className="text-[10px] uppercase font-black tracking-widest bg-primary/5 text-primary border-primary/20">{app.status}</Badge>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div >
        </div >
    );
};
