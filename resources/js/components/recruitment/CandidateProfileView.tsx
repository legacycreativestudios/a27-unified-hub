import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Mail,
    Briefcase,
    Activity,
    Sparkles,
    CheckCircle2,
    Loader2,
    X,
    Phone,
    Users
} from "lucide-react";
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
import { MatchIntelligence } from "@/components/recruitment/MatchIntelligence";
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
                {/* Unified Match Intelligence */}
                {data.match_breakdown ? (
                    <MatchIntelligence data={{
                        score: data.score,
                        reasoning: data.reasoning,
                        confidence: data.confidence,
                        match_breakdown: data.match_breakdown
                    }} />
                ) : (
                    <div className="py-20 text-center border border-dashed rounded-[2rem] text-muted-foreground/30 font-bold text-xs uppercase tracking-widest flex flex-row items-center justify-center gap-4">
                        <Users className="opacity-20" size={24} />
                        Automated vetting audit unavailable for this candidate profile
                    </div>
                )}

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
