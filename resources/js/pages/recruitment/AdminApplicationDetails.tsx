import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useParams, Link } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Loader2, ArrowLeft, Mail, Calendar, Briefcase, CheckCircle, XCircle, MapPin, Phone, Eye, ShieldCheck, Coins, Sparkles, AlertCircle, Info, TrendingUp } from "lucide-react";
import { useJobs, JobApplication } from "@/hooks/useJobs";
import { format } from "date-fns";
import { useConfirm } from "@/hooks/useConfirm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import { TimePicker } from "@/components/ui/time-picker";
import { CandidateProfileDialog } from "@/components/recruitment/CandidateProfileDialog";

const AdminApplicationDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const { getApplication, updateApplicationStatus, isLoading } = useJobs();
    const [application, setApplication] = useState<JobApplication | null>(null);
    const [matchBreakdown, setMatchBreakdown] = useState<any>(null);

    const [isUpdating, setIsUpdating] = useState(false);
    const [profileDialogOpen, setProfileDialogOpen] = useState(false);

    // Interview State
    const [showInterviewModal, setShowInterviewModal] = useState(false);
    const [interviewData, setInterviewData] = useState({
        date: '',
        time: '',
        location: 'Google Meet',
        notes: ''
    });

    // Offer State
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [offeredSalary, setOfferedSalary] = useState('');
    const [notes, setNotes] = useState('');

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

    const handleStatusUpdate = async (newStatus: string, notesVal: string = "", extraData: any = {}) => {
        if (!application) return;

        let notes = notesVal;
        let confirmed = false;

        // Skip confirmation for 'offered' as it comes from modal
        if (newStatus === 'offered') {
            confirmed = true;
        } else if (newStatus === 'rejected') {
            if (!notes) {
                const result = await prompt({
                    title: "Reject Application",
                    description: "Are you sure you want to reject this application? You can add optional feedback.",
                    confirmText: "Reject Application",
                    variant: "destructive",
                    inputType: "textarea",
                    placeholder: "Reason for rejection (optional)..."
                });
                if (result !== null) {
                    confirmed = true;
                    notes = result;
                }
            } else {
                confirmed = true;
            }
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
                        location: application.interview.location || 'Google Meet',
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
        const result = await updateApplicationStatus(application.id, newStatus, notes, extraData);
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
                { scheduled_at: scheduledAt, location: interviewData.location }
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
            case 'offered': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400';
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
                    <Link to="/dashboard/admin/jobs/applications">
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
                            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs md:text-sm text-muted-foreground">
                                <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {application.applicant?.email}</span>
                                {application.applicant?.profile?.phone && (
                                    <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {application.applicant.profile.phone}</span>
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
                            {(application.match_score !== undefined || application.screening_score !== undefined) && (
                                <Badge
                                    variant="outline"
                                    className={`
                                        border-primary text-primary text-xs
                                        ${(application.match_score || 0) >= 80 ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800' : ''}
                                        ${(application.match_score || 0) >= 50 && (application.match_score || 0) < 80 ? 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800' : ''}
                                        ${(application.match_score || 0) < 50 ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800' : ''}
                                    `}
                                >
                                    {Math.round(application.match_score || application.screening_score || 0)}% Match
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>

            </div>

            <div className="space-y-10 max-w-4xl mx-auto">
                {/* Management Section (Admin) */}
                <section className="bg-primary/5 p-6 rounded-2xl border border-primary/10">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="space-y-1">
                            <h3 className="text-lg font-bold">Recruitment Management</h3>
                            <p className="text-sm text-muted-foreground">Administrative oversight and recruitment control</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Only allow actions if owner or Admin-on-Admin-Job */}
                            {(application.job?.employer?.id === user?.id || ((user?.role === 'admin' || user?.role === 'staff') && application.job?.employer?.role === 'admin')) && (
                                <>
                                    {(application.status === 'pending' || application.status === 'reviewed') && (
                                        <Button
                                            className="bg-primary text-primary-foreground font-bold"
                                            onClick={() => handleStatusUpdate('shortlisted')}
                                            disabled={isUpdating}
                                        >
                                            <CheckCircle className="mr-2 h-4 w-4" /> Shortlist
                                        </Button>
                                    )}

                                    {application.status === 'shortlisted' && (
                                        <>
                                            <Button
                                                className="bg-primary font-bold"
                                                onClick={() => setShowInterviewModal(true)}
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
                                        </>
                                    )}

                                    {application.status === 'interviewed' && (
                                        <>
                                            <Button
                                                className="bg-primary font-bold"
                                                onClick={() => setShowOfferModal(true)}
                                                disabled={isUpdating}
                                            >
                                                <Briefcase className="mr-2 h-4 w-4" /> Make Offer
                                            </Button>
                                            <Button
                                                variant="outline"
                                                className="text-orange-600 border-orange-200"
                                                onClick={() => setShowInterviewModal(true)}
                                                disabled={isUpdating}
                                            >
                                                <Calendar className="mr-2 h-4 w-4" /> Reschedule
                                            </Button>
                                        </>
                                    )}

                                    {application.status === 'offered' && (
                                        <Button
                                            variant="outline"
                                            className="text-red-600 border-red-100"
                                            onClick={() => handleStatusUpdate('interviewed')}
                                            disabled={isUpdating}
                                        >
                                            <XCircle className="mr-2 h-4 w-4" /> Withdraw Offer
                                        </Button>
                                    )}

                                    {application.status === 'rejected' && (
                                        <Button
                                            variant="outline"
                                            onClick={() => handleStatusUpdate('pending')}
                                            disabled={isUpdating}
                                        >
                                            <ArrowLeft className="mr-2 h-4 w-4" /> Reconsider
                                        </Button>
                                    )}

                                    {!['hired', 'rejected', 'offered'].includes(application.status) && (
                                        <Button
                                            variant="outline"
                                            className="text-red-600 border-red-200"
                                            onClick={() => handleStatusUpdate('rejected')}
                                            disabled={isUpdating}
                                        >
                                            <XCircle className="mr-2 h-4 w-4" /> Reject
                                        </Button>
                                    )}
                                </>
                            )}

                            <Button asChild variant="secondary">
                                <a
                                    href={application.cv_file
                                        ? `/api/applications/${application.id}/cv?preview=true`
                                        : `/dashboard/admin/jobs/applications/${application.id}/cv`
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <Eye className="mr-2 h-4 w-4" /> View CV
                                </a>
                            </Button>
                        </div>
                    </div>
                </section>

                {/* Match Intelligence (Injected for Admin) */}
                {matchBreakdown && (
                    <section className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <h3 className="text-xl font-black flex items-center gap-3 tracking-tight">
                            <div className="bg-amber-500/10 p-2.5 rounded-2xl text-amber-600">
                                <Sparkles size={24} className="animate-pulse" />
                            </div>
                            Match Intelligence
                        </h3>
                        <div className="border border-amber-100 bg-amber-50/5 rounded-2xl overflow-hidden">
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
                        </div>
                    </section>
                )}

                {/* Placement & Contract (Admin) */}
                {(application.status === 'offered' || application.status === 'hired') && (
                    <Card className="border-l-4 border-l-primary bg-primary/5">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <div className="flex items-center gap-2">
                                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                                    <ShieldCheck className="h-4 w-4" />
                                </div>
                                <div>
                                    <CardTitle className="text-base">Placement & Contract</CardTitle>
                                    <CardDescription>Financial terms and agreement status</CardDescription>
                                </div>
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
                            <Label>Location / Link</Label>
                            <Input
                                placeholder="e.g. Google Meet Link or Office Address"
                                value={interviewData.location}
                                onChange={(e) => setInterviewData({ ...interviewData, location: e.target.value })}
                            />
                        </div>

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

            {/* Recruitment Audit Popup */}
            <CandidateProfileDialog
                open={profileDialogOpen}
                onOpenChange={setProfileDialogOpen}
                candidateId={application.applicant_id}
                jobId={application.job_id}
                candidateName={application.applicant?.name || ""}
            />

            {/* Offer Modal */}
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
                        <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 p-4 rounded-lg flex gap-3">
                            <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-blue-800 dark:text-blue-300 uppercase tracking-tight">Agency Placement Policy</h4>
                                <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed">
                                    As an administrator, you are placing this candidate. The <strong>50% placement fee</strong> will be invoiced to the <strong>candidate</strong> upon acceptance and commencement of work.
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
                                handleStatusUpdate(targetStatus, notes, { offered_salary: offeredSalary });
                                setShowOfferModal(false);
                            }}
                        >
                            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {application.status === 'hired' ? 'Update Placement' : 'Confirm & Send Offer'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
};

export default AdminApplicationDetails;
