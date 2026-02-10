import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Loader2, ArrowLeft, Mail, Calendar, Briefcase, CheckCircle, XCircle, MapPin, Phone, Eye, AlertCircle, ShieldCheck, Coins, Sparkles, TrendingUp, Info, Video, Clock, Star } from "lucide-react";
import { useJobs, JobApplication } from "@/hooks/useJobs";
import { format } from "date-fns";
import { useConfirm } from "@/hooks/useConfirm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import { TimePicker } from "@/components/ui/time-picker";
import { CandidateProfileDialog } from "@/components/recruitment/CandidateProfileDialog";
import InterviewFeedbackModal from "@/components/recruitment/InterviewFeedbackModal";
import { cn } from "@/lib/utils";
import axios from "axios";

const EmployerApplicationDetails = () => {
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
        type: 'video',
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

    const handleStatusUpdate = async (newStatus: string, extraData?: any) => {
        if (!application) return;

        let notesToSubmit = "";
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
            // Already confirmed via the Offer Modal
            confirmed = true;
            notesToSubmit = notes; // Use the notes from the modal state
        } else if (newStatus === 'hired') {
            confirmed = await confirm({
                title: "Hire Candidate",
                description: "This will mark the candidate as hired. This action cannot be easily undone.",
                confirmText: "Confirm Hire",
            });
        } else if (newStatus === 'interviewed') {
            // Open custom modal instead of generic prompt
            if (application.interview) {
                try {
                    const dateObj = new Date(application.interview.scheduled_at);
                    setInterviewData({
                        date: format(dateObj, 'yyyy-MM-dd'),
                        time: format(dateObj, 'HH:mm'),
                        type: application.interview.type || 'video',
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
            // Shortlist or others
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
        // Combine date and time
        const scheduledAt = `${interviewData.date}T${interviewData.time}`;

        try {
            const result = await updateApplicationStatus(
                application.id,
                'interviewed',
                interviewData.notes,
                {
                    scheduled_at: scheduledAt,
                    type: interviewData.type,
                    location: interviewData.type === 'in-person' ? interviewData.location : undefined,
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
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </DashboardLayout>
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

    return (
        <DashboardLayout>
            <div className="space-y-6 max-w-5xl mx-auto p-6">
                <Button variant="ghost" asChild className="mb-4">
                    <Link to={`/dashboard/recruitment/employer/applications?job=${application.job_id}`}>
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Applications
                    </Link>
                </Button>

                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-14 w-14 md:h-16 md:w-16 border-2 border-background shadow-sm">
                            <AvatarImage src={application.applicant?.avatar} />
                            <AvatarFallback className="text-lg">{application.applicant?.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                            <button
                                onClick={() => setProfileDialogOpen(true)}
                                className="hover:text-primary transition-colors text-left group"
                            >
                                <h1 className="text-xl md:text-2xl font-bold group-hover:text-primary transition-colors">{application.applicant?.name}</h1>
                            </button>
                            <p className="text-muted-foreground text-sm flex items-center gap-2">
                                Applied for <span className="font-semibold text-foreground">{application.job?.title}</span>
                            </p>

                            {/* Contact Info - Hidden until Shortlist */}
                            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs md:text-sm text-muted-foreground">
                                {(application.status === 'pending' || application.status === 'reviewed') ? (
                                    <span className="flex items-center gap-1.5 bg-muted/50 px-2 py-0.5 rounded text-muted-foreground/70 italic text-xs">
                                        <ShieldCheck className="h-3 w-3" /> [Hidden until Shortlist]
                                    </span>
                                ) : (
                                    <>
                                        <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {application.applicant?.email}</span>
                                        {application.applicant?.profile?.phone && (
                                            <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {application.applicant.profile.phone}</span>
                                        )}
                                    </>
                                )}

                                {(application.applicant?.profile?.city || application.applicant?.profile?.state) && (
                                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {[application.applicant.profile.city, application.applicant.profile.state].filter(Boolean).join(', ')}</span>
                                )}
                                <span className="hidden md:inline text-border">|</span>
                                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Applied {format(new Date(application.created_at), 'MMM d, yyyy')}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-row md:flex-col items-center md:items-end gap-2 w-full md:w-auto justify-between md:justify-start">
                        <Badge className={`px-3 py-1 capitalize text-xs md:text-sm ${getStatusColor(application.status)}`}>
                            {application.status}
                        </Badge>
                        <div className="flex items-center gap-2">
                            {(application.match_score || application.screening_score) && (
                                <Badge variant="outline" className="border-primary text-primary text-xs">
                                    {Math.round(application.match_score || application.screening_score || 0)}% Match
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>

            </div>

            <div className="space-y-10 max-w-4xl mx-auto">
                {/* Actions Section - Only if Owner */}
                {(!application?.job || application.job.employer?.id === currentUser?.id || currentUser?.role === 'admin' || currentUser?.role === 'staff') ? (
                    <section className="bg-primary/5 p-6 rounded-2xl border border-primary/10">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="space-y-1">
                                <h3 className="text-lg font-bold">Manage Application</h3>
                                <p className="text-sm text-muted-foreground">Move this candidate through your recruitment stages</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                {/* Decision Stage: Pending / Reviewed */}
                                {(application.status === 'pending' || application.status === 'reviewed') && (
                                    <>
                                        <Button
                                            className="bg-primary text-primary-foreground font-bold"
                                            onClick={() => handleStatusUpdate('shortlisted')}
                                            disabled={isUpdating}
                                        >
                                            <CheckCircle className="mr-2 h-4 w-4" /> Move to Shortlist
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                            onClick={() => handleStatusUpdate('rejected')}
                                            disabled={isUpdating}
                                        >
                                            <XCircle className="mr-2 h-4 w-4" /> Reject
                                        </Button>
                                    </>
                                )}

                                {/* Screening Stage: Shortlisted */}
                                {application.status === 'shortlisted' && (
                                    <>
                                        <Button
                                            className="bg-purple-600 hover:bg-purple-700 text-white font-bold"
                                            onClick={() => handleStatusUpdate('interviewed')}
                                            disabled={isUpdating}
                                        >
                                            <Calendar className="mr-2 h-4 w-4" /> Schedule Interview
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => handleStatusUpdate('pending')}
                                            disabled={isUpdating}
                                        >
                                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Pending
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            className="text-red-600 hover:bg-red-50"
                                            onClick={() => handleStatusUpdate('rejected')}
                                            disabled={isUpdating}
                                        >
                                            <XCircle className="mr-2 h-4 w-4" /> Reject
                                        </Button>
                                    </>
                                )}

                                {/* Offer Stage: Interviewed */}
                                {application.status === 'interviewed' && (
                                    <>
                                        <Button
                                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold"
                                            onClick={() => setShowOfferModal(true)}
                                            disabled={isUpdating}
                                        >
                                            <Briefcase className="mr-2 h-4 w-4" /> Make Job Offer
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => handleStatusUpdate('interviewed')}
                                            disabled={isUpdating}
                                        >
                                            <Calendar className="mr-2 h-4 w-4" /> Reschedule
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            className="text-red-600 hover:bg-red-50"
                                            onClick={() => handleStatusUpdate('rejected')}
                                            disabled={isUpdating}
                                        >
                                            <XCircle className="mr-2 h-4 w-4" /> Reject
                                        </Button>
                                    </>
                                )}

                                {/* Final Stages: Offered / Hired */}
                                {(application.status === 'offered' || application.status === 'hired') && (
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2 text-sm font-medium px-4 py-2 bg-secondary/30 rounded-lg">
                                            {application.status === 'offered' && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                                            {application.status === 'offered' ? "Awaiting Decision" : "Process Complete"}
                                        </div>
                                        {application.status === 'offered' && (
                                            <Button
                                                variant="outline"
                                                className="text-red-600 border-red-200"
                                                onClick={() => handleStatusUpdate('rejected')}
                                                disabled={isUpdating}
                                            >
                                                Withdraw Offer
                                            </Button>
                                        )}
                                    </div>
                                )}

                                {/* Reconsider Stage: Rejected */}
                                {application.status === 'rejected' && (
                                    <Button
                                        variant="outline"
                                        onClick={() => handleStatusUpdate('pending')}
                                        disabled={isUpdating}
                                    >
                                        <ArrowLeft className="mr-2 h-4 w-4" /> Reconsider Application
                                    </Button>
                                )}

                                <Button asChild variant="secondary">
                                    <a
                                        href={application.cv_file
                                            ? `/api/applications/${application.id}/cv?preview=true`
                                            : `/dashboard/recruitment/employer/applications/${application.id}/cv`
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Eye className="mr-2 h-4 w-4" /> Full CV
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </section>
                ) : (
                    <section className="bg-muted/30 p-6 rounded-2xl border border-dashed flex items-center justify-between">
                        <div className="flex items-center gap-3 text-muted-foreground">
                            <ShieldCheck className="h-5 w-5" />
                            <div className="space-y-0.5">
                                <p className="text-sm font-bold">Moderation Mode (Read-Only)</p>
                                <p className="text-xs">Only the personal job owner can manage this hiring pipeline.</p>
                            </div>
                        </div>
                        <Button asChild variant="secondary" size="sm" className="rounded-full px-6 font-bold text-[10px] uppercase tracking-widest">
                            <a
                                href={application.cv_file
                                    ? `/api/applications/${application.id}/cv?preview=true`
                                    : `/dashboard/recruitment/employer/applications/${application.id}/cv`
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Eye className="mr-2 h-4 w-4" /> View Full CV
                            </a>
                        </Button>
                    </section>
                )}

                {/* Interview Session (New Section) */}
                {application.interview && (
                    <section className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-black flex items-center gap-3 tracking-tight">
                                <div className="bg-purple-500/10 p-2.5 rounded-2xl text-purple-600">
                                    <Calendar size={24} />
                                </div>
                                Interview Session
                            </h3>
                            <div className="flex items-center gap-2">
                                <Badge variant="outline" className={cn(
                                    "px-3 py-1 font-bold rounded-full text-[10px] uppercase tracking-widest border-purple-200",
                                    application.interview.status === 'completed' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-purple-50 text-purple-600"
                                )}>
                                    {application.interview.status}
                                </Badge>
                                {application.interview.status === 'scheduled' && (
                                    <Button
                                        size="sm"
                                        onClick={() => setShowFeedbackModal(true)}
                                        className="rounded-full px-5 h-9 font-bold text-[10px] uppercase tracking-widest bg-purple-600 hover:bg-purple-700"
                                    >
                                        Assessment Feedback
                                    </Button>
                                )}
                            </div>
                        </div>

                        <Card className="border-purple-100 overflow-hidden">
                            <CardContent className="p-0">
                                <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x border-b border-purple-100/50">
                                    <div className="p-5 space-y-1">
                                        <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Schedule</p>
                                        <p className="text-sm font-bold flex items-center gap-2">
                                            <Calendar className="h-3.5 w-3.5 text-purple-500" />
                                            {format(new Date(application.interview.scheduled_at), 'PPP')}
                                        </p>
                                        <p className="text-xs text-muted-foreground flex items-center gap-2">
                                            <Clock className="h-3.5 w-3.5" />
                                            {format(new Date(application.interview.scheduled_at), 'p')}
                                        </p>
                                    </div>

                                    <div className="p-5 space-y-1">
                                        <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">
                                            {application.interview.type === 'in-person' ? 'Location' : 'Meeting Link'}
                                        </p>
                                        <div className="text-sm font-bold truncate flex items-center gap-2">
                                            {application.interview.type === 'in-person' ? (
                                                <>
                                                    <MapPin className="h-3.5 w-3.5 text-purple-500" />
                                                    <span>{application.interview.location}</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Video className="h-3.5 w-3.5 text-purple-500" />
                                                    {application.interview.meeting_link ? (
                                                        <a href={application.interview.meeting_link} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                                                            Join Video Call
                                                        </a>
                                                    ) : (
                                                        <span className="text-muted-foreground italic">Link pending...</span>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    <div className="p-5 space-y-1">
                                        <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Feedback / Score</p>
                                        {application.interview.feedback ? (
                                            <div className="flex items-center gap-3">
                                                <div className="flex gap-0.5">
                                                    {[1, 2, 3, 4, 5].map((s) => (
                                                        <Star key={s} size={14} className={cn(s <= (application.interview?.feedback?.rating || 0) ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground/20")} />
                                                    ))}
                                                </div>
                                                <Badge className="bg-emerald-50 text-emerald-600 border-none font-bold">
                                                    {application.interview?.feedback?.decision?.replace('_', ' ')}
                                                </Badge>
                                            </div>
                                        ) : (
                                            <p className="text-xs text-muted-foreground italic">No assessment submitted yet.</p>
                                        )}
                                    </div>
                                </div>

                                {application.interview.notes && (
                                    <div className="p-5 bg-purple-500/[0.02]">
                                        <p className="text-[10px] font-bold uppercase text-purple-700 tracking-widest mb-2">Instructions / Notes</p>
                                        <p className="text-xs text-muted-foreground leading-relaxed italic border-l-2 border-purple-200 pl-4">
                                            &ldquo;{application.interview.notes}&rdquo;
                                        </p>
                                    </div>
                                )}

                                {application.interview.feedback?.feedback && (
                                    <div className="p-5 border-t border-purple-100/50 bg-emerald-50/10">
                                        <p className="text-[10px] font-bold uppercase text-emerald-700 tracking-widest mb-2 flex items-center gap-2">
                                            <ShieldCheck size={12} /> Interviewer Evaluation
                                        </p>
                                        <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                                            {application.interview.feedback.feedback}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </section>
                )}

                {/* Match Intelligence (New) */}
                {matchBreakdown && (
                    <section className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <h3 className="text-xl font-black flex items-center gap-3 tracking-tight">
                            <div className="bg-amber-500/10 p-2.5 rounded-2xl text-amber-600">
                                <Sparkles size={24} className="animate-pulse" />
                            </div>
                            Match Intelligence
                        </h3>
                        <Card className="border-amber-100 bg-amber-50/10 overflow-hidden">
                            <CardContent className="p-0">
                                {matchBreakdown.reasoning && (
                                    <div className="p-6 bg-amber-50 border-b border-amber-100/50">
                                        <p className="text-sm font-medium text-amber-900 leading-relaxed italic">
                                            &ldquo;{matchBreakdown.reasoning}&rdquo;
                                        </p>
                                    </div>
                                )}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x border-b border-amber-100/50">
                                    <div className="p-6 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <p className="text-[10px] font-bold uppercase text-amber-600/70 tracking-widest">Skill Velocity</p>
                                            <TrendingUp size={14} className="text-amber-500" />
                                        </div>
                                        <div className="flex items-baseline gap-1">
                                            <h4 className="text-2xl font-black text-amber-600">{matchBreakdown.skills?.percent || 0}%</h4>
                                        </div>
                                        <div className="h-1.5 w-full bg-amber-200/30 rounded-full overflow-hidden">
                                            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${matchBreakdown.skills?.percent || 0}%` }} />
                                        </div>
                                    </div>

                                    <div className="p-6 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <p className="text-[10px] font-bold uppercase text-amber-600/70 tracking-widest">Experience Fit</p>
                                            <Briefcase size={14} className="text-amber-500" />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {matchBreakdown.experience?.passed ? (
                                                <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/20 px-2 rounded-lg font-bold">MATCHED</Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-amber-600 border-amber-500/30">GAP DETECTED</Badge>
                                            )}
                                        </div>
                                        <p className="text-[10px] text-amber-800/60 font-medium leading-tight">
                                            {matchBreakdown.experience?.message || "Experience matches role requirements."}
                                        </p>
                                    </div>

                                    <div className="p-6 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <p className="text-[10px] font-bold uppercase text-amber-600/70 tracking-widest">Logistics Alignment</p>
                                            <MapPin size={14} className="text-amber-500" />
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            {matchBreakdown.location?.passed ? (
                                                <CheckCircle size={14} className="text-emerald-500" />
                                            ) : (
                                                <AlertCircle size={14} className="text-amber-500" />
                                            )}
                                            <span className="text-xs font-bold text-amber-900/80">
                                                {matchBreakdown.job_type?.passed && matchBreakdown.location?.passed ? "ALIGNED" : "PARTIAL"}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-amber-800/60 font-medium leading-tight">
                                            {matchBreakdown.location?.message || "Location and Job Type align with listing."}
                                        </p>
                                    </div>

                                    <div className="p-6 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <p className="text-[10px] font-bold uppercase text-amber-600/70 tracking-widest">Overall Score</p>
                                            <ShieldCheck size={14} className="text-amber-500" />
                                        </div>
                                        <h4 className="text-2xl font-black text-amber-600">{Math.round((application.match_score || 0))}%</h4>
                                        <p className="text-[10px] text-amber-800/60 font-medium leading-tight">Composite score from all vetting vectors.</p>
                                    </div>
                                </div>

                                {matchBreakdown.skills?.missing?.length > 0 && (
                                    <div className="p-6 bg-amber-500/[0.03]">
                                        <p className="text-[10px] font-bold uppercase text-amber-700 tracking-widest mb-3 flex items-center gap-2">
                                            <Info size={12} /> Improvement Areas (Missing Skills)
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {matchBreakdown.skills.missing.map((skill: string) => (
                                                <span key={skill} className="px-3 py-1 bg-white border border-amber-100 text-amber-700 text-[10px] font-bold rounded-full shadow-sm">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </section>
                )}

                {/* Vetting Insights */}

                {/* Placement & Contract Details (New Feature) */}
                {(application.status === 'offered' || application.status === 'hired') && (
                    <Card className="border-l-4 border-l-green-500 bg-green-50/5">
                        <CardHeader className="pb-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center text-green-600 dark:text-green-300">
                                        <ShieldCheck className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base">Placement & Contract</CardTitle>
                                        <CardDescription>Financial terms and agreement</CardDescription>
                                    </div>
                                </div>
                                {(application.status === 'offered' || application.status === 'hired') && (
                                    <Button variant="ghost" size="sm" onClick={() => {
                                        setOfferedSalary(String(application.offered_salary || ''));
                                        setShowOfferModal(true);
                                    }}>
                                        {application.status === 'hired' ? 'Edit Details' : 'Update Offer'}
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Offered Salary</p>
                                    <p className="text-lg font-bold">₦{application.offered_salary?.toLocaleString() || '---'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest leading-none flex items-center gap-1">
                                        <Coins className="h-3 w-3" /> Platform Fee (Commission)
                                    </p>
                                    <p className="text-lg font-bold text-primary">₦{application.commission_amount?.toLocaleString() || '---'}</p>
                                </div>
                                {application.accepted_at && (
                                    <div className="sm:col-span-2 pt-3 border-t border-border/50">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                            <div>
                                                <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Candidate Signature</p>
                                                <p className="text-sm font-serif italic font-semibold">{application.signature_name}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Accepted On</p>
                                                <p className="text-xs font-medium">{format(new Date(application.accepted_at), 'PPP p')}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {application.status === 'offered' && !application.accepted_at && (
                                    <div className="sm:col-span-2 pt-3 border-t border-border/50">
                                        <p className="text-xs text-muted-foreground italic flex items-center gap-2">
                                            <Loader2 className="h-3 w-3 animate-spin" /> Waiting for candidate digital signature...
                                        </p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}
                {/* Cover Letter Section */}
                <section className="space-y-3">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <Mail className="h-5 w-5 text-primary" /> Cover Letter
                    </h3>
                    <div className="bg-card/50 p-6 rounded-xl border-dashed border-2 text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {application.cover_letter || "No cover letter provided."}
                    </div>
                </section>

                <Separator className="opacity-50" />

                {/* Screening Section */}
                <section className="space-y-4">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-primary" /> Screening Questions
                    </h3>
                    <div className="grid gap-4">
                        {(application as any).screening_answers?.map((ans: any, index: number) => (
                            <div key={index} className="p-4 rounded-xl bg-secondary/20 border border-border/50">
                                <p className="font-bold text-sm mb-2">{ans.question}</p>
                                <p className="text-muted-foreground text-sm">{ans.answer}</p>
                            </div>
                        )) || <p className="text-sm text-muted-foreground italic">No screening questions for this application.</p>}
                    </div>
                </section>

                <Separator className="opacity-50" />

                {/* Professional Profile Section */}
                <section className="space-y-6">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-primary" /> Professional Profile
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">Work Experience</h4>
                            <div className="space-y-6 border-l-2 border-primary/10 ml-1 pl-6">
                                {(application as any).resume_snapshot?.experience?.map((exp: any, i: number) => (
                                    <div key={i} className="relative">
                                        <div className="absolute -left-[33px] top-1.5 h-3.5 w-3.5 rounded-full bg-background border-2 border-primary shadow-sm" />
                                        <div className="space-y-1">
                                            <h5 className="font-bold leading-none">{exp.title}</h5>
                                            <p className="text-sm font-medium text-primary/80">{exp.company}</p>
                                            <p className="text-xs text-muted-foreground">{exp.start_date} - {exp.current ? 'Present' : exp.end_date}</p>
                                            {exp.description && <p className="text-sm mt-3 text-muted-foreground leading-relaxed">{exp.description}</p>}
                                        </div>
                                    </div>
                                )) || <p className="text-sm text-muted-foreground italic">No experience listed.</p>}
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div>
                                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">Education</h4>
                                <div className="space-y-6 border-l-2 border-primary/10 ml-1 pl-6">
                                    {(application as any).resume_snapshot?.education?.map((edu: any, i: number) => (
                                        <div key={i} className="relative">
                                            <div className="absolute -left-[33px] top-1.5 h-3.5 w-3.5 rounded-full bg-background border-2 border-primary shadow-sm" />
                                            <div className="space-y-1">
                                                <h5 className="font-bold leading-none">{edu.degree}</h5>
                                                <p className="text-sm font-medium text-primary/80">{edu.field_of_study}</p>
                                                <p className="text-xs text-muted-foreground">{edu.institution} • {edu.start_date} - {edu.current ? 'Present' : edu.end_date}</p>
                                            </div>
                                        </div>
                                    )) || <p className="text-sm text-muted-foreground italic">No education listed.</p>}
                                </div>
                            </div>

                            <div>
                                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">Skills</h4>
                                <div className="flex flex-wrap gap-2">
                                    {application.resume_snapshot?.skills ? (
                                        Array.isArray(application.resume_snapshot.skills)
                                            ? application.resume_snapshot.skills.map((s: string, i: number) => (
                                                <Badge key={i} variant="secondary" className="bg-primary/5 text-primary border-primary/10 font-bold px-3 py-1">{s}</Badge>
                                            ))
                                            : application.resume_snapshot.skills.split(',').map((s: string, i: number) => (
                                                <Badge key={i} variant="secondary" className="bg-primary/5 text-primary border-primary/10 font-bold px-3 py-1">{s.trim()}</Badge>
                                            ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground italic">No skills listed.</p>
                                    )}
                                </div>
                            </div>

                            <div className="p-4 rounded-xl bg-secondary/10 border border-border/50">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">Logistics</h4>
                                <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                                    <div>
                                        <p className="text-xs text-muted-foreground">Expected Salary</p>
                                        <p className="font-bold">{application.expected_salary ? `₦${application.expected_salary.toLocaleString()}` : "Not specified"}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Availability</p>
                                        <p className="font-bold">{application.available_from ? format(new Date(application.available_from), 'MMM d, yyyy') : "Immediately"}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Interview Modal */}
            <Dialog open={showInterviewModal} onOpenChange={setShowInterviewModal}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Schedule Interview</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Date</Label>
                                <DatePicker
                                    date={interviewData.date}
                                    setDate={(date) => setInterviewData({ ...interviewData, date })}
                                    minDate={new Date()}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Time</Label>
                                <TimePicker
                                    time={interviewData.time}
                                    setTime={(time) => setInterviewData({ ...interviewData, time })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Interview Type</Label>
                            <div className="flex gap-2">
                                {['video', 'in-person', 'phone'].map((t) => (
                                    <Button
                                        key={t}
                                        variant={interviewData.type === t ? 'default' : 'outline'}
                                        onClick={() => setInterviewData({ ...interviewData, type: t })}
                                        className="capitalize flex-1"
                                    >
                                        {t === 'video' && <Video className="mr-2 h-4 w-4" />}
                                        {t === 'in-person' && <MapPin className="mr-2 h-4 w-4" />}
                                        {t === 'phone' && <Phone className="mr-2 h-4 w-4" />}
                                        {t}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {interviewData.type === 'video' && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                <Label>Meeting Link</Label>
                                <Input
                                    placeholder="https://meet.google.com/..."
                                    value={interviewData.meeting_link}
                                    onChange={(e) => setInterviewData({ ...interviewData, meeting_link: e.target.value })}
                                />
                            </div>
                        )}

                        {interviewData.type === 'in-person' && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                <Label>Physical Address / Location</Label>
                                <Input
                                    placeholder="e.g. 123 Office St, Conference Room B"
                                    value={interviewData.location}
                                    onChange={(e) => setInterviewData({ ...interviewData, location: e.target.value })}
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label>Notes for Candidate</Label>
                            <Textarea
                                placeholder="Any specific instructions..."
                                value={interviewData.notes}
                                onChange={(e) => setInterviewData({ ...interviewData, notes: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowInterviewModal(false)}>Cancel</Button>
                        <Button onClick={submitInterview} disabled={isUpdating}>
                            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Schedule Interview
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Offer Modal (Employer View) */}
            <Dialog open={showOfferModal} onOpenChange={setShowOfferModal}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Briefcase className="h-5 w-5 text-primary" />
                            Make Job Offer
                        </DialogTitle>
                        <DialogDescription>
                            Formalize your interest in hiring {application.applicant?.name}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                        {/* Policy Reminder */}
                        <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/50 p-4 rounded-lg flex gap-3">
                            <AlertCircle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-orange-800 dark:text-orange-300 uppercase tracking-tight">Platform Placement Policy</h4>
                                <p className="text-xs text-orange-700 dark:text-orange-400 leading-relaxed">
                                    By proceeding with this offer, you acknowledge that a <strong>50% placement fee</strong> of the candidate's first month's salary will be due once the candidate signs the agreement and starts work.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="salary" className="font-bold">Agreed Monthly Salary (₦)</Label>
                                <Input
                                    id="salary"
                                    type="number"
                                    placeholder="e.g. 150000"
                                    value={offeredSalary}
                                    onChange={(e) => setOfferedSalary(e.target.value)}
                                    className="text-lg font-bold"
                                />
                                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">
                                    Expected Platform Commission: ₦{((parseFloat(offeredSalary) || 0) * 0.5).toLocaleString()}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label className="font-bold">Additional Notes (Optional)</Label>
                                <Textarea
                                    placeholder="Special instructions or benefits..."
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowOfferModal(false)}>Cancel</Button>
                        <Button
                            className="bg-primary hover:bg-primary/95 font-bold"
                            disabled={isUpdating || !offeredSalary}
                            onClick={() => {
                                const targetStatus = application.status === 'hired' ? 'hired' : 'offered';
                                handleStatusUpdate(targetStatus, { offered_salary: offeredSalary });
                                setShowOfferModal(false);
                            }}
                        >
                            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {application.status === 'hired' ? 'Update Placement' : 'Confirm & Send Offer'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Candidate Profile Popup */}
            <CandidateProfileDialog
                open={profileDialogOpen}
                onOpenChange={setProfileDialogOpen}
                candidateId={application.applicant_id}
                jobId={application.job_id}
                candidateName={application.applicant?.name}
            />

            {/* Assessment Modal */}
            {application.interview && (
                <InterviewFeedbackModal
                    open={showFeedbackModal}
                    onOpenChange={setShowFeedbackModal}
                    interview={application.interview}
                    onSuccess={(updatedInterview) => {
                        setApplication({
                            ...application,
                            interview: updatedInterview,
                        });

                        // Auto-reflect Decisions
                        const decision = updatedInterview.feedback?.decision;
                        if (decision === 'hire') {
                            // Small delay to let assessment toast show
                            setTimeout(() => setShowOfferModal(true), 1500);
                        } else if (decision === 'reject') {
                            setTimeout(() => {
                                handleStatusUpdate('rejected', {
                                    notes: `Thank you for your time. Unfortunately, after your interview on ${format(new Date(updatedInterview.scheduled_at), 'PPP')}, we've decided to move forward with other candidates at this time.`
                                });
                            }, 1500);
                        } else {
                            // Just refresh the app data
                            axios.get(`/applications/${application.id}`).then((res: any) => {
                                setApplication(res.data.application);
                            });
                        }
                    }}
                />
            )}
        </DashboardLayout>
    );
};

// Add modal component (inline or separate, but for now inline to match Admin style)
// Note: This needs to be inside the main component return, so I will inject it before the closing layout tag
// Since the tool replaces chunks, I'll replace the closing block to include the dialog.

export default EmployerApplicationDetails;
