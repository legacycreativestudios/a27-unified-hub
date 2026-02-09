import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useParams, Link } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Loader2, ArrowLeft, Mail, Calendar, Briefcase, CheckCircle, XCircle, MapPin, Phone, Eye, AlertCircle, ShieldCheck, Coins, Sparkles, TrendingUp, Info } from "lucide-react";
import { useJobs, JobApplication } from "@/hooks/useJobs";
import { format } from "date-fns";
import { useConfirm } from "@/hooks/useConfirm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import { TimePicker } from "@/components/ui/time-picker";

const EmployerApplicationDetails = () => {
    const { id } = useParams();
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
        location: 'Google Meet',
        notes: ''
    });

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
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-6 rounded-xl border">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarImage src={application.applicant?.avatar} />
                            <AvatarFallback className="text-lg">{application.applicant?.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                            <Link to={`/dashboard/recruitment/employer/candidates/${application.applicant_id}`} className="hover:text-primary transition-colors">
                                <h1 className="text-2xl font-bold">{application.applicant?.name}</h1>
                            </Link>
                            <p className="text-muted-foreground flex items-center gap-2">
                                Applied for <span className="font-semibold text-foreground">{application.job?.title}</span>
                            </p>
                            <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {application.applicant?.email}</span>
                                {application.applicant?.profile?.phone && (
                                    <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {application.applicant.profile.phone}</span>
                                )}
                                {(application.applicant?.profile?.city || application.applicant?.profile?.state) && (
                                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {[application.applicant.profile.city, application.applicant.profile.state].filter(Boolean).join(', ')}</span>
                                )}
                                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Applied {format(new Date(application.created_at), 'MMM d, yyyy')}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <Badge className={`px-4 py-1.5 capitalize text-sm ${getStatusColor(application.status)}`}>
                            {application.status}
                        </Badge>
                        <div className="flex items-center gap-2">
                            {(application.match_score || application.screening_score) && (
                                <Badge variant="outline" className="border-primary text-primary">
                                    {Math.round(application.match_score || application.screening_score || 0)}% Match
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Left Column - Details */}
                    <div className="md:col-span-2 space-y-6">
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
                        {/* Cover Letter */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Cover Letter</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
                                    {application.cover_letter}
                                </p>
                            </CardContent>
                        </Card>

                        {/* Screening Answers */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Screening Questions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {(application as any).screening_answers?.map((ans: any, index: number) => (
                                    <div key={index} className="border-l-2 border-primary/20 pl-4 py-1">
                                        <p className="font-medium text-sm mb-1">{ans.question}</p>
                                        <p className="text-muted-foreground text-sm">{ans.answer}</p>
                                    </div>
                                )) || <p className="text-sm text-muted-foreground">No screening questions for this application.</p>}
                            </CardContent>
                        </Card>

                        {/* Snapshot / Resume Data */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Experience & Education</CardTitle>
                                <CardDescription>From resume snapshot at time of application</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div>
                                    <h4 className="font-semibold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider text-muted-foreground">
                                        <Briefcase className="h-4 w-4" /> Work Experience
                                    </h4>
                                    <div className="space-y-4">
                                        {(application as any).resume_snapshot?.experience?.map((exp: any, i: number) => (
                                            <div key={i} className="relative pl-4 border-l border-border">
                                                <div className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-border" />
                                                <h5 className="font-medium">{exp.title}</h5>
                                                <p className="text-sm text-muted-foreground">{exp.company} • {exp.start_date} - {exp.current ? 'Present' : exp.end_date}</p>
                                                {exp.description && <p className="text-sm mt-1 text-muted-foreground/80">{exp.description}</p>}
                                            </div>
                                        )) || <p className="text-sm text-muted-foreground">No experience listed.</p>}
                                    </div>
                                </div>
                                <Separator />
                                <div>
                                    <h4 className="font-semibold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider text-muted-foreground">
                                        <Briefcase className="h-4 w-4" /> Education
                                    </h4>
                                    <div className="space-y-4">
                                        {(application as any).resume_snapshot?.education?.map((edu: any, i: number) => (
                                            <div key={i} className="relative pl-4 border-l border-border">
                                                <div className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-border" />
                                                <h5 className="font-medium">{edu.institution}</h5>
                                                <p className="text-sm text-muted-foreground">{edu.degree} in {edu.field_of_study}</p>
                                                <p className="text-xs text-muted-foreground">{edu.start_date} - {edu.current ? 'Present' : edu.end_date}</p>
                                            </div>
                                        )) || <p className="text-sm text-muted-foreground">No education listed.</p>}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Actions & Meta */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Application Management</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    {/* Decision Stage: Pending / Reviewed */}
                                    {(application.status === 'pending' || application.status === 'reviewed') && (
                                        <div className="grid grid-cols-1 gap-2">
                                            <Button
                                                className="w-full bg-primary text-primary-foreground font-bold"
                                                onClick={() => handleStatusUpdate('shortlisted')}
                                                disabled={isUpdating}
                                            >
                                                <CheckCircle className="mr-2 h-4 w-4" /> Move to Shortlist
                                            </Button>
                                            <Button
                                                variant="outline"
                                                className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                                onClick={() => handleStatusUpdate('rejected')}
                                                disabled={isUpdating}
                                            >
                                                <XCircle className="mr-2 h-4 w-4" /> Reject Application
                                            </Button>
                                        </div>
                                    )}

                                    {/* Screening Stage: Shortlisted */}
                                    {application.status === 'shortlisted' && (
                                        <div className="grid grid-cols-1 gap-2">
                                            <Button
                                                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold"
                                                onClick={() => handleStatusUpdate('interviewed')}
                                                disabled={isUpdating}
                                            >
                                                <Calendar className="mr-2 h-4 w-4" /> Schedule Interview
                                            </Button>
                                            <Button
                                                variant="outline"
                                                className="w-full"
                                                onClick={() => handleStatusUpdate('pending')}
                                                disabled={isUpdating}
                                            >
                                                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Pending
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                className="w-full text-red-600 hover:bg-red-50"
                                                onClick={() => handleStatusUpdate('rejected')}
                                                disabled={isUpdating}
                                            >
                                                <XCircle className="mr-2 h-4 w-4" /> Reject
                                            </Button>
                                        </div>
                                    )}

                                    {/* Offer Stage: Interviewed */}
                                    {application.status === 'interviewed' && (
                                        <div className="grid grid-cols-1 gap-2">
                                            <Button
                                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold"
                                                onClick={() => setShowOfferModal(true)}
                                                disabled={isUpdating}
                                            >
                                                <Briefcase className="mr-2 h-4 w-4" /> Make Job Offer
                                            </Button>
                                            <Button
                                                variant="outline"
                                                className="w-full"
                                                onClick={() => handleStatusUpdate('interviewed')}
                                                disabled={isUpdating}
                                            >
                                                <Calendar className="mr-2 h-4 w-4" /> Reschedule Interview
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                className="w-full text-red-600 hover:bg-red-50"
                                                onClick={() => handleStatusUpdate('rejected')}
                                                disabled={isUpdating}
                                            >
                                                <XCircle className="mr-2 h-4 w-4" /> Reject
                                            </Button>
                                        </div>
                                    )}

                                    {/* Final Stages: Offered / Hired */}
                                    {(application.status === 'offered' || application.status === 'hired') && (
                                        <div className="space-y-3">
                                            <div className="p-3 bg-secondary/30 rounded-lg border border-border/50 text-center">
                                                <p className="text-xs font-medium text-muted-foreground">
                                                    {application.status === 'offered'
                                                        ? "Waiting for candidate to sign offer..."
                                                        : "Application process complete."}
                                                </p>
                                            </div>
                                            {application.status === 'offered' && (
                                                <Button
                                                    variant="outline"
                                                    className="w-full text-red-600 border-red-200"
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
                                            className="w-full"
                                            onClick={() => handleStatusUpdate('pending')}
                                            disabled={isUpdating}
                                        >
                                            <ArrowLeft className="mr-2 h-4 w-4" /> Reconsider Application
                                        </Button>
                                    )}
                                </div>
                                <Separator />
                                <Button className="w-full h-11" asChild variant="secondary">
                                    <a
                                        href={application.cv_file
                                            ? `/api/applications/${application.id}/cv?preview=true`
                                            : `/dashboard/recruitment/employer/applications/${application.id}/cv`
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Eye className="mr-2 h-4 w-4" /> Preview Full CV
                                    </a>
                                </Button>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 text-sm">
                                <div className="flex justify-between py-2 border-b">
                                    <span className="text-muted-foreground">Expected Salary</span>
                                    <span className="font-medium">
                                        {application.expected_salary ? `₦${application.expected_salary.toLocaleString()}` : "Not specified"}
                                    </span>
                                </div>
                                <div className="flex justify-between py-2 border-b">
                                    <span className="text-muted-foreground">Available From</span>
                                    <span className="font-medium">
                                        {application.available_from ? format(new Date(application.available_from), 'MMM d, yyyy') : "Immediately"}
                                    </span>
                                </div>

                                {application.resume_snapshot?.skills && (
                                    <div className="pt-2">
                                        <span className="text-muted-foreground block mb-2">Skills</span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {Array.isArray(application.resume_snapshot.skills)
                                                ? application.resume_snapshot.skills.map((s: string, i: number) => (
                                                    <Badge key={i} variant="secondary" className="text-xs">{s}</Badge>
                                                ))
                                                : application.resume_snapshot.skills.split(',').map((s: string, i: number) => (
                                                    <Badge key={i} variant="secondary" className="text-xs">{s.trim()}</Badge>
                                                ))
                                            }
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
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
        </DashboardLayout>
    );
};

// Add modal component (inline or separate, but for now inline to match Admin style)
// Note: This needs to be inside the main component return, so I will inject it before the closing layout tag
// Since the tool replaces chunks, I'll replace the closing block to include the dialog.

export default EmployerApplicationDetails;
