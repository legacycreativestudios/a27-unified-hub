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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import { TimePicker } from "@/components/ui/time-picker";

const AdminApplicationDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const { getApplication, updateApplicationStatus, isLoading } = useJobs();
    const [application, setApplication] = useState<JobApplication | null>(null);
    const [matchBreakdown, setMatchBreakdown] = useState<any>(null);

    const [isUpdating, setIsUpdating] = useState(false);

    // Interview State
    const [showInterviewModal, setShowInterviewModal] = useState(false);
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

    const handleStatusUpdate = async (newStatus: string) => {
        if (!application) return;

        let notes = "";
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
                notes = result;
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
        const result = await updateApplicationStatus(application.id, newStatus, notes);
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
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-6 rounded-xl border">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarImage src={application.applicant?.avatar} />
                            <AvatarFallback className="text-lg">{application.applicant?.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                            <Link to={`/dashboard/admin/users/${application.applicant_id}`} className="hover:text-primary transition-colors">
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
                            {(application.match_score !== undefined || application.screening_score !== undefined) && (
                                <Badge
                                    variant="outline"
                                    className={`
                                        border-primary text-primary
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
                                                        <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/20 px-2 rounded-lg font-bold">EXCEEDS</Badge>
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
                                                        {matchBreakdown.job_type?.passed && matchBreakdown.location?.passed ? "PERFECT" : "PARTIAL"}
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-amber-800/60 font-medium leading-tight">
                                                    {matchBreakdown.location?.message || "Location and Job Type align with listing."}
                                                </p>
                                            </div>

                                            <div className="p-6 space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <p className="text-[10px] font-bold uppercase text-amber-600/70 tracking-widest">Overall Compatibility</p>
                                                    <ShieldCheck size={14} className="text-amber-500" />
                                                </div>
                                                <h4 className="text-2xl font-black text-amber-600">{Math.round((application.match_score || 0))}%</h4>
                                                <p className="text-[10px] text-amber-800/60 font-medium leading-tight">Composite score from all vetting vectors.</p>
                                            </div>
                                        </div>

                                        {matchBreakdown.skills?.missing?.length > 0 && (
                                            <div className="p-6 bg-amber-500/[0.03]">
                                                <p className="text-[10px] font-bold uppercase text-amber-700 tracking-widest mb-3 flex items-center gap-2">
                                                    <Info size={12} /> Optimization Areas (Missing Skills)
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

                        {/* Vetting Insights (New) */}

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
                        {/* Note: screening_answers might need typing in JobApplication interface if used extensively */}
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
                        {/* Application Management - Only if owner or Admin-on-Admin-Job */}
                        {(application.job?.employer?.id === user?.id || ((user?.role === 'admin' || user?.role === 'staff') && application.job?.employer?.role === 'admin')) && (
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-base">Application Management</CardTitle>
                                    <CardDescription>Execute recruitment stages for this candidate</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 gap-2">
                                        {(application.status === 'pending' || application.status === 'reviewed') && (
                                            <Button
                                                className="w-full bg-primary text-primary-foreground font-bold hover:bg-primary/90"
                                                onClick={() => handleStatusUpdate('shortlisted')}
                                                disabled={isUpdating}
                                            >
                                                <CheckCircle className="mr-2 h-4 w-4" /> Move to Shortlist
                                            </Button>
                                        )}

                                        {application.status === 'shortlisted' && (
                                            <>
                                                <Button
                                                    className="w-full bg-primary text-primary-foreground font-bold hover:bg-primary/90"
                                                    onClick={() => setShowInterviewModal(true)}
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
                                            </>
                                        )}

                                        {application.status === 'interviewed' && (
                                            <>
                                                <Button
                                                    className="w-full bg-primary text-primary-foreground font-bold hover:bg-primary/90"
                                                    asChild
                                                >
                                                    <Link to={`/dashboard/admin/jobs/applications/${application.id}#make-offer`}>
                                                        <Briefcase className="mr-2 h-4 w-4" /> Make Job Offer
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    className="w-full text-orange-600 border-orange-200"
                                                    onClick={() => setShowInterviewModal(true)}
                                                    disabled={isUpdating}
                                                >
                                                    <Calendar className="mr-2 h-4 w-4" /> Reschedule Interview
                                                </Button>
                                            </>
                                        )}

                                        {application.status === 'offered' && (
                                            <div className="flex flex-col gap-2 w-full col-span-full">
                                                <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 p-3 rounded-lg border border-blue-100 mb-2">
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                    <span>Awaiting candidate's decision on the offer.</span>
                                                </div>
                                                <Button
                                                    variant="outline"
                                                    className="w-full text-red-600 border-red-100 hover:bg-red-50"
                                                    onClick={() => handleStatusUpdate('interviewed')}
                                                    disabled={isUpdating}
                                                >
                                                    <XCircle className="mr-2 h-4 w-4" /> Withdraw Offer
                                                </Button>
                                            </div>
                                        )}

                                        {application.status === 'hired' && (
                                            <div className="col-span-full py-4 text-center">
                                                <div className="h-12 w-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                                                    <CheckCircle className="h-6 w-6" />
                                                </div>
                                                <h4 className="font-bold text-green-700">Candidate Hired</h4>
                                                <p className="text-xs text-green-600 mt-1">The recruitment process is complete.</p>
                                            </div>
                                        )}

                                        {application.status === 'rejected' && (
                                            <Button
                                                variant="outline"
                                                className="w-full col-span-full"
                                                onClick={() => handleStatusUpdate('pending')}
                                                disabled={isUpdating}
                                            >
                                                <ArrowLeft className="mr-2 h-4 w-4" /> Reconsider Application
                                            </Button>
                                        )}

                                        {!['hired', 'rejected', 'offered'].includes(application.status) && (
                                            <Button
                                                variant="outline"
                                                className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                                onClick={() => handleStatusUpdate('rejected')}
                                                disabled={isUpdating}
                                            >
                                                <XCircle className="mr-2 h-4 w-4" /> Reject Candidate
                                            </Button>
                                        )}
                                    </div>

                                    <Separator />
                                    <Button className="w-full" asChild variant="secondary">
                                        <a
                                            href={application.cv_file
                                                ? `/api/applications/${application.id}/cv?preview=true`
                                                : `/dashboard/admin/jobs/applications/${application.id}/cv`
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <Eye className="mr-2 h-4 w-4" /> Preview CV
                                        </a>
                                    </Button>
                                </CardContent>
                            </Card>
                        )}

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
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminApplicationDetails;
