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
    Users,
    MapPin,
    Clock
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
    const [invitationStatus, setInvitationStatus] = useState<string | null>(null);

    const isAdminOrStaff = currentUser?.role === 'admin' || currentUser?.role === 'staff';
    const canInvite = !!jobId && data?.can_invite;

    useEffect(() => {
        const fetchCandidate = async () => {
            if (initialData) return;

            setLoading(true);
            try {
                const response = await axios.get(`/jobs/candidates/${candidateId}${jobId ? `?job_id=${jobId}` : ""}`);
                setData(response.data);
                if (response.data.has_invited) {
                    setHasInvited(true);
                    setInvitationStatus(response.data.invitation_status);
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
            setInvitationStatus(data.invitation_status);
        }
    }, [data]);

    const handleInvite = async () => {
        if (!jobId || inviting || hasInvited) return;

        setInviting(true);
        try {
            await axios.post(`/invitations`, { job_id: jobId, candidate_id: candidateId });
            toast.success("Invitation sent successfully!");
            setHasInvited(true);
            setInvitationStatus('pending');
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
            <div className="flex flex-col sm:flex-row items-start justify-between gap-6 pb-6 border-b border-border/40">
                <div className="flex-1 w-full text-left">
                    <div className="flex items-center gap-3 mb-4">
                         <Avatar className="h-12 w-12 md:h-24 md:w-24 border-2 md:border-4 border-primary/10 shadow-lg shrink-0">
                            <AvatarImage src={user.avatar} />
                            <AvatarFallback className="text-sm md:text-2xl bg-primary/5 text-primary font-black uppercase">
                                {user.name.substring(0, 2)}
                            </AvatarFallback>
                        </Avatar>
                        <h1 className="text-xl md:text-3xl font-extrabold tracking-tight font-heading text-foreground">
                            {user.name}
                        </h1>
                    </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 mb-4">
                             <div className="text-sm md:text-lg font-bold text-muted-foreground/80">
                                {primaryResume?.title || "Professional Talent Portfolio"}
                            </div>
                            <div className="text-sm md:text-lg font-bold text-muted-foreground/50 flex items-center gap-2">
                                <MapPin size={14} className="text-primary/40" />
                                {user.profile?.city}, {user.profile?.state}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2 md:gap-4 mb-6">
                            <div className="text-[10px] md:text-xs font-bold text-primary flex items-center gap-2 bg-primary/5 px-3 py-1.5 rounded-full border border-primary/10 w-fit shrink-0">
                                <Mail size={12} /> {user.email}
                            </div>
                            {user.profile?.phone && (
                                <div className="text-[10px] md:text-xs font-bold text-primary flex items-center gap-2 bg-primary/5 px-3 py-1.5 rounded-full border border-primary/10 w-fit shrink-0">
                                    <Phone size={12} /> {user.profile.phone}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {showActions && (
                    <div className="w-full sm:w-auto">
                        {jobId && (
                            (() => {
                                const existingApplication = data.applications?.find((app: any) => app.job_id == jobId);

                                return (
                                    <div className="flex flex-col gap-4">
                                        {existingApplication ? (
                                            <Button
                                                variant="outline"
                                                className="rounded-full px-8 h-12 font-bold text-xs uppercase tracking-widest border-primary/20 text-primary bg-primary/5 hover:bg-primary/10 w-full sm:w-auto"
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
                                                    "rounded-full px-8 h-12 font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/10 transition-all w-full sm:w-auto",
                                                    hasInvited && invitationStatus === 'pending' && "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100/50 italic dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50",
                                                    hasInvited && invitationStatus === 'accepted' && "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100 italic dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50",
                                                    hasInvited && invitationStatus === 'rejected' && "bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100 italic dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/50",
                                                    hasInvited && invitationStatus === 'expired' && "bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100 italic dark:bg-slate-950/20 dark:text-slate-400 dark:border-slate-900/50",
                                                    hasInvited && !invitationStatus && "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100 italic"
                                                )}
                                                onClick={handleInvite}
                                                disabled={inviting || hasInvited || !canInvite}
                                            >
                                                {hasInvited ? (
                                                    <span className="flex items-center gap-2">
                                                        <CheckCircle2 size={16} />
                                                        {invitationStatus === 'pending' ? 'Invitation Pending' :
                                                         invitationStatus === 'accepted' ? 'Invitation Accepted' :
                                                         invitationStatus === 'rejected' ? 'Invitation Declined' :
                                                         invitationStatus === 'expired' ? 'Invitation Expired' :
                                                         'Already Invited'}
                                                    </span>
                                                ) : inviting ? (
                                                    <span className="flex items-center gap-2 animate-pulse"><Loader2 size={16} className="animate-spin" /> Sending...</span>
                                                ) : !canInvite ? (
                                                    <span className="flex items-center gap-2 opacity-50"><X size={16} /> Restricted to Owner</span>
                                                ) : (
                                                    <span className="flex items-center gap-2"><Sparkles size={16} /> Send Invitation</span>
                                                )}
                                            </Button>
                                        )}
                                        
                                        {(isAdminOrStaff || !user.is_beta_discovery) && (
                                            <div className="flex items-center gap-3 justify-start sm:justify-end">
                                                <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 hover:bg-primary/5 text-primary border border-primary/10" asChild>
                                                    <a href={`mailto:${user.email}`} title="Send Email"><Mail size={18} /></a>
                                                </Button>
                                                {user.profile?.phone && (
                                                    <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 hover:bg-primary/5 text-primary border border-primary/10" asChild>
                                                        <a href={`tel:${user.profile.phone}`} title="Call Candidate"><Phone size={18} /></a>
                                                    </Button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })()
                        )}
                    </div>
                )}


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
                            <p className="text-lg md:text-2xl font-serif text-foreground/80 leading-relaxed italic text-center max-w-3xl mx-auto px-4">
                                "{primaryResume.bio}"
                            </p>
                        </div>
                    )
                }

                {/* Timeline & Skills */}
                <div className="space-y-16">
                    <div className="space-y-8">
                        <div className="flex items-baseline gap-4">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70 font-heading">Professional Experience</h3>
                            <div className="h-px flex-1 bg-border/40" />
                        </div>
                        <div className="relative pl-8 space-y-10 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-border/60">
                            {primaryResume?.experience?.map((exp: any, i: number) => (
                                <div key={i} className="relative group">
                                    <div className="absolute -left-[35px] top-1.5 h-5 w-5 rounded-full bg-background border-4 border-primary/80 group-hover:scale-110 transition-transform shadow-sm" />
                                    <div className="space-y-2">
                                        <div className="flex flex-col gap-1">
                                            <h4 className="text-lg md:text-xl font-bold tracking-tight text-foreground/90 group-hover:text-primary transition-colors font-heading leading-tight">{exp.title || exp.position}</h4>
                                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground/60">
                                                <Clock size={13} className="opacity-75" />
                                                {exp.start_date ? format(new Date(exp.start_date), 'MMM yyyy') : ''} — {exp.current ? 'Present' : exp.end_date ? format(new Date(exp.end_date), 'MMM yyyy') : ''}
                                            </div>
                                        </div>
                                        <p className="text-sm font-semibold text-muted-foreground/80">{exp.company}</p>
                                        <p className="text-sm text-muted-foreground/60 leading-relaxed whitespace-pre-wrap max-w-3xl">{exp.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-6">
                        <div className="space-y-8">
                            <div className="flex items-baseline gap-4">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70 font-heading">Education</h3>
                                <div className="h-px flex-1 bg-border/40" />
                            </div>
                            <div className="space-y-6">
                                {primaryResume?.education?.map((edu: any, i: number) => (
                                    <div key={i} className="p-5 md:p-6 rounded-3xl bg-muted/20 border border-border/50 hover:bg-muted/30 transition-all">
                                        <h4 className="text-sm md:text-base font-bold tracking-tight mb-2 font-heading text-foreground/90">{edu.institution}</h4>
                                        <p className="text-xs md:text-sm font-semibold text-muted-foreground/80">{edu.degree}</p>
                                        <p className="text-[10px] md:text-xs font-medium text-muted-foreground/50">{edu.field_of_study}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="flex items-baseline gap-4">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70 font-heading">Skills</h3>
                                <div className="h-px flex-1 bg-border/40" />
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {primaryResume?.skills?.map((skill: string, i: number) => (
                                    <Badge key={i} variant="secondary" className="px-3.5 py-1.5 rounded-xl bg-muted/40 border border-border/45 text-foreground/80 font-medium text-xs tracking-normal">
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
            </div>
        </div>
    );
};
