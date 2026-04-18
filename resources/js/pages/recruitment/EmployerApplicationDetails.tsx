import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Loader2, ArrowLeft, Mail, Calendar, Briefcase, CheckCircle, XCircle, MapPin, Phone, Eye, ShieldCheck, Coins, Sparkles, TrendingUp, Info, Video, Clock, Wallet } from "lucide-react";
import { useJobs, JobApplication } from "@/hooks/useJobs";
import { format, addDays, startOfToday, nextMonday, parseISO } from "date-fns";
import { useConfirm } from "@/hooks/useConfirm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import { CandidateProfileDialog } from "@/components/recruitment/CandidateProfileDialog";
import InterviewFeedbackModal from "@/components/recruitment/InterviewFeedbackModal";
import { cn } from "@/lib/utils";

const EmployerApplicationDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user: currentUser } = useAuth();
    const { getApplication, updateApplicationStatus, isLoading } = useJobs();
    const [application, setApplication] = useState<JobApplication | null>(null);
    const [matchBreakdown, setMatchBreakdown] = useState<any>(null);

    const [isUpdating, setIsUpdating] = useState(false);
    const [notes, setNotes] = useState("");

    // Interview State
    const [showInterviewModal, setShowInterviewModal] = useState(false);
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [offeredSalary, setOfferedSalary] = useState('');
    const [interviewData, setInterviewData] = useState({
        date: '',
        time: '',
        type: 'video' as 'video' | 'phone' | 'in-person',
        location: '',
        meeting_link: '',
        notes: ''
    });

    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [profileDialogOpen, setProfileDialogOpen] = useState(false);

    useEffect(() => {
        const fetchApp = async () => {
            if (id) {
                const data = await getApplication(Number(id));
                if (data) {
                    setApplication(data.application);
                    setMatchBreakdown(data.match_breakdown);
                }
            }
        };
        fetchApp();
    }, [id, getApplication]);

    const { prompt, confirm } = useConfirm();

    const handleStatusUpdate = async (newStatus: string, incomingNotes?: string, extraData?: any) => {
        if (!application) return;

        let notesToSubmit = incomingNotes || "";
        let confirmed = false;

        if (newStatus === 'rejected') {
            const result = await prompt({
                title: "Reject Application",
                description: "Are you sure you want to reject this application? You can add optional feedback.",
                confirmText: "Reject Application",
                variant: "destructive",
                inputType: "textarea",
                defaultValue: extraData?.notes || "",
                placeholder: "Reason for rejection (optional)..."
            });
            if (result !== null) {
                confirmed = true;
                notesToSubmit = result;
            }
        } else if (newStatus === 'offered') {
            confirmed = true;
        } else if (newStatus === 'hired') {
            confirmed = await confirm({
                title: "Hire Candidate",
                description: "This will mark the candidate as hired. This action cannot be easily undone.",
                confirmText: "Confirm Hire",
            });
        } else if (newStatus === 'interviewed') {
            if (application.interview) {
                try {
                    const dateObj = new Date(application.interview.scheduled_at);
                    setInterviewData({
                        date: format(dateObj, 'yyyy-MM-dd'),
                        time: format(dateObj, 'HH:mm'),
                        type: (application.interview.type as any) || 'video',
                        location: application.interview.location || '',
                        meeting_link: application.interview.meeting_link || '',
                        notes: application.interview.notes || ''
                    });
                } catch (e) {
                    console.error("Error parsing interview date", e);
                }
            }
            setShowInterviewModal(true);
            return;
        } else {
            confirmed = await confirm({
                title: `Mark as ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`,
                description: `Are you sure you want to change the status to ${newStatus}?`,
                confirmText: "Update Status",
            });
        }

        if (!confirmed) return;

        setIsUpdating(true);
        const result = await updateApplicationStatus(application.id, newStatus, notesToSubmit, extraData);
        if (result.success && result.application) {
            setApplication(result.application);
            toast.success(`Application marked as ${newStatus}`);
        } else {
            toast.error("Failed to update status");
        }
        setIsUpdating(false);
    };

    const submitInterview = async () => {
        if (!application || !interviewData.date || !interviewData.time) {
            toast.error("Please select a date and time");
            return;
        }

        setIsUpdating(true);
        const scheduledAt = `${interviewData.date}T${interviewData.time}`;

        try {
            const result = await updateApplicationStatus(
                application.id,
                'interviewed',
                interviewData.notes,
                {
                    scheduled_at: scheduledAt,
                    type: interviewData.type,
                    location: (interviewData.type === 'in-person' || interviewData.type === 'phone') ? interviewData.location : undefined,
                    meeting_link: interviewData.type === 'video' ? interviewData.meeting_link : undefined
                }
            );

            if (result.success && result.application) {
                setApplication(result.application);
                toast.success("Interview scheduled successfully!");
                setShowInterviewModal(false);
            } else {
                toast.error("Failed to schedule interview");
            }
        } catch (err) {
            console.error(err);
            toast.error("An unexpected error occurred");
        } finally {
            setIsUpdating(false);
        }
    };

    if (isLoading || !application) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'hired': return 'bg-green-100 text-green-800';
            case 'offered': return 'bg-orange-100 text-orange-800';
            case 'shortlisted': return 'bg-blue-100 text-blue-800';
            case 'rejected': return 'bg-red-100 text-red-800';
            case 'interviewed': return 'bg-purple-100 text-purple-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const isRedacted = ['pending', 'reviewed'].includes(application.status);

    return (
        <div className="min-h-screen bg-transparent">
            {/* Header / Operations Ribbon Section */}
            <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-border/50">
                <div className="max-w-4xl mx-auto px-6 py-4 space-y-6">
                    {/* Navigation Row */}
                    <div className="flex items-center">
                        <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => navigate(-1)} 
                            className="-ml-2 h-8 px-2 text-muted-foreground hover:text-primary transition-all flex items-center gap-2 group"
                        >
                            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Back to Applications</span>
                        </Button>
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <Avatar className="h-14 w-14 border-2 border-background shadow-xl ring-2 ring-primary/5">
                                <AvatarImage src={application.applicant?.avatar} />
                                <AvatarFallback className="text-lg bg-primary/10 text-primary font-black">
                                    {application.applicant?.name.substring(0, 2).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setProfileDialogOpen(true)}
                                        className="text-xl font-black tracking-tight hover:text-primary transition-all text-left"
                                    >
                                        {application.applicant?.name}
                                    </button>
                                    <Badge className={cn("text-[10px] font-black uppercase tracking-widest px-2", getStatusColor(application.status))}>
                                        {application.status}
                                    </Badge>
                                </div>
                                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground font-medium">
                                    <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3" /> Applied {format(new Date(application.created_at), 'MMM d, yyyy')}</span>
                                    <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                                    <span className="text-foreground font-bold">{application.job?.title}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 bg-muted/30 p-1.5 rounded-2xl border border-border/40">
                            {(!application?.job || application.job.employer?.id === currentUser?.id || currentUser?.role === 'admin' || currentUser?.role === 'staff') ? (
                                <>
                                    {(application.status === 'pending' || application.status === 'reviewed') && (
                                        <>
                                            <Button
                                                size="sm"
                                                className="bg-primary text-primary-foreground font-bold rounded-xl px-5 h-9"
                                                onClick={() => handleStatusUpdate('shortlisted')}
                                                disabled={isUpdating}
                                            >
                                                <CheckCircle className="mr-2 h-4 w-4" /> Shortlist
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-red-500 hover:bg-red-50 font-bold rounded-xl h-9 px-3"
                                                onClick={() => handleStatusUpdate('rejected')}
                                                disabled={isUpdating}
                                            >
                                                <XCircle className="h-4 w-4" />
                                            </Button>
                                        </>
                                    )}

                                    {application.status === 'shortlisted' && (
                                        <>
                                            <Button
                                                size="sm"
                                                className="bg-primary font-bold rounded-xl px-5 h-9"
                                                onClick={() => handleStatusUpdate('interviewed')}
                                                disabled={isUpdating}
                                            >
                                                <Calendar className="mr-2 h-4 w-4" /> Schedule Interview
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="font-bold rounded-xl h-9"
                                                onClick={() => handleStatusUpdate('pending')}
                                                disabled={isUpdating}
                                            >
                                                <ArrowLeft className="mr-2 h-4 w-4" /> Move Back
                                            </Button>
                                        </>
                                    )}

                                    {application.status === 'interviewed' && (
                                        <>
                                            <Button
                                                size="sm"
                                                className="bg-primary font-bold rounded-xl px-5 h-9"
                                                onClick={() => setShowOfferModal(true)}
                                                disabled={isUpdating}
                                            >
                                                <Briefcase className="mr-2 h-4 w-4" /> Make Offer
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-orange-600 hover:bg-orange-50 font-bold rounded-xl h-9"
                                                onClick={() => setShowInterviewModal(true)}
                                                disabled={isUpdating}
                                            >
                                                <Calendar className="mr-2 h-4 w-4" /> Reschedule
                                            </Button>
                                        </>
                                    )}

                                    {application.status === 'offered' && (
                                        <div className="flex items-center gap-2">
                                            <div className="px-4 py-1.5 bg-secondary/30 rounded-xl text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                                <Loader2 className="h-3 w-3 animate-spin" /> Awaiting Decision
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-red-500 hover:bg-red-50 font-bold rounded-xl h-9"
                                                onClick={() => handleStatusUpdate('rejected')}
                                                disabled={isUpdating}
                                            >
                                                Withdraw Offer
                                            </Button>
                                        </div>
                                    )}

                                    {application.status === 'rejected' && (
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline" className="text-red-500 border-red-200">Rejected</Badge>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="font-bold rounded-xl h-9"
                                                onClick={() => handleStatusUpdate('pending')}
                                                disabled={isUpdating}
                                            >
                                                <ArrowLeft className="mr-2 h-4 w-4" /> Reconsider
                                            </Button>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="px-4 py-1.5 bg-muted/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                    <ShieldCheck size={14} /> Read-Only Mode
                                </div>
                            )}

                            <Separator orientation="vertical" className="h-6 mx-1" />

                            {!isRedacted && (
                                <Button asChild variant="ghost" size="sm" className="font-bold rounded-xl h-9">
                                    <a
                                        href={application.cv_file
                                            ? `/api/applications/${application.id}/cv?preview=true`
                                            : `/dashboard/recruitment/employer/applications/${application.id}/cv`
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Eye className="mr-2 h-4 w-4" /> CV
                                    </a>
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <main className="max-w-4xl mx-auto px-6 py-6 space-y-10">
                {/* 1. Recruitment Intelligence Audit (Priority #1) */}
                {matchBreakdown && (
                    <section className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-1000">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                                <Sparkles size={14} className="text-slate-300" /> Talent Analysis Scan
                            </h3>
                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 leading-none mb-1">Overall Match</p>
                                    <h4 className={cn(
                                        "text-2xl font-black leading-none",
                                        (application.match_score || 0) >= 80 ? "text-emerald-600" :
                                        (application.match_score || 0) >= 60 ? "text-amber-600" : "text-rose-500"
                                    )}>
                                        {Math.round((application.match_score || 0))}%
                                    </h4>
                                </div>
                                <div className={cn(
                                    "h-10 w-10 border flex items-center justify-center rounded-lg",
                                    (application.match_score || 0) >= 80 ? "border-emerald-100 bg-emerald-50/10 text-emerald-600" :
                                    (application.match_score || 0) >= 60 ? "border-amber-100 bg-amber-50/10 text-amber-600" : "border-rose-100 bg-rose-50/10 text-rose-500"
                                )}>
                                    <TrendingUp size={18} />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-10 py-2">
                             {/* Row 1: The Summary (Full Width) */}
                            <div className="space-y-3">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">The AI's Summary</p>
                                <div className="text-base leading-relaxed text-slate-600 whitespace-pre-wrap font-medium border-l-[3px] border-slate-200 pl-6 italic max-w-4xl">
                                    {matchBreakdown.reasoning?.narrative || matchBreakdown.reasoning}
                                </div>
                            </div>

                            {/* Row 2: Intelligence Report (Minimalist indents) */}
                            <div className="space-y-12 pt-10 border-t border-slate-100">
                                <div className="space-y-4">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Detailed Breakdown</p>
                                    <div className="text-sm leading-relaxed text-slate-500 whitespace-pre-wrap font-medium pl-6">
                                        {matchBreakdown.reasoning?.tiered}
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Skill & Quality Checklist</p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 pl-6">
                                        {[
                                            { label: 'Industry Fit', val: (matchBreakdown.industry?.passed) ? 100 : 40, icon: ShieldCheck, status: matchBreakdown.industry?.status },
                                            { label: 'Core Skills', val: matchBreakdown.skills?.percent || 0, icon: Sparkles, status: matchBreakdown.skills?.status },
                                            { label: 'Work Level Fit', val: matchBreakdown.experience?.passed ? 100 : 40, icon: Briefcase, status: matchBreakdown.experience?.status },
                                            { label: 'Salary Alignment', val: matchBreakdown.budget?.passed ? 100 : (matchBreakdown.budget?.status === 'warning' ? 70 : 30), icon: Wallet, status: matchBreakdown.budget?.status },
                                            { label: 'Education Check', val: matchBreakdown.education?.passed ? 100 : 40, icon: Info, status: matchBreakdown.education?.status },
                                            { label: 'Ideal Start Date', val: matchBreakdown.availability?.passed ? 100 : 60, icon: Clock, status: matchBreakdown.availability?.status }
                                        ].map((item, idx) => (
                                            <div key={idx} className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                                        <item.icon size={12} className={cn(
                                                            item.status === 'match' ? "text-emerald-500/70" : 
                                                            item.status === 'gap' ? "text-rose-500/70" : 
                                                            item.status === 'warning' ? "text-amber-500/70" : "text-slate-300"
                                                        )} />
                                                        {item.label}
                                                    </div>
                                                    <Badge className={cn("text-[8px] font-bold uppercase h-4 px-2 border-0 shadow-none", 
                                                        item.status === 'match' ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-50" : 
                                                        item.status === 'gap' ? "bg-rose-50 text-rose-600 hover:bg-rose-50" : 
                                                        item.status === 'warning' ? "bg-amber-50 text-amber-700 hover:bg-amber-50" : "bg-slate-50 text-slate-400 hover:bg-slate-50")}>
                                                        {item.status === 'match' ? "Match" : 
                                                         item.status === 'gap' ? "Gap" : 
                                                         item.status === 'warning' ? "Warning" : "N/A"}
                                                    </Badge>
                                                </div>
                                                <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                                    <div 
                                                        className={cn("h-full transition-all duration-1000", 
                                                            item.status === 'match' ? "bg-emerald-500/40" : 
                                                            item.status === 'gap' ? "bg-rose-500/40" : 
                                                            item.status === 'warning' ? "bg-amber-500/40" : "bg-slate-200")}
                                                        style={{ width: `${item.val}%` }} 
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {isRedacted ? (
                            <div className="flex gap-4 items-start p-4 bg-primary/5 rounded-xl border border-primary/10">
                                <ShieldCheck className="h-6 w-6 text-primary shrink-0" />
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Pre-Vetting Mode</p>
                                    <p className="text-[11px] text-muted-foreground leading-tight">Contact information is unlocked once application is moved to <strong>Shortlist</strong>.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="pt-10 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest leading-none">Primary Email</p>
                                    <p className="text-sm font-bold text-slate-600 truncate">{application.applicant?.email}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest leading-none">Phone</p>
                                    <p className="text-sm font-bold text-slate-600">{application.applicant?.profile?.phone || 'Not provided'}</p>
                                </div>
                                <div className="space-y-1 text-right">
                                    <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest leading-none">Home Location</p>
                                    <p className="text-sm font-bold text-slate-600 truncate">{[application.applicant?.profile?.city, application.applicant?.profile?.state].filter(Boolean).join(', ') || 'Global'}</p>
                                </div>
                            </div>
                        )}
                    </section>
                )}

                <Separator className="opacity-50" />

                {/* 2. Professional Narrative */}
                <section className="space-y-6">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                        <Mail size={14} className="text-primary" /> Application Personal Note
                    </h3>
                    <div className="text-lg leading-relaxed text-foreground/80 whitespace-pre-wrap pl-6 border-l-2 border-primary/10">
                        {application.cover_letter || "No cover letter provided."}
                    </div>
                </section>

                <Separator className="opacity-50" />

                {/* 3. Work History */}
                <section className="space-y-10">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                        <Briefcase size={14} className="text-primary" /> Professional Experience
                    </h3>

                    <div className="space-y-12">
                        {(application as any).resume_snapshot?.experience?.map((exp: any, i: number) => (
                            <div key={i} className="group relative pl-10 border-l border-border/50 transition-all hover:border-primary/30">
                                <div className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-background border border-border group-hover:border-primary group-hover:scale-125 transition-all" />
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xl font-black tracking-tight">{exp.title}</h4>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground bg-muted/30 px-3 py-1 rounded-full">
                                            {exp.start_date} — {exp.current ? 'PRESENT' : exp.end_date}
                                        </span>
                                    </div>
                                    <p className="text-base font-bold text-primary">{exp.company}</p>
                                    {exp.description && (
                                        <p className="text-base mt-4 text-muted-foreground leading-relaxed max-w-3xl">
                                            {exp.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )) || <p className="text-sm text-muted-foreground italic">No experience listed.</p>}
                    </div>
                </section>

                <Separator className="opacity-50" />

                {/* 4. Education */}
                <section className="space-y-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                        <ShieldCheck size={14} className="text-primary" /> Education & Qualifications
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pl-6">
                        {(application as any).resume_snapshot?.education?.map((edu: any, i: number) => (
                            <div key={i} className="space-y-2">
                                <h5 className="text-lg font-black leading-tight">{edu.degree}</h5>
                                <p className="text-sm font-bold text-muted-foreground">{edu.institution}</p>
                                <div className="text-[10px] font-black uppercase tracking-widest text-primary/70">
                                    {edu.field_of_study} • {edu.start_date} - {edu.end_date}
                                </div>
                            </div>
                        )) || <p className="text-sm text-muted-foreground italic">No education listed.</p>}
                    </div>
                </section>

                <Separator className="opacity-50" />

                {/* 5. Screening Logistics */}
                <section className="space-y-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                        <CheckCircle size={14} className="text-primary" /> Logistics & Screening
                    </h3>
                    <div className="grid gap-6 pl-6">
                        {(application as any).screening_answers?.map((ans: any, index: number) => (
                            <div key={index} className="space-y-2">
                                <p className="text-sm font-black tracking-tight flex items-center gap-2">
                                    <span className="text-primary/40">Q.</span> {ans.question}
                                </p>
                                <p className="text-base text-muted-foreground leading-relaxed pl-6 italic">
                                    &ldquo;{ans.answer}&rdquo;
                                </p>
                            </div>
                        )) || <p className="text-sm text-muted-foreground italic">No screening questions provided.</p>}
                    </div>
                </section>

                {/* Interview Session (If exists) */}
                {application.interview && (
                    <>
                        <Separator className="opacity-50" />
                        <section className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                                    <Video size={14} className="text-primary" /> Scheduled Interview Session
                                </h3>
                                {application.interview.status === 'scheduled' && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowFeedbackModal(true)}
                                        className="text-[9px] font-black uppercase tracking-widest h-7 border-primary/20 text-primary hover:bg-primary/5"
                                    >
                                        Submit Scorecard
                                    </Button>
                                )}
                            </div>

                            <div className="p-8 rounded-2xl bg-primary/[0.03] border border-primary/10 flex flex-col md:flex-row gap-12 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
                                    <Clock size={80} />
                                </div>
                                <div className="flex items-center gap-5 relative z-10">
                                    <div className="h-14 w-14 rounded-xl bg-primary flex flex-col items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
                                        <span className="text-[9px] font-black uppercase leading-none">{format(new Date(application.interview.scheduled_at), 'MMM')}</span>
                                        <span className="text-xl font-black leading-none">{format(new Date(application.interview.scheduled_at), 'd')}</span>
                                    </div>
                                    <div>
                                        <p className="text-lg font-black">{format(new Date(application.interview.scheduled_at), 'p')}</p>
                                        <Badge variant="outline" className="text-[9px] font-black uppercase h-4 px-2 border-primary/20 text-primary bg-background">
                                            {application.interview.type}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="space-y-1 relative z-10">
                                    <p className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest leading-none mb-2">Session Logistics</p>
                                    <div className="text-sm font-bold">
                                        {application.interview.type === 'video' ? (
                                            <a href={application.interview.meeting_link} target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-2">
                                                Launch Virtual Meeting <Eye size={12} />
                                            </a>
                                        ) : (
                                            <span className="flex items-center gap-2"><MapPin size={12} className="text-muted-foreground" /> {application.interview.location}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>
                    </>
                )}

                {/* Contract / Placement (If hired/offered) */}
                {(application.status === 'offered' || application.status === 'hired') && (
                    <>
                        <Separator className="opacity-0 h-4" />
                        <section className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                                    <Coins size={14} className="text-slate-300" /> Final Offer Details
                                </h3>
                                <Badge variant="outline" className="text-[9px] font-bold uppercase px-3 py-1 border-slate-100 text-slate-500 bg-slate-50/50">
                                    {application.status}
                                </Badge>
                            </div>

                            <div className="pl-6 border-l-2 border-indigo-100/40 space-y-10 py-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between group">
                                            <p className="text-[10px] font-bold uppercase text-slate-300 tracking-widest leading-none">Offered Salary</p>
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                className="h-6 px-2 text-[8px] font-bold text-slate-400 hover:text-indigo-600 transition-colors"
                                                onClick={() => {
                                                    setOfferedSalary(String(application.offered_salary || ''));
                                                    setShowOfferModal(true);
                                                }}
                                            >
                                                Modify
                                            </Button>
                                        </div>
                                        <p className="text-3xl font-black text-slate-700">₦{application.offered_salary?.toLocaleString()}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-bold uppercase text-slate-300 tracking-widest leading-none">Service Fee</p>
                                        <p className="text-3xl font-black text-slate-700">₦{application.commission_amount?.toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className={cn("h-1.5 w-1.5 rounded-full", application.accepted_at ? "bg-emerald-400" : "bg-slate-200")} />
                                    <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                                        {application.accepted_at ? 'Signed & Finalized' : 'Waiting for candidate signature'}
                                    </span>
                                </div>
                            </div>
                        </section>
                    </>
                )}
            </main>

            {/* Modals & Dialogs */}
            <InterviewModal 
                open={showInterviewModal} 
                onOpenChange={setShowInterviewModal}
                interviewData={interviewData}
                setInterviewData={setInterviewData}
                submitInterview={submitInterview}
                isUpdating={isUpdating}
            />

            <OfferModal 
                open={showOfferModal} 
                onOpenChange={setShowOfferModal}
                candidateName={application.applicant?.name || ""}
                offeredSalary={offeredSalary}
                setOfferedSalary={setOfferedSalary}
                notes={notes}
                setNotes={setNotes}
                onSubmit={() => {
                    handleStatusUpdate('offered', notes, { offered_salary: offeredSalary });
                    setShowOfferModal(false);
                }}
                isUpdating={isUpdating}
                status={application.status}
            />

            <InterviewFeedbackModal
                open={showFeedbackModal}
                onOpenChange={setShowFeedbackModal}
                interview={application.interview}
                onSuccess={(updatedInterview: any) => {
                    setApplication({
                        ...application,
                        interview: updatedInterview,
                    });
                }}
            />

            <CandidateProfileDialog
                open={profileDialogOpen}
                onOpenChange={setProfileDialogOpen}
                candidateId={application.applicant_id}
                jobId={application.job_id}
                candidateName={application.applicant?.name || ""}
            />
        </div>
    );
};

/* Sub-components for clean render */
const InterviewModal = ({ open, onOpenChange, interviewData, setInterviewData, submitInterview, isUpdating }: any) => (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Schedule Interview</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
                <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Select Mode</Label>
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { id: 'video', label: 'Video', icon: Video },
                            { id: 'phone', label: 'Phone', icon: Phone },
                            { id: 'in-person', label: 'In-Person', icon: MapPin },
                        ].map((mode) => (
                            <button
                                key={mode.id}
                                onClick={() => setInterviewData({ ...interviewData, type: mode.id as any })}
                                className={cn(
                                    "flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all gap-1.5",
                                    interviewData.type === mode.id 
                                        ? "border-primary bg-primary/5 text-primary" 
                                        : "border-muted/20 hover:border-muted/40 text-muted-foreground"
                                )}
                            >
                                <mode.icon size={18} />
                                <span className="text-[10px] font-bold uppercase">{mode.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-3">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Date</Label>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                            {[
                                { label: 'Today', date: startOfToday() },
                                { label: 'Tmrw', date: addDays(startOfToday(), 1) },
                                { label: 'Next Mon', date: nextMonday(startOfToday()) },
                            ].map((d) => (
                                <button
                                    key={d.label}
                                    onClick={() => setInterviewData({ ...interviewData, date: format(d.date, 'yyyy-MM-dd') })}
                                    className={cn(
                                        "px-2 py-0.5 rounded-md text-[9px] font-bold uppercase border transition-all",
                                        interviewData.date === format(d.date, 'yyyy-MM-dd')
                                            ? "bg-primary/20 border-primary/40 text-primary"
                                            : "bg-muted/30 border-muted/20 hover:border-muted/40 text-muted-foreground"
                                    )}
                                >
                                    {d.label}
                                </button>
                            ))}
                        </div>
                        <DatePicker
                            date={interviewData.date}
                            setDate={(date: string) => setInterviewData({ ...interviewData, date })}
                            minDate={new Date()}
                        />
                    </div>
                    <div className="space-y-3">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Time</Label>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                            {['09:00', '11:00', '14:00'].map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setInterviewData({ ...interviewData, time: t })}
                                    className={cn(
                                        "px-2 py-0.5 rounded-md text-[9px] font-bold uppercase border transition-all",
                                        interviewData.time === t
                                            ? "bg-primary/20 border-primary/40 text-primary"
                                            : "bg-muted/30 border-muted/20 hover:border-muted/40 text-muted-foreground"
                                    )}
                                >
                                    {format(parseISO(`2000-01-01T${t}`), 'h a')}
                                </button>
                            ))}
                        </div>
                        <Input
                            type="time"
                            value={interviewData.time}
                            onChange={(e) => setInterviewData({ ...interviewData, time: e.target.value })}
                            className="bg-muted/10 border-border/50 h-10"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        {interviewData.type === 'video' ? 'Meeting Link' : interviewData.type === 'phone' ? 'Phone Number / Tool' : 'Office Address'}
                    </Label>
                    <Input
                        placeholder={interviewData.type === 'video' ? "Zoom, Google Meet, etc." : "Enter details..."}
                        value={interviewData.type === 'video' ? (interviewData.meeting_link || interviewData.location) : interviewData.location}
                        onChange={(e) => {
                            if (interviewData.type === 'video') {
                                setInterviewData({ ...interviewData, meeting_link: e.target.value, location: e.target.value });
                            } else {
                                setInterviewData({ ...interviewData, location: e.target.value });
                            }
                        }}
                    />
                </div>

                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Notes for Candidate</Label>
                    <Textarea 
                        placeholder="Any instructions..." 
                        value={interviewData.notes} 
                        onChange={(e) => setInterviewData({...interviewData, notes: e.target.value})}
                        className="rounded-xl"
                    />
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button onClick={submitInterview} disabled={isUpdating} className="bg-primary font-bold">
                    {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Confirm Schedule
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);

const OfferModal = ({ open, onOpenChange, candidateName, offeredSalary, setOfferedSalary, notes, setNotes, onSubmit, isUpdating, status }: any) => (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-primary" />
                    {status === 'offered' || status === 'hired' ? 'Update Offer Terms' : 'Make Job Offer'}
                </DialogTitle>
                <DialogDescription> Formalize your interest in {candidateName} </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
                <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 p-4 rounded-xl flex gap-3">
                    <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-800 dark:text-blue-300">Platform Policy</h4>
                        <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed"> Recruitment commission (50%) is calculated based on this monthly salary. </p>
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Agreed Monthly Salary (₦)</Label>
                        <Input 
                            type="number" 
                            value={offeredSalary} 
                            onChange={(e) => setOfferedSalary(e.target.value)}
                            className="text-lg font-black"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Additional Notes</Label>
                        <Textarea 
                            placeholder="Benefits, start dates..." 
                            value={notes} 
                            onChange={(e) => setNotes(e.target.value)}
                            className="rounded-xl"
                        />
                    </div>
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button onClick={onSubmit} disabled={isUpdating} className="bg-primary font-bold">
                    {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {status === 'offered' || status === 'hired' ? 'Save Changes' : 'Send Formal Offer'}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);

export default EmployerApplicationDetails;
