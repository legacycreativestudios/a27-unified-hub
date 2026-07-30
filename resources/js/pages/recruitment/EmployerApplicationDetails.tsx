import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import axios from "axios";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Loader2, ArrowLeft, Mail, Calendar, Briefcase, CheckCircle, XCircle, MapPin, Phone, Eye, ShieldCheck, Coins, Info, Video, Download } from "lucide-react";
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
import { MatchIntelligence } from "@/components/recruitment/MatchIntelligence";
import { cn } from "@/lib/utils";

const EmployerApplicationDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user: currentUser } = useAuth();
    const { getApplication, updateApplicationStatus, isLoading } = useJobs();
    const [application, setApplication] = useState<JobApplication | null>(null);
    const [matchBreakdown, setMatchBreakdown] = useState<any>(null);

    const [isUpdating, setIsUpdating] = useState(false);
    const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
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

    const handleDownloadReport = async () => {
        if (!application) return;
        setDownloadProgress(0);
        try {
            const response = await axios.get(`/recruitment/pdf/applications/${application.id}/export`, {
                responseType: 'blob',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                },
                onDownloadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setDownloadProgress(percentCompleted);
                    } else {
                        setDownloadProgress(0);
                    }
                }
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            const safeName = application.applicant?.name ? application.applicant.name.replace(/[^a-zA-Z0-9]/g, '_') : application.id;
            link.setAttribute('download', `${safeName}_Application_Report.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Failed to download report PDF:', err);
            toast.error("Failed to download PDF report");
        } finally {
            setDownloadProgress(null);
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
            case 'hired': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/50';
            case 'offered': return 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200/50';
            case 'shortlisted': return 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border border-sky-200/50';
            case 'rejected': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200/50';
            case 'interviewed': return 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200/50';
            default: return 'bg-slate-50 text-slate-700 dark:bg-slate-800/40 dark:text-slate-300 border border-slate-200/50';
        }
    };

    const isRedacted = ['pending', 'reviewed'].includes(application.status);

    return (
        <div className="min-h-screen bg-background">
            {/* Header Section */}
            <div className="border-b border-border/60 bg-card">
                <div className="max-w-4xl mx-auto px-6 py-5 space-y-4">
                    {/* Navigation Row */}
                    <div className="flex items-center">
                        <button 
                            onClick={() => navigate(-1)} 
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-all group"
                        >
                            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                            <span>Back to Applications</span>
                        </button>
                    </div>

                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                        <div className="flex items-center gap-4 min-w-0">
                            <Avatar className="h-12 w-12 border border-border shadow-sm shrink-0">
                                <AvatarImage src={application.applicant?.avatar} />
                                <AvatarFallback className="text-base bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold">
                                    {application.applicant?.name.substring(0, 2).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <button
                                        onClick={() => setProfileDialogOpen(true)}
                                        className="text-2xl font-semibold tracking-tight hover:text-blue-600 transition-all text-left text-foreground truncate"
                                    >
                                        {application.applicant?.name}
                                    </button>
                                    <Badge className={cn("text-xs font-medium px-2.5 py-0.5 rounded-full capitalize shadow-none border shrink-0", getStatusColor(application.status))}>
                                        {application.status}
                                    </Badge>
                                </div>
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1.5 text-xs text-muted-foreground">
                                    <span className="shrink-0">Applied {format(new Date(application.created_at), 'MMM d, yyyy')}</span>
                                    <span className="text-muted-foreground/40">•</span>
                                    <span className="text-foreground/85 font-medium truncate">{application.job?.title}</span>
                                </div>
                            </div>
                        </div>

                        {/* Google-style Pill Buttons for Action Bar */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 shrink-0">
                            <Button
                                variant="outline"
                                size="sm"
                                className="font-medium rounded-full h-9 hover:bg-accent border-border/80 px-4 shrink-0"
                                onClick={handleDownloadReport}
                                disabled={isUpdating || downloadProgress !== null}
                            >
                                {downloadProgress !== null ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin text-primary" />
                                        {downloadProgress > 0 ? `Downloading ${downloadProgress}%` : 'Generating PDF...'}
                                    </>
                                ) : (
                                    <>
                                        <Download className="mr-2 h-4 w-4 text-muted-foreground" /> Download Report
                                    </>
                                )}
                            </Button>

                            {(!application?.job || application.job.employer?.id === currentUser?.id || currentUser?.role === 'admin' || currentUser?.role === 'staff') ? (
                                <>
                                    {(application.status === 'pending' || application.status === 'reviewed') && (
                                        <>
                                            <Button
                                                size="sm"
                                                className="bg-[#1a73e8] hover:bg-[#1557b0] text-white font-medium rounded-full px-5 h-9 shadow-none border-0 shrink-0"
                                                onClick={() => handleStatusUpdate('shortlisted')}
                                                disabled={isUpdating}
                                            >
                                                <CheckCircle className="mr-2 h-4 w-4" /> Shortlist
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-950/20 font-medium rounded-full h-9 px-4 shrink-0"
                                                onClick={() => handleStatusUpdate('rejected')}
                                                disabled={isUpdating}
                                            >
                                                <XCircle className="mr-2 h-4 w-4" /> Reject
                                            </Button>
                                        </>
                                    )}

                                    {application.status === 'shortlisted' && (
                                        <>
                                            <Button
                                                size="sm"
                                                className="bg-[#1a73e8] hover:bg-[#1557b0] text-white font-medium rounded-full px-5 h-9 shadow-none border-0 shrink-0"
                                                onClick={() => handleStatusUpdate('interviewed')}
                                                disabled={isUpdating}
                                            >
                                                <Calendar className="mr-2 h-4 w-4" /> Schedule Interview
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="font-medium rounded-full h-9 px-4 shrink-0"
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
                                                className="bg-[#1a73e8] hover:bg-[#1557b0] text-white font-medium rounded-full px-5 h-9 shadow-none border-0 shrink-0"
                                                onClick={() => setShowOfferModal(true)}
                                                disabled={isUpdating}
                                            >
                                                <Briefcase className="mr-2 h-4 w-4" /> Make Offer
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-amber-700 border-amber-200 hover:bg-amber-50 dark:text-amber-400 dark:border-amber-900/50 dark:hover:bg-amber-950/20 font-medium rounded-full h-9 px-4 shrink-0"
                                                onClick={() => setShowInterviewModal(true)}
                                                disabled={isUpdating}
                                            >
                                                <Calendar className="mr-2 h-4 w-4" /> Reschedule
                                            </Button>
                                        </>
                                    )}

                                    {application.status === 'offered' && (
                                        <div className="flex items-center gap-2">
                                            <div className="px-3.5 py-1.5 bg-blue-50 dark:bg-blue-950/20 rounded-full text-xs font-medium text-blue-700 dark:text-blue-400 border border-blue-200/50 flex items-center gap-2 shrink-0">
                                                <Loader2 className="h-3 w-3 animate-spin" /> Awaiting Decision
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-950/20 font-medium rounded-full h-9 px-4 shrink-0"
                                                onClick={() => handleStatusUpdate('rejected')}
                                                disabled={isUpdating}
                                            >
                                                Withdraw Offer
                                            </Button>
                                        </div>
                                    )}

                                    {application.status === 'rejected' && (
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline" className="text-rose-600 border-rose-200/80 rounded-full font-medium px-2.5 py-0.5 shrink-0">Rejected</Badge>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="font-medium rounded-full h-9 px-4 shrink-0"
                                                onClick={() => handleStatusUpdate('pending')}
                                                disabled={isUpdating}
                                            >
                                                <ArrowLeft className="mr-2 h-4 w-4" /> Reconsider
                                            </Button>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="px-3.5 py-1.5 bg-muted rounded-full text-xs font-medium text-muted-foreground flex items-center gap-2 border border-border shrink-0">
                                    <ShieldCheck size={14} /> Read-Only Mode
                                </div>
                            )}

                            <Separator orientation="vertical" className="h-5 mx-1 hidden sm:block shrink-0" />

                            {!isRedacted && (
                                <Button asChild variant="outline" size="sm" className="font-medium rounded-full h-9 px-4 shrink-0">
                                    <a
                                        href={application.cv_file
                                            ? `/api/applications/${application.id}/cv?preview=true`
                                            : `/dashboard/recruitment/employer/applications/${application.id}/cv`
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Eye className="mr-2 h-4 w-4 text-muted-foreground" /> View CV
                                    </a>
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
                {/* 1. Recruitment Intelligence Audit (Priority #1) */}
                <MatchIntelligence 
                    data={{
                        score: application.match_score || 0,
                        reasoning: matchBreakdown?.reasoning,
                        confidence: application.confidence || 0,
                        match_breakdown: matchBreakdown
                    }}
                />

                {isRedacted ? (
                    <div className="flex gap-4 items-start p-4 bg-primary/5 rounded-xl border border-primary/10">
                        <ShieldCheck className="h-6 w-6 text-primary shrink-0" />
                        <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary">Pre-Vetting Mode</p>
                            <p className="text-[11px] text-muted-foreground leading-tight">Contact information is unlocked once application is moved to <strong>Shortlist</strong>.</p>
                        </div>
                    </div>
                ) : (
                    <div className="pt-6 border-t border-border/60 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        <div className="space-y-1">
                            <p className="text-[11px] font-medium uppercase text-muted-foreground tracking-wider">Primary Email</p>
                            <p className="text-sm font-semibold text-foreground truncate">{application.applicant?.email}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[11px] font-medium uppercase text-muted-foreground tracking-wider">Phone</p>
                            <p className="text-sm font-semibold text-foreground">{application.applicant?.profile?.phone || 'Not provided'}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[11px] font-medium uppercase text-muted-foreground tracking-wider">Home Location</p>
                            <p className="text-sm font-semibold text-foreground truncate">{[application.applicant?.profile?.city, application.applicant?.profile?.state].filter(Boolean).join(', ') || 'Global'}</p>
                        </div>
                    </div>
                )}

                <Separator className="opacity-40" />

                {/* 2. Professional Narrative */}
                <section className="space-y-4">
                    <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Mail size={16} className="text-muted-foreground" /> Cover Letter / Note
                    </h3>
                    <div className="text-sm leading-relaxed text-foreground/80 whitespace-pre-wrap pl-4 border-l-2 border-border/60">
                        {application.cover_letter || "No cover letter provided."}
                    </div>
                </section>

                <Separator className="opacity-40" />

                {/* 3. Work History */}
                <section className="space-y-6">
                    <h3 className="text-base font-medium text-foreground flex items-center gap-2">
                        <Briefcase size={16} className="text-muted-foreground" /> Professional Experience
                    </h3>

                    <div className="space-y-8">
                        {(application as any).resume_snapshot?.experience?.map((exp: any, i: number) => (
                            <div key={i} className="group relative pl-6 border-l border-border/60 transition-all hover:border-blue-300">
                                <div className="absolute -left-[4px] top-1.5 h-2 w-2 rounded-full bg-background border border-muted-foreground/40 group-hover:border-blue-500 transition-all" />
                                <div className="space-y-1">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                        <h4 className="text-base font-semibold text-foreground tracking-tight">{exp.title}</h4>
                                        <span className="text-xs font-medium text-muted-foreground sm:bg-muted/40 sm:px-2.5 sm:py-0.5 rounded-full">
                                            {exp.start_date} — {exp.current ? 'Present' : exp.end_date}
                                        </span>
                                    </div>
                                    <p className="text-sm font-medium text-[#1a73e8] dark:text-blue-400">{exp.company}</p>
                                    {exp.description && (
                                        <p className="text-sm mt-2 text-muted-foreground leading-relaxed max-w-3xl font-normal">
                                            {exp.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )) || <p className="text-sm text-muted-foreground italic">No experience listed.</p>}
                    </div>
                </section>

                <Separator className="opacity-40" />

                {/* 4. Education */}
                <section className="space-y-6">
                    <h3 className="text-base font-medium text-foreground flex items-center gap-2">
                        <ShieldCheck size={16} className="text-muted-foreground" /> Education & Qualifications
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-4">
                        {(application as any).resume_snapshot?.education?.map((edu: any, i: number) => (
                            <div key={i} className="space-y-1">
                                <h5 className="text-base font-semibold leading-tight text-foreground">{edu.degree}</h5>
                                <p className="text-sm font-medium text-[#1a73e8] dark:text-blue-400">{edu.institution}</p>
                                <div className="text-xs text-muted-foreground">
                                    {edu.field_of_study} • {edu.start_date} - {edu.end_date}
                                </div>
                            </div>
                        )) || <p className="text-sm text-muted-foreground italic">No education listed.</p>}
                    </div>
                </section>

                <Separator className="opacity-40" />

                {/* 5. Screening Logistics */}
                <section className="space-y-6">
                    <h3 className="text-base font-medium text-foreground flex items-center gap-2">
                        <CheckCircle size={16} className="text-muted-foreground" /> Vetting Questions
                    </h3>
                    <div className="grid gap-4 pl-4 border-l-2 border-border/40">
                        {(application as any).screening_answers?.map((ans: any, index: number) => (
                            <div key={index} className="space-y-1.5">
                                <p className="text-sm font-medium text-foreground">
                                    {ans.question}
                                </p>
                                <p className="text-sm text-muted-foreground leading-relaxed bg-accent/30 dark:bg-slate-900/40 p-3 rounded-xl border border-border/40">
                                    &ldquo;{ans.answer}&rdquo;
                                </p>
                            </div>
                        )) || <p className="text-sm text-muted-foreground italic font-medium">No vetting answers provided.</p>}
                    </div>
                </section>

                {/* Interview Session (If exists) */}
                {application.interview && (
                    <>
                        <Separator className="opacity-40" />
                        <section className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-base font-medium text-foreground flex items-center gap-2">
                                    <Video size={16} className="text-muted-foreground" /> Interview Details
                                </h3>
                                {application.interview.status === 'scheduled' && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowFeedbackModal(true)}
                                        className="text-[10px] font-medium uppercase tracking-wider h-7 rounded-full border-border/80"
                                    >
                                        Finish Scorecard
                                    </Button>
                                )}
                            </div>

                            <div className="pl-4 border-l-2 border-border/60 flex flex-col md:flex-row gap-8 relative">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50 flex flex-col items-center justify-center text-blue-600 dark:text-blue-400">
                                        <span className="text-[9px] font-bold uppercase leading-none">{format(new Date(application.interview.scheduled_at), 'MMM')}</span>
                                        <span className="text-lg font-semibold leading-none mt-0.5">{format(new Date(application.interview.scheduled_at), 'd')}</span>
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-foreground">{format(new Date(application.interview.scheduled_at), 'p')}</p>
                                        <Badge variant="outline" className="text-[10px] font-medium rounded-full bg-accent/40 border-border/60 text-muted-foreground capitalize mt-0.5 shadow-none">
                                            {application.interview.type}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">How to join</p>
                                    <div className="text-sm font-medium text-foreground">
                                        {application.interview.type === 'video' ? (
                                            <a href={application.interview.meeting_link} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1.5">
                                                Enter Virtual Room <Eye size={14} className="text-muted-foreground" />
                                            </a>
                                        ) : (
                                            <span className="flex items-center gap-2 text-foreground"> {application.interview.location}</span>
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
                        <Separator className="opacity-40" />
                        <section className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-base font-medium text-foreground flex items-center gap-2">
                                    <Coins size={16} className="text-muted-foreground" /> Final Offer Details
                                </h3>
                                <Badge variant="outline" className="text-xs font-medium rounded-full px-3 py-1 capitalize border-border bg-card">
                                    {application.status}
                                </Badge>
                            </div>

                            <div className="pl-4 border-l-2 border-blue-200 dark:border-blue-900/50 space-y-6 py-1">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between group">
                                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Offered Salary</p>
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                className="h-6 px-2.5 text-xs font-medium rounded-full text-blue-600 hover:text-blue-700 dark:text-blue-400"
                                                onClick={() => {
                                                    setOfferedSalary(String(application.offered_salary || ''));
                                                    setShowOfferModal(true);
                                                }}
                                            >
                                                Modify Terms
                                            </Button>
                                        </div>
                                        <p className="text-2xl font-bold text-foreground">₦{application.offered_salary?.toLocaleString()}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Service Fee</p>
                                        <p className="text-2xl font-bold text-foreground">₦{application.commission_amount?.toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                    <div className={cn("h-2 w-2 rounded-full", application.accepted_at ? "bg-emerald-500" : "bg-amber-500")} />
                                    <span>
                                        {application.accepted_at ? 'Signed & Finalized' : 'Awaiting candidate signature'}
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
