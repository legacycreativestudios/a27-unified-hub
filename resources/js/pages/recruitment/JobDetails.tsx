import { useState, useEffect } from "react";
import { useParams, Link, useNavigate, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import BoxedLayout from "@/components/layout/BoxedLayout";
import axios from "axios";
import {
    MapPin, Clock, Banknote, Building2,
    ArrowLeft, Share2, Loader2, CheckCircle2, Flag, ShieldAlert,
    Briefcase, GraduationCap, Award, CheckCircle, AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useJobs, useJob } from "@/hooks/useJobs";
import { useQuery } from "@tanstack/react-query";
import { useConfirm } from "@/hooks/useConfirm";
import { useAuth } from "@/contexts/AuthContext";
import { useMaintenanceMode } from "@/hooks/useMaintenanceMode";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { useSEO, structuredData } from "@/hooks/useSEO";
import { JobFlierDialog } from "@/components/recruitment/JobFlierDialog";

const JobDetails = () => {
    const { identifier } = useParams<{ identifier: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { maintenanceMode } = useMaintenanceMode();
    const { applyForJob, formatSalary } = useJobs({ 
        enabled: false // Disable list fetches on details page
    });

    const { data: job, isLoading: jobLoading, error: jobError } = useJob(identifier);

    // Parallel Fetch: User Resume
    const { data: resume, isLoading: resumeLoading } = useQuery({
        queryKey: ['resume', 'primary', user?.id],
        queryFn: async () => {
            if (!user || user.account_type !== 'individual') return null;
            const response = await axios.get('/resumes?is_primary=1');
            if (response.data && response.data.length > 0) {
                return response.data[0];
            }
            const allRes = await axios.get('/resumes');
            return (allRes.data && allRes.data.length > 0) ? allRes.data[0] : null;
        },
        enabled: !!user && user.account_type === 'individual',
        staleTime: 10 * 60 * 1000,
    });

    const loading = jobLoading || resumeLoading;
    const [applying, setApplying] = useState(false);
    const [applyDialogOpen, setApplyDialogOpen] = useState(false);
    const [isFlierOpen, setIsFlierOpen] = useState(false);
    const [success, setSuccess] = useState(false);
    const [searchParams] = useSearchParams();
    const [showSticky, setShowSticky] = useState(false);
    const { confirm } = useConfirm();

    // Dynamic SEO based on loaded job
    useSEO({
        title: job ? `${job.title} at ${job.employer?.company_name || 'A27 Global Services'}` : 'Job Details',
        description: job
            ? `Apply for ${job.title} at ${job.employer?.company_name || 'A27 Global Services'}. ${job.job_type ? job.job_type.replace(/_/g, ' ') : 'Full-time'} position${job.location ? ` in ${job.location}` : ''}.`
            : 'View job details and apply on A27 Global Services.',
        canonicalPath: identifier ? `/jobs/${identifier}` : undefined,
        keywords: job ? [job.title, job.employer?.company_name || '', job.location || '', job.job_type || '', 'job', 'career'].filter(Boolean) : undefined,
        structuredData: job ? structuredData.jobPosting({
            title: job.title,
            description: job.description?.replace(/<[^>]+>/g, '').substring(0, 500) || '',
            company: job.employer?.company_name || 'A27 Global Services',
            location: job.location,
            salaryMin: job.salary_min,
            salaryMax: job.salary_max,
            employmentType: job.job_type,
            datePosted: job.created_at,
            validThrough: job.expires_at,
        }) : undefined,
    });

    // Scroll listener for sticky bar
    useEffect(() => {
        const handleScroll = () => {
            // Show sticky bar when we scroll past the main apply button (roughly 500px)
            if (window.scrollY > 400) {
                setShowSticky(true);
            } else {
                setShowSticky(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Auto-open application dialog if returned from CV update
    useEffect(() => {
        if (user && searchParams.get('action') === 'apply' && !loading && job) {
            setApplyDialogOpen(true);
        }
    }, [user, searchParams, loading, job]);

    // Application Form State
    const [coverLetter, setCoverLetter] = useState("");
    const [expectedSalary, setExpectedSalary] = useState("");
    const [phone, setPhone] = useState((user as any)?.profile?.phone || (resume as any)?.phone || "");
    const [screeningAnswers, setScreeningAnswers] = useState<Record<number, any>>({});
    const [missingFields, setMissingFields] = useState<string[]>([]);

    // Moderation State
    const [reportDialogOpen, setReportDialogOpen] = useState(false);
    const [reportReason, setReportReason] = useState("");
    const [reportDesc, setReportDesc] = useState("");
    const [reporting, setReporting] = useState(false);

    useEffect(() => {
        if (jobError) {
            toast.error("Failed to load job details");
            navigate("/jobs");
        }
        if (!jobLoading && !job && identifier) {
            toast.error("Job not found");
            navigate("/jobs");
        }
    }, [job, jobLoading, jobError, identifier, navigate]);

    // Eligibility logic and other effects depend on 'job' and 'resume' provided by the hooks above.

    // Check Eligibility
    useEffect(() => {
        if (!job || !resume) return;
        const errors: string[] = [];

        // 1. Experience Check
        const expLevels: Record<string, number> = { 'entry': 1, 'mid': 2, 'senior': 3, 'executive': 4 };
        if (job.experience_level && resume.experience_level) {
            const jobLvl = expLevels[job.experience_level] || 0;
            const userLvl = expLevels[resume.experience_level] || 0;
            if (userLvl < jobLvl) {
                errors.push(`Experience: Job requires ${job.experience_level}, you are ${resume.experience_level}`);
            }
        }

        // 2. Education Check
        const eduLevels: Record<string, number> = {
            'high_school': 1, 'associate': 2, 'bachelor': 3, 'master': 4, 'doctorate': 5, 'other': 0
        };
        if (job.educationLevels && job.educationLevels.length > 0) {
            // Find the minimum required level from the job's list (e.g. if Bachelor and Master are listed, Bachelor is the min requirement)
            let minReqLvl = 100;
            let minReqName = '';

            job.educationLevels.forEach((l: any) => {
                const val = eduLevels[l.slug] || 0;
                if (val > 0 && val < minReqLvl) {
                    minReqLvl = val;
                    minReqName = l.name;
                }
            });

            if (minReqLvl < 100) {
                const userEdus = Array.isArray(resume.education_level) ? resume.education_level : [resume.education_level];
                const hasQual = userEdus.some((edu: string) => (eduLevels[edu] || 0) >= minReqLvl);

                if (!hasQual) {
                    errors.push(`Education: Job requires at least ${minReqName}`);
                }
            }
        }

        // Match score logic will be handled on backend/employer view
    }, [job, resume]);

    const handleApply = async () => {
        if (!job) return;

        // Validation for Screening Questions
        const questions = job.screening_questions || [];
        for (let i = 0; i < questions.length; i++) {
            if (questions[i].is_required && !screeningAnswers[i]) {
                toast.error(`Please answer the required question: "${questions[i].question}"`);
                return;
            }
        }

        if (coverLetter.length < 50) {
            toast.error("Cover letter must be at least 50 characters");
            return;
        }

        const formattedAnswers = questions.map((q: any, i: number) => ({
            question: q.question,
            answer: screeningAnswers[i],
            type: q.type
        }));

        try {
            setApplying(true);
            setMissingFields([]);
            await applyForJob(job.id, {
                cover_letter: coverLetter,
                phone: phone,
                expected_salary: expectedSalary ? parseFloat(expectedSalary) : undefined,
                screening_answers: formattedAnswers
            });

            setApplying(false);
            toast.success("Application submitted successfully!");
            setSuccess(true);
        } catch (err: any) {
            setApplying(false);
            const data = err?.response?.data;
            if (data?.missing_fields && Array.isArray(data.missing_fields)) {
                setMissingFields(data.missing_fields);
                toast.error("Please complete your required profile & CV fields before applying.");
            } else {
                toast.error(data?.message || "Failed to submit application");
            }
        }
    };

    const handleShare = async () => {
        if (!job) return;

        // If logged in as admin / staff / employer, open the high-res marketing flier generator dialog with attached link
        const isPrivileged = user?.role === 'admin' || user?.role === 'staff' || user?.role === 'super-admin' || user?.account_type === 'company' || user?.id === job.employer?.id;
        if (isPrivileged) {
            setIsFlierOpen(true);
            return;
        }

        const shareUrl = window.location.href;
        const shareData = {
            title: job.title,
            text: `Check out this ${job.title} position at ${job.employer?.company_name || 'A27'}`,
            url: shareUrl,
        };

        try {
            if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(shareUrl);
                toast.success("Job link copied to clipboard!");
            }
        } catch (err: any) {
            if (err?.name !== 'AbortError') {
                await navigator.clipboard.writeText(shareUrl);
                toast.success("Job link copied to clipboard!");
            }
        }
    };

    const handleReport = async () => {
        if (!job || !reportReason) return;
        setReporting(true);
        try {
            await axios.post(`/jobs/${job.id}/report`, {
                reason: reportReason,
                description: reportDesc
            });
            toast.success("Job reported successfully. We will review it shortly.");
            setReportDialogOpen(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to submit report");
        } finally {
            setReporting(false);
        }
    };

    const handleSuspend = async () => {
        if (!job) return;

        const confirmed = await confirm({
            title: "Suspend Job",
            description: "Are you sure you want to suspend this job?",
            confirmText: "Suspend",
            variant: "destructive",
        });

        if (!confirmed) return;
        try {
            await axios.post(`/jobs/${job.id}/suspend`);
            toast.success("Job suspended successfully");
            navigate("/dashboard/admin/recruitment"); // Updated from /dashboard/admin/jobs
        } catch (error) {
            toast.error("Failed to suspend job");
        }
    };

    const renderApplyButton = (size: "default" | "sm" | "lg" | "icon" = "lg", className: string = "w-full") => {
        if (!job) return null;

        if (job.status !== 'active') {
            return (
                <Button size={size} className={`${className} bg-gray-500/10 text-gray-500 border border-gray-300 hover:bg-gray-500/10 cursor-not-allowed`} disabled>
                    Job Closed
                </Button>
            );
        }

        if (!user) {
            return (
                <Button size={size} className={className} asChild>
                    <Link to={`/login?redirect=/jobs/${job.slug || job.id}`}>Apply Now</Link>
                </Button>
            );
        }

        if (job.current_application) {
            if (job.current_application.status === 'rejected') {
                return (
                    <Button size={size} className={className} onClick={() => setApplyDialogOpen(true)}>
                        Re-apply (Application Rejected)
                    </Button>
                );
            }
            return (
                <Button size={size} className={className} disabled variant="outline">
                    Applied ({job.current_application.status})
                </Button>
            );
        }

        if (user && (user.role === 'admin' || user.role === 'staff' || user.account_type === 'company')) {
            return (
                <Button size={size} className={className} disabled variant="outline">
                    System Account (Application Restricted)
                </Button>
            );
        }

        if (!user?.onboarding?.is_complete || !resume) {
            return (
                <Button size={size} className={className} variant="secondary" asChild>
                    <Link to={`/dashboard/recruitment/cv?redirect=${encodeURIComponent(window.location.pathname + '?action=apply')}`}>
                        {!resume ? "Create Digital CV to Apply" : "Complete Profile to Apply"}
                    </Link>
                </Button>
            );
        }

        // Company and Eligibility checks removed as per request to allow easier applying

        if (maintenanceMode && (!user || user.role !== 'admin')) {
            return (
                <Button size={size} className={className} disabled variant="secondary" title="System under maintenance">
                    <ShieldAlert className="mr-2 h-4 w-4" />
                    Applications Paused
                </Button>
            );
        }

        return (
            <Button size={size} className={className} onClick={() => setApplyDialogOpen(true)}>
                Apply Now
            </Button>
        );
    };

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto py-8 space-y-8">
                <Skeleton className="h-40 w-full rounded-xl" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-4">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                    <Skeleton className="h-60 w-full rounded-xl" />
                </div>
            </div>
        );
    }

    if (!job) return null;

    const isOwner = user?.id === job.employer?.id;
    const isAdmin = user?.role === 'admin';

    // Suspended Notice Page
    if (job.status === 'suspended' && !isOwner && !isAdmin) {
        return (
            <BoxedLayout>
                <Navbar />
                <div className="container mx-auto py-20 px-4 flex flex-col items-center text-center space-y-6">
                    <div className="h-24 w-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
                        <ShieldAlert className="h-12 w-12" />
                    </div>
                    <h1 className="text-3xl font-bold">Job Suspended</h1>
                    <p className="text-muted-foreground max-w-md text-lg">
                        This job listing has been suspended due to reports or violation of our community guidelines.
                    </p>
                    <Button onClick={() => navigate("/jobs")}>Browse Other Jobs</Button>
                </div>
                <Footer />
            </BoxedLayout>
        );
    }

    return (
        <BoxedLayout alignPadding>
            <Navbar />
            <div className="py-12">
                {/* Back Button */}
                <Button variant="ghost" className="mb-4 pl-0" onClick={() => navigate(-1)}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>

                {/* Featured Image Banner */}
                {job.featured_image_url && (
                    <div className="relative w-full h-48 md:h-64 rounded-xl overflow-hidden mb-6">
                        <img
                            src={job.featured_image_url}
                            alt={job.title}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                    </div>
                )}

                {/* Header Section (De-carded) */}
                <div className="mb-8 border-b border-border/40 pb-8">
                    <div className="flex flex-col md:flex-row gap-6 items-start justify-between">
                        <div className="flex-1 space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{job.title}</h1>
                                {job.is_featured && <Badge variant="secondary" className="bg-gold/20 text-gold hover:bg-gold/30">Featured</Badge>}
                                <Badge variant="outline">{job.job_type?.replace('-', ' ') || 'Unspecified'}</Badge>
                            </div>

                            <div className="flex items-center text-muted-foreground font-medium text-lg">
                                <Building2 className="mr-2 h-5 w-5" />
                                {job.employer?.company_name || 'Confidential Company'}
                            </div>

                            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground pt-4">
                                <span className="flex items-center gap-1.5 text-muted-foreground dark:text-muted-foreground/80">
                                    <MapPin size={18} className="text-muted-foreground dark:text-primary/70" /> {job.location || [job.city, job.state].filter(Boolean).join(', ') || 'Remote'}
                                </span>
                                <span className="flex items-center gap-1.5 text-muted-foreground dark:text-muted-foreground/80">
                                    <Clock size={18} className="text-muted-foreground dark:text-primary/70" /> Posted {job.created_at ? format(new Date(job.created_at), 'MMM d, yyyy') : 'N/A'}
                                </span>
                                <span className="flex items-center gap-1.5 text-foreground font-semibold">
                                    <Banknote size={18} className="text-primary dark:text-primary-foreground/90" />
                                    {formatSalary(job.salary_min, job.salary_max)}
                                </span>
                            </div>

                            {/* Moderation Controls */}
                            <div className="flex gap-4 pt-4">
                                {!isOwner && user && (
                                    <Button variant="ghost" className="text-muted-foreground hover:text-red-500 p-0 h-auto" onClick={() => setReportDialogOpen(true)}>
                                        <Flag className="mr-2 h-4 w-4" /> Report Job
                                    </Button>
                                )}
                                {isAdmin && (
                                    <Button variant="destructive" size="sm" onClick={handleSuspend}>
                                        <ShieldAlert className="mr-2 h-4 w-4" /> Suspend Job
                                    </Button>
                                )}
                            </div>
                        </div>

                        <div className="w-full md:w-auto">
                            <div className="flex items-center gap-3">
                                {isOwner ? (
                                    <Button variant="outline" asChild className="h-12 px-6">
                                        <Link to={`/dashboard/recruitment/jobs/${job.id}/edit`}>Edit Job</Link>
                                    </Button>
                                ) : (
                                    <Dialog open={applyDialogOpen} onOpenChange={setApplyDialogOpen}>
                                        {renderApplyButton('lg', 'h-12 px-8 w-auto min-w-[160px]')}
                                        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle>Apply for {job.title}</DialogTitle>
                                                <DialogDescription>
                                                    Submit your application to {job.employer?.company_name}.
                                                </DialogDescription>
                                            </DialogHeader>

                                            {/* Success View */}
                                            {success ? (
                                                <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                                                    <div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
                                                        <CheckCircle2 className="h-8 w-8" />
                                                    </div>
                                                    <h3 className="text-xl font-semibold">Application Sent!</h3>
                                                    <p className="text-muted-foreground max-w-xs">
                                                        Your application has been successfully submitted to {job.employer?.company_name}.
                                                    </p>
                                                    <div className="flex gap-3 pt-4 w-full justify-center">
                                                        <Button variant="outline" onClick={() => {
                                                            setApplyDialogOpen(false);
                                                            setSuccess(false);
                                                        }}>
                                                            Close
                                                        </Button>
                                                        <Button asChild>
                                                            <Link to="/dashboard/recruitment/applications">View My Applications</Link>
                                                        </Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                // Form View
                                                <>
                                                    <div className="space-y-4 py-4">
                                                        {missingFields.length > 0 && (
                                                            <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl space-y-3">
                                                                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
                                                                    <AlertTriangle size={18} />
                                                                    Complete Profile & CV Required to Apply
                                                                </div>
                                                                <p className="text-xs text-muted-foreground">
                                                                    Employers require complete candidate details to evaluate applications. Please complete the following missing sections before submitting:
                                                                </p>
                                                                <ul className="text-xs text-foreground space-y-1 font-medium list-disc list-inside">
                                                                    {missingFields.map((field, idx) => (
                                                                        <li key={idx} className="text-amber-700 dark:text-amber-300">{field}</li>
                                                                    ))}
                                                                </ul>
                                                                <div className="pt-2">
                                                                    <Button
                                                                        asChild
                                                                        size="sm"
                                                                        className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold"
                                                                    >
                                                                        <Link to={`/dashboard/profile?redirect=${encodeURIComponent(window.location.pathname + '?action=apply')}`}>
                                                                            Complete My Profile & CV Now →
                                                                        </Link>
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        )}

                                                        <div className="text-xs bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 p-3 rounded border border-blue-100 dark:border-blue-900">
                                                            <span className="font-bold">Notice:</span> A 50% commission on your first month's salary applies upon successful placement.
                                                        </div>
                                                        {/* Screening Questions Render */}
                                                        {job.screening_questions && job.screening_questions.length > 0 && (
                                                            <div className="space-y-4 border-b pb-4">
                                                                <h4 className="font-semibold text-sm">Screening Questions</h4>
                                                                {job.screening_questions.map((q: any, i: number) => (
                                                                    <div key={i} className="space-y-2">
                                                                        <Label>
                                                                            {q.question}
                                                                            {q.is_required && <span className="text-red-500 ml-1">*</span>}
                                                                        </Label>
                                                                        {q.type === 'boolean' ? (
                                                                            <div className="flex gap-4">
                                                                                <div className="flex items-center space-x-2">
                                                                                    <input
                                                                                        type="radio"
                                                                                        id={`q${i}_yes`}
                                                                                        name={`q${i}`}
                                                                                        value="Yes"
                                                                                        checked={screeningAnswers[i] === 'Yes'}
                                                                                        onChange={() => setScreeningAnswers(prev => ({ ...prev, [i]: 'Yes' }))}
                                                                                        className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
                                                                                    />
                                                                                    <label htmlFor={`q${i}_yes`} className="text-sm">Yes</label>
                                                                                </div>
                                                                                <div className="flex items-center space-x-2">
                                                                                    <input
                                                                                        type="radio"
                                                                                        id={`q${i}_no`}
                                                                                        name={`q${i}`}
                                                                                        value="No"
                                                                                        checked={screeningAnswers[i] === 'No'}
                                                                                        onChange={() => setScreeningAnswers(prev => ({ ...prev, [i]: 'No' }))}
                                                                                        className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
                                                                                    />
                                                                                    <label htmlFor={`q${i}_no`} className="text-sm">No</label>
                                                                                </div>
                                                                            </div>
                                                                        ) : (
                                                                            <Input
                                                                                value={screeningAnswers[i] || ''}
                                                                                onChange={(e) => setScreeningAnswers(prev => ({ ...prev, [i]: e.target.value }))}
                                                                                placeholder="Your answer..."
                                                                                type={q.type === 'numeric' ? 'number' : 'text'}
                                                                                required={q.is_required}
                                                                            />
                                                                        )}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}

                                                        <div className="space-y-2">
                                                            <Label>Resume/CV</Label>
                                                            <div className="p-3 border rounded-md bg-muted/50 text-sm flex items-center justify-between">
                                                                <span>Using your default digital CV</span>
                                                                <Link to={`/dashboard/profile?tab=resume&redirect=${encodeURIComponent(window.location.pathname + '?action=apply')}`} className="text-primary text-xs hover:underline">
                                                                    Edit CV
                                                                </Link>
                                                            </div>
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label htmlFor="applicant_phone">Contact Phone Number <span className="text-red-500">*</span></Label>
                                                            <Input
                                                                id="applicant_phone"
                                                                type="tel"
                                                                placeholder="e.g. +234 801 234 5678"
                                                                value={phone}
                                                                onChange={(e) => setPhone(e.target.value)}
                                                                required
                                                            />
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label htmlFor="salary">Expected Salary (Optional)</Label>
                                                            <Input
                                                                id="salary"
                                                                type="number"
                                                                placeholder="e.g. 250000"
                                                                value={expectedSalary}
                                                                onChange={(e) => setExpectedSalary(e.target.value)}
                                                            />
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label htmlFor="cover">Cover Letter</Label>
                                                            <Textarea
                                                                id="cover"
                                                                placeholder="Why are you a good fit for this role?"
                                                                className="min-h-[150px]"
                                                                value={coverLetter}
                                                                onChange={(e) => setCoverLetter(e.target.value)}
                                                            />
                                                            <p className="text-xs text-muted-foreground text-right">{coverLetter.length} / 50 characters min</p>
                                                        </div>
                                                    </div>
                                                    <DialogFooter>
                                                        <Button variant="outline" onClick={() => setApplyDialogOpen(false)}>Cancel</Button>
                                                        <Button onClick={handleApply} disabled={applying}>
                                                            {applying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                            Submit Application
                                                        </Button>
                                                    </DialogFooter>
                                                </>
                                            )}
                                        </DialogContent>
                                    </Dialog>
                                )}

                                <Button variant="outline" className="h-12 w-12 p-0 flex-shrink-0" onClick={handleShare}>
                                    <Share2 className="h-5 w-5" />
                                </Button>

                                {/* Report Dialog */}
                                <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Report Job</DialogTitle>
                                            <DialogDescription>
                                                Please select a reason for reporting this job.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 py-4">
                                            <div className="space-y-2">
                                                <Label>Reason</Label>
                                                <select
                                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                    value={reportReason}
                                                    onChange={(e) => setReportReason(e.target.value)}
                                                >
                                                    <option value="">Select a reason</option>
                                                    <option value="scam">Scam / Fraud</option>
                                                    <option value="spam">Spam / Advertising</option>
                                                    <option value="offensive">Offensive Content</option>
                                                    <option value="incorrect">Incorrect Details</option>
                                                    <option value="other">Other</option>
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Description (Optional)</Label>
                                                <Textarea
                                                    value={reportDesc}
                                                    onChange={(e) => setReportDesc(e.target.value)}
                                                    placeholder="Provide more details..."
                                                />
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button variant="outline" onClick={() => setReportDialogOpen(false)}>Cancel</Button>
                                            <Button variant="destructive" onClick={handleReport} disabled={reporting || !reportReason}>
                                                {reporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                Submit Report
                                            </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Job Overview - Column Layout */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 mb-8 border-y border-border/40 py-10">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-primary">
                            <Clock size={18} />
                            <span className="text-muted-foreground text-[10px] uppercase tracking-[0.2em] font-extrabold">Posted On</span>
                        </div>
                        <p className="font-extrabold text-xl tracking-tight">{job.created_at ? format(new Date(job.created_at), 'MMM d, yyyy') : 'N/A'}</p>
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-primary">
                            <MapPin size={18} />
                            <span className="text-muted-foreground text-[10px] uppercase tracking-[0.2em] font-extrabold">Location</span>
                        </div>
                        <p className="font-extrabold text-xl tracking-tight leading-tight">{job.location || 'Remote'}</p>
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-primary">
                            <Briefcase size={18} />
                            <span className="text-muted-foreground text-[10px] uppercase tracking-[0.2em] font-extrabold">Experience</span>
                        </div>
                        <p className="font-extrabold text-xl tracking-tight uppercase">{job.experience_level?.replace('-', ' ') || 'N/A'}</p>
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-primary">
                            <GraduationCap size={18} />
                            <span className="text-muted-foreground text-[10px] uppercase tracking-[0.2em] font-extrabold">Education</span>
                        </div>
                        <p className="font-extrabold text-xl tracking-tight truncate">
                            {job.educationLevels && job.educationLevels.length > 0
                                ? job.educationLevels[0].name
                                : 'Any Degree'}
                        </p>
                    </div>
                </div>

                {/* Main Content Area - Single Column with Margins */}
                <div className="space-y-12 max-w-3xl">
                    <section>
                        <h2 className="text-2xl font-bold mb-6 text-foreground">Job Description</h2>
                        <div className="prose dark:prose-invert max-w-none text-muted-foreground text-lg leading-relaxed" dangerouslySetInnerHTML={{ __html: job.description || '<p>No description provided.</p>' }} />
                    </section>

                    {/* Technical Requirements / Skills */}
                    {job.screening_criteria && (
                        <section className="space-y-6">
                            <h2 className="text-2xl font-bold text-foreground">Technical Requirements</h2>

                            {job.screening_criteria.must_have_skills && job.screening_criteria.must_have_skills.length > 0 && (
                                <div className="space-y-3">
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-2">
                                        <Award size={16} /> Must-Have Skills
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {job.screening_criteria.must_have_skills.map((skill, i) => (
                                            <Badge key={i} variant="secondary" className="px-3 py-1 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {job.screening_criteria.nice_to_have_skills && job.screening_criteria.nice_to_have_skills.length > 0 && (
                                <div className="space-y-3">
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                        <CheckCircle size={16} /> Nice-to-Have Skills
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {job.screening_criteria.nice_to_have_skills.map((skill, i) => (
                                            <Badge key={i} variant="outline" className="px-3 py-1 border-dotted border-muted-foreground/30 text-muted-foreground">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>
                    )}

                    {/* Perks & Benefits Section */}
                    {job.benefits && job.benefits.length > 0 && (
                        <section>
                            <h2 className="text-2xl font-bold mb-6 text-foreground">Perks & Benefits</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {job.benefits.map((benefit, i) => (
                                    <div key={i} className="flex items-start gap-3 p-4 rounded-xl border border-border/40 bg-muted/10 hover:bg-muted/20 transition-colors group">
                                        <div className="mt-1 h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 shrink-0 group-hover:scale-110 transition-transform">
                                            <CheckCircle2 size={16} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-foreground leading-tight">{benefit.name}</p>
                                            <p className="text-xs text-muted-foreground mt-1">Included in this employment package</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {job.requirements && (
                        <section>
                            <h2 className="text-2xl font-bold mb-6 text-foreground">Additional Information</h2>
                            <div className="prose dark:prose-invert max-w-none text-muted-foreground text-lg leading-relaxed" dangerouslySetInnerHTML={{ __html: job.requirements }} />
                        </section>
                    )}

                    {/* Bottom Apply Section (De-carded) */}
                    {!isOwner && (
                        <section className="mt-16 border-t border-border/40 pt-10">
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-8">
                                <div>
                                    <h3 className="font-bold text-2xl mb-2">Ready to apply?</h3>
                                    <p className="text-muted-foreground text-lg">Don't miss out on this opportunity.</p>
                                </div>
                                <div className="flex-shrink-0 w-full sm:w-auto">
                                    {renderApplyButton('lg', 'w-full sm:w-auto px-10 h-12 text-base')}
                                </div>
                            </div>
                        </section>
                    )}
                </div>
            </div>

            {/* Sticky Action Bar */}
            {!isOwner && (
                <AnimatePresence>
                    {showSticky && (
                        <motion.div
                            initial={{ y: 100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 100, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border/60 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] py-4 px-4 h-24 flex items-center"
                        >
                            <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
                                <div className="hidden md:block">
                                    <h4 className="font-bold text-lg truncate max-w-[400px]">{job.title}</h4>
                                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                                        {job.employer?.company_name} • {formatSalary(job.salary_min, job.salary_max)}
                                    </p>
                                </div>
                                <div className="flex-1 md:flex-none flex items-center gap-2">
                                    <Button variant="outline" className="h-11 w-11 p-0 flex-shrink-0" onClick={handleShare} title="Share job flier">
                                        <Share2 className="h-4 w-4" />
                                    </Button>
                                    {renderApplyButton('lg', 'w-full md:min-w-[200px] shadow-lg shadow-primary/20')}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            )}

            {/* Admin / Employer Marketing Flier Dialog */}
            <JobFlierDialog open={isFlierOpen} onOpenChange={setIsFlierOpen} job={job as any} />

            <Footer />
        </BoxedLayout>
    );
};

export default JobDetails;
