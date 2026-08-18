import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import axios from "axios";
import { format } from "date-fns";
import { Loader2, ArrowLeft, Image as ImageIcon, AlertCircle, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { JobFlierGenerator } from "@/components/recruitment/JobFlierGenerator";

// Contexts
import { useAuth } from "@/contexts/AuthContext";
import { useUnsavedChangesContext } from "@/contexts/UnsavedChangesContext";

// Components

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { PillSelector } from "@/components/ui/pill-selector";
import { PopupSelector } from "@/components/ui/popup-selector";
import { QuickAddDialog } from "@/components/recruitment/QuickAddDialog";
import MediaPickerModal from "@/components/media/MediaPickerModal";

// Hooks
import { useJobs } from "@/hooks/useJobs";
import { useMasterData } from "@/hooks/useMasterData";

// Types
import { MediaItem } from "@/types/media";

// ============================================================================
// SCHEMA
// ============================================================================
const formSchema = z.object({
    title: z.string().min(5, "Title must be at least 5 characters"),
    excerpt: z.string().optional(),
    category_ids: z.array(z.string()).min(1, "Please select at least one category"),
    benefit_ids: z.array(z.string()).optional(),
    location: z.string().min(3, "Location is required"),
    city: z.string().optional(),
    state: z.string().optional(),
    job_type: z.string().min(1, "Job type is required"),
    experience_level: z.string().min(1, "Experience level is required"),
    education_level_ids: z.array(z.string()).optional(),
    salary_min: z.string().optional(),
    salary_max: z.string().optional(),
    description: z.string().min(100, "Description must be at least 100 characters for better visibility"),
    must_have_skills: z.string().optional(),
    nice_to_have_skills: z.string().optional(),
    featured_image_id: z.number().optional(),
    screening_questions: z.array(z.object({
        question: z.string().min(1, "Question is required"),
        type: z.enum(["text", "boolean", "numeric"]),
        is_required: z.boolean().default(false),
        ideal_answer: z.string().optional()
    })).optional().default([]),
    expires_at: z.string().optional(),
    is_featured: z.boolean().default(false).optional(),
});

type FormValues = z.infer<typeof formSchema>;

// ============================================================================
// HELPERS
// ============================================================================
const formatImageUrl = (path: string | null | undefined): string => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    if (path.startsWith("/storage")) return path;
    if (path.startsWith("storage/")) return `/${path}`;
    return `/storage/${path}`;
};

// ============================================================================
// COMPONENT
// ============================================================================
const PostJob = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;
    const { user, isAdmin, isStaff } = useAuth();
    const { getJob } = useJobs();
    const { data: masterData, refetch: refetchMasterData } = useMasterData([
        'categories',
        'benefits',
        'employment-types',
        'experience-levels',
        'education-levels',
        'skills'
    ]);

    // State
    const [isLoading, setIsLoading] = useState(false);
    const [isSavingDraft, setIsSavingDraft] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
    const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
    const [quickAddType, setQuickAddType] = useState<'categories' | 'benefits' | 'skills' | null>(null);
    const [loadedJob, setLoadedJob] = useState<any>(null);
    const { setIsDirty } = useUnsavedChangesContext();

    // Stepper State
    const [currentStep, setCurrentStep] = useState(1);
    const totalSteps = isAdmin ? 4 : 3;

    const handleNextStep = async () => {
        let fieldsToValidate: any[] = [];
        if (currentStep === 1) {
            fieldsToValidate = ['title', 'excerpt', 'description'];
        } else if (currentStep === 2) {
            fieldsToValidate = ['category_ids', 'benefit_ids', 'job_type', 'experience_level', 'education_level_ids', 'expires_at', 'salary_min', 'salary_max'];
        } else if (currentStep === 3) {
            fieldsToValidate = ['location', 'city', 'state', 'must_have_skills', 'nice_to_have_skills'];
        }
        
        const isValid = await form.trigger(fieldsToValidate);
        if (isValid) {
            setCurrentStep(prev => Math.min(prev + 1, totalSteps));
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            toast.error("Please fill in all required fields for this step before proceeding.");
        }
    };

    const handlePrevStep = () => {
        setCurrentStep(prev => Math.max(prev - 1, 1));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Form
    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            excerpt: "",
            description: "",
            location: "",
            city: "",
            state: "",
            job_type: "",
            experience_level: "",
            is_featured: false,
            category_ids: [],
            benefit_ids: [],
            education_level_ids: [],
            screening_questions: [],
            salary_min: "",
            salary_max: "",
            must_have_skills: "",
            nice_to_have_skills: "",
            expires_at: "",
        }
    });

    // Sync local form dirty state with global context
    useEffect(() => {
        setIsDirty(form.formState.isDirty);

        // Cleanup on unmount
        return () => setIsDirty(false);
    }, [form.formState.isDirty, setIsDirty]);

    const mustHaveSkills = form.watch("must_have_skills");
    const niceToHaveSkills = form.watch("nice_to_have_skills");

    const mustHaveArray = mustHaveSkills ? mustHaveSkills.split(',').map((s: string) => s.trim()).filter(Boolean) : [];
    const niceToHaveArray = niceToHaveSkills ? niceToHaveSkills.split(',').map((s: string) => s.trim()).filter(Boolean) : [];

    const allSkillsOptions = masterData['skills']?.map((s: any) => ({
        value: s.name,
        label: s.name
    })) || [];

    const filteredMustHaveOptions = allSkillsOptions.filter(
        opt => !niceToHaveArray.includes(opt.value)
    );

    const filteredNiceToHaveOptions = allSkillsOptions.filter(
        opt => !mustHaveArray.includes(opt.value)
    );

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "screening_questions"
    });

    // Load existing job for edit mode
    useEffect(() => {
        const loadJob = async () => {
            if (!isEditMode || !id) return;

            setIsLoading(true);
            try {
                const job = await getJob(id);
                if (job) {
                    setLoadedJob(job);

                    // Parse skills
                    let mustHave = "";
                    let niceHave = "";
                    if (job.screening_criteria) {
                        mustHave = job.screening_criteria.must_have_skills?.join(',') ||
                            job.screening_criteria.skills?.join(',') || "";
                        niceHave = job.screening_criteria.nice_to_have_skills?.join(',') || "";
                    }

                    form.reset({
                        title: job.title || "",
                        excerpt: job.excerpt?.replace(/<[^>]*>/g, '') || "",
                        category_ids: job.categories?.map((c: any) => c.id.toString()) || [],
                        benefit_ids: job.benefits?.map((b: any) => b.id.toString()) || [],
                        location: job.location || "",
                        city: job.city || "",
                        state: job.state || "",
                        job_type: job.job_type || "full-time",
                        experience_level: job.experience_level || "mid",
                        education_level_ids: job.educationLevels?.map((l: any) => l.id.toString()) || [],
                        description: job.description || "",
                        must_have_skills: mustHave,
                        nice_to_have_skills: niceHave,
                        salary_min: job.salary_min?.toString() || "",
                        salary_max: job.salary_max?.toString() || "",
                        screening_questions: job.screening_questions?.map((q: any) => ({
                            ...q,
                            is_required: q.is_required === 1 || q.is_required === '1' || q.is_required === true
                        })) || [],
                        expires_at: job.expires_at ? format(new Date(job.expires_at), 'yyyy-MM-dd') : "",
                        is_featured: !!job.is_featured,
                    });

                    if (job.featured_image_url) {
                        setSelectedMedia({ url: job.featured_image_url } as MediaItem);
                    }
                } else {
                    toast.error("Job not found");
                    navigate(-1);
                }
            } catch (error) {
                console.error("Failed to load job:", error);
                toast.error("Failed to load job data");
            } finally {
                setIsLoading(false);
            }
        };

        loadJob();
    }, [isEditMode, id]);

    // Check for incomplete profile (Exclude Admin/Staff)
    const isProfileIncomplete = user?.role !== 'admin' &&
        user?.role !== 'staff' &&
        user?.account_type === 'company' &&
        user?.onboarding &&
        !user.onboarding.is_complete;

    // Build FormData from form values
    const buildFormData = (values: FormValues, status: 'active' | 'draft'): FormData => {
        const formData = new FormData();

        // Basic fields
        formData.append('title', values.title);
        formData.append('status', status);
        if (values.excerpt) formData.append('excerpt', values.excerpt);
        if (values.description) formData.append('description', values.description);
        if (values.location) formData.append('location', values.location);
        if (values.city) formData.append('city', values.city);
        if (values.state) formData.append('state', values.state);
        if (values.job_type) formData.append('job_type', values.job_type);
        if (values.experience_level) formData.append('experience_level', values.experience_level);
        if (values.expires_at) formData.append('expires_at', values.expires_at);

        // Salary
        if (values.salary_min) formData.append('salary_min', values.salary_min);
        if (values.salary_max) formData.append('salary_max', values.salary_max);

        // Featured (admin only)
        if (values.is_featured !== undefined) {
            formData.append('is_featured', values.is_featured ? '1' : '0');
        }

        // Arrays
        values.category_ids?.forEach((id, i) => formData.append(`category_ids[${i}]`, id));
        values.benefit_ids?.forEach((id, i) => formData.append(`benefit_ids[${i}]`, id));
        values.education_level_ids?.forEach((id, i) => formData.append(`education_level_ids[${i}]`, id));

        // Skills - build screening_criteria
        const mustHave = values.must_have_skills?.split(",").map(s => s.trim()).filter(Boolean) || [];
        const niceHave = values.nice_to_have_skills?.split(",").map(s => s.trim()).filter(Boolean) || [];

        mustHave.forEach((skill, i) => formData.append(`screening_criteria[must_have_skills][${i}]`, skill));
        niceHave.forEach((skill, i) => formData.append(`screening_criteria[nice_to_have_skills][${i}]`, skill));
        [...mustHave, ...niceHave].forEach((skill, i) => formData.append(`screening_criteria[skills][${i}]`, skill));

        // Screening questions
        values.screening_questions?.forEach((q, i) => {
            formData.append(`screening_questions[${i}][question]`, q.question);
            formData.append(`screening_questions[${i}][type]`, q.type);
            formData.append(`screening_questions[${i}][is_required]`, q.is_required ? '1' : '0');
            if (q.ideal_answer) formData.append(`screening_questions[${i}][ideal_answer]`, q.ideal_answer);
        });

        // Featured image
        if (values.featured_image_id) {
            formData.append('featured_image_id', values.featured_image_id.toString());
        }

        // For edit mode
        if (isEditMode && id) {
            formData.append('_method', 'PUT');
        }

        return formData;
    };

    // Submit handler
    const onSubmit = async (values: FormValues, status: 'active' | 'draft' = 'active') => {
        setIsLoading(true);
        setUploadProgress(0);

        try {
            const formData = buildFormData(values, status);

            const config = {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (e: any) => {
                    const percent = Math.round((e.loaded * 100) / e.total);
                    setUploadProgress(percent);
                }
            };

            const url = isEditMode && id ? `/jobs/${id}` : '/jobs';
            const response = await axios.post(url, formData, config);
            const savedJob = response.data?.job;

            // Clear dirty state before transitioning
            setIsDirty(false);

            if (status === 'draft') {
                toast.success(isEditMode ? "Job updated successfully!" : "Job saved as draft!");
                const redirectPath = isAdmin
                    ? "/dashboard/admin/recruitment"
                    : "/dashboard/recruitment/employer/manage";
                navigate(redirectPath);
                return;
            }

            if (savedJob) {
                setLoadedJob(savedJob);
            }

            const successMessage = isEditMode
                ? "Job updated successfully!"
                : "Job posted successfully!";

            toast.success(successMessage);

            if (isAdmin) {
                // Transition to step 4 (Flier Generation)
                setCurrentStep(4);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                const redirectPath = "/dashboard/recruitment/employer/manage";
                navigate(redirectPath);
            }

        } catch (error: any) {
            console.error("Job submission error:", error);
            const message = error.response?.data?.message || error.message || "Failed to save job";
            toast.error(message);
        } finally {
            setIsLoading(false);
            setUploadProgress(0);
        }
    };

    // Save draft handler
    const handleSaveDraft = async () => {
        const title = form.getValues("title");
        if (!title || title.length < 5) {
            toast.error("Title is required (min 5 characters) to save draft");
            form.setFocus("title");
            return;
        }

        setIsSavingDraft(true);
        try {
            await onSubmit(form.getValues(), 'draft');
        } finally {
            setIsSavingDraft(false);
        }
    };

    // Incomplete profile screen
    if (isProfileIncomplete) {
        return (
            <>
                <div className="max-w-3xl mx-auto px-4 py-8 pointer-events-none opacity-50 filter blur-sm h-[80vh] overflow-hidden">
                    <div className="space-y-6">
                        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
                        <div className="h-12 w-full bg-muted rounded animate-pulse" />
                        <div className="h-32 w-full bg-muted rounded animate-pulse" />
                    </div>
                </div>

                <Dialog open={true} onOpenChange={() => navigate(-1)}>
                    <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-red-600">
                                <AlertCircle className="h-5 w-5" />
                                Profile Completion Required
                            </DialogTitle>
                            <DialogDescription className="pt-2">
                                You must complete your organization profile before you can post jobs.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="flex-col sm:flex-col gap-2 mt-4">
                            <Button asChild className="w-full bg-red-600 hover:bg-red-700">
                                <Link to="/dashboard/profile">Complete Profile Now</Link>
                            </Button>
                            <Button variant="ghost" onClick={() => navigate(-1)} className="w-full">
                                Go Back
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </>
        );
    }

    // Loading state
    if (isEditMode && isLoading && !loadedJob) {
        return (
            <>
                <div className="flex items-center justify-center h-[50vh]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </>
        );
    }

    return (
        <>
            <div className="max-w-[1000px] mx-auto p-4 lg:p-6 mb-24">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate(-1)}
                        className="rounded-full hover:bg-muted/50"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <h1 className="text-xl md:text-2xl font-bold tracking-tight text-foreground/90">
                        {isEditMode ? "Edit Job" : "Add New Job"}
                    </h1>
                </div>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit((values) => onSubmit(values, 'active'))}
                        className="space-y-8"
                    >
                        {/* Stepper Header */}
                        <div className="mb-6 p-3 md:p-4 bg-card border rounded-2xl shadow-sm overflow-x-auto no-scrollbar">
                            <div className="flex flex-row justify-between items-center gap-2 md:gap-4 relative min-w-[300px]">
                                <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -z-10 rounded-full" />
                                <div 
                                    className="absolute top-1/2 left-0 h-1 bg-primary -z-10 transition-all duration-500 rounded-full" 
                                    style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }} 
                                />
                                {[
                                    { step: 1, title: 'Basics', desc: 'Title & Summary' },
                                    { step: 2, title: 'Details', desc: 'Type & Compensation' },
                                    { step: 3, title: 'Requirements', desc: 'Location & Screening' },
                                    { step: 4, title: 'Flier', desc: 'Generate & Share' }
                                ].map((s) => (
                                    <div key={s.step} className="flex flex-col md:flex-row items-center gap-1 md:gap-3 bg-card px-1 md:pr-4">
                                        <div className={`w-6 h-6 md:w-8 md:h-8 rounded-full flex shrink-0 items-center justify-center text-xs md:text-sm font-bold border-2 transition-all duration-300 ${currentStep === s.step ? 'bg-primary text-primary-foreground border-primary scale-110 shadow-lg shadow-primary/30' : currentStep > s.step ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-muted-foreground/30'}`}>
                                            {currentStep > s.step ? <CheckCircle2 className="w-3 h-3 md:w-4 md:h-4" /> : s.step}
                                        </div>
                                        <div className="text-center md:text-left">
                                            <div className={`text-[10px] md:text-xs font-bold ${currentStep === s.step ? 'text-foreground' : 'text-muted-foreground'}`}>{s.title}</div>
                                            <div className="text-[10px] text-muted-foreground hidden md:block leading-tight">{s.desc}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Step 1 */}
                        <div className={currentStep === 1 ? "space-y-12 animate-in fade-in slide-in-from-right-4 duration-500" : "hidden"}>
                        {/* Title & Excerpt */}
                        <div className="space-y-6">
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <Input
                                                placeholder="Add title"
                                                className="text-2xl md:text-3xl font-bold h-auto px-0 bg-transparent border-0 border-b border-border/40 rounded-none focus-visible:ring-0 focus-visible:border-primary placeholder:text-muted-foreground/40"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="text-xs text-muted-foreground bg-muted/30 inline-block px-2 py-1 rounded">
                                Permalink: <span className="underline decoration-dotted ml-1 text-primary/80">
                                    /jobs/{loadedJob?.slug || (form.watch('title') ? form.watch('title').toLowerCase().replace(/\s+/g, '-') : '...')}
                                </span>
                            </div>

                            <FormField
                                control={form.control}
                                name="excerpt"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-muted-foreground font-medium">Excerpt (Short Summary)</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Briefly describe the role..."
                                                className="resize-none h-24 bg-muted/10 border-border/50"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {/* Description */}
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-lg font-semibold">Job Description <span className="text-red-500">*</span></FormLabel>
                                    <FormControl>
                                        <RichTextEditor
                                            value={field.value}
                                            onChange={field.onChange}
                                            placeholder="Write a detailed description..."
                                            className="min-h-[400px]"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Featured Image */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold border-b pb-2">Featured Image</h3>
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="flex-1">
                                    <div className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg bg-muted/10 overflow-hidden relative">
                                        {selectedMedia ? (
                                            <div className="relative w-full h-full group">
                                                <img
                                                    src={formatImageUrl(selectedMedia.url)}
                                                    alt="Preview"
                                                    className="w-full h-full object-cover"
                                                />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                                    <Button
                                                        type="button"
                                                        variant="secondary"
                                                        size="sm"
                                                        onClick={() => setIsMediaPickerOpen(true)}
                                                    >
                                                        Change
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="destructive"
                                                        size="sm"
                                                        onClick={() => {
                                                            form.setValue('featured_image_id', undefined);
                                                            setSelectedMedia(null);
                                                        }}
                                                    >
                                                        Remove
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center text-center p-4">
                                                <ImageIcon className="w-10 h-10 mb-3 text-muted-foreground" />
                                                <p className="mb-4 text-sm text-muted-foreground">Select a featured image</p>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => setIsMediaPickerOpen(true)}
                                                >
                                                    Select from Media Library
                                                </Button>
                                            </div>
                                        )}

                                        {uploadProgress > 0 && uploadProgress < 100 && (
                                            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center z-50 rounded-lg">
                                                <div className="w-2/3 space-y-2">
                                                    <Progress value={uploadProgress} className="h-2" />
                                                    <p className="text-xs text-center text-muted-foreground">
                                                        Uploading {uploadProgress}%...
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        </div>

                        {/* Step 2 */}
                        <div className={currentStep === 2 ? "space-y-12 animate-in fade-in slide-in-from-right-4 duration-500" : "hidden"}>
                            {/* Job Details */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold border-b pb-2">Job Details</h3>

                            {/* Admin: Featured Toggle */}
                            {isAdmin && (
                                <FormField
                                    control={form.control}
                                    name="is_featured"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 bg-gold/10 border-gold/40">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                            <div className="space-y-1 leading-none">
                                                <FormLabel className="text-base font-semibold text-gold-dark">
                                                    Featured Job
                                                </FormLabel>
                                                <FormDescription>
                                                    This job will be pinned to the top of lists.
                                                </FormDescription>
                                            </div>
                                        </FormItem>
                                    )}
                                />
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                {/* Categories */}
                                <FormField
                                    control={form.control}
                                    name="category_ids"
                                    render={({ field }) => (
                                        <FormItem className="col-span-full">
                                            <div className="flex items-center justify-between">
                                                <FormLabel>Job Categories <span className="text-red-500">*</span></FormLabel>
                                                {isAdmin && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 px-2 text-xs"
                                                        onClick={() => setQuickAddType('categories')}
                                                    >
                                                        <Plus className="h-3 w-3 mr-1" /> Add New
                                                    </Button>
                                                )}
                                            </div>
                                            <FormControl>
                                                <PopupSelector
                                                    multi={true}
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                    title="Select Job Categories"
                                                    placeholder="Choose categories..."
                                                    options={masterData['categories']?.map((cat: any) => ({
                                                        value: cat.id.toString(),
                                                        label: cat.name
                                                    })) || []}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Benefits */}
                                <FormField
                                    control={form.control}
                                    name="benefit_ids"
                                    render={({ field }) => (
                                        <FormItem className="col-span-full">
                                            <div className="flex items-center justify-between">
                                                <FormLabel>Extra Benefits</FormLabel>
                                                {isAdmin && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 px-2 text-xs"
                                                        onClick={() => setQuickAddType('benefits')}
                                                    >
                                                        <Plus className="h-3 w-3 mr-1" /> Add New
                                                    </Button>
                                                )}
                                            </div>
                                            <FormControl>
                                                <PopupSelector
                                                    multi={true}
                                                    value={field.value || []}
                                                    onChange={field.onChange}
                                                    title="Select Benefits"
                                                    placeholder="Choose benefits..."
                                                    options={masterData['benefits']?.map((b: any) => ({
                                                        value: b.id.toString(),
                                                        label: b.name
                                                    })) || []}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Job Type */}
                                <FormField
                                    control={form.control}
                                    name="job_type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Type <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <PillSelector
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                    options={masterData['employment-types']?.map((t: any) => ({
                                                        value: t.slug,
                                                        label: t.name
                                                    })) || []}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Experience Level */}
                                <FormField
                                    control={form.control}
                                    name="experience_level"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Experience Level <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <PillSelector
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                    options={masterData['experience-levels']?.map((l: any) => ({
                                                        value: l.slug,
                                                        label: l.name
                                                    })) || []}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Education Level */}
                                <FormField
                                    control={form.control}
                                    name="education_level_ids"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Education Level</FormLabel>
                                            <FormControl>
                                                <PopupSelector
                                                    multi={true}
                                                    value={field.value || []}
                                                    onChange={field.onChange}
                                                    title="Select Education Levels"
                                                    placeholder="Choose education levels..."
                                                    options={masterData['education-levels']?.map((l: any) => ({
                                                        value: l.id.toString(),
                                                        label: l.name
                                                    })) || []}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Expiration Date */}
                                <FormField
                                    control={form.control}
                                    name="expires_at"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Application Deadline (Optional)</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="date"
                                                    className="bg-muted/10"
                                                    {...field}
                                                    min={format(new Date(), 'yyyy-MM-dd')}
                                                />
                                            </FormControl>
                                            <FormDescription className="text-xs">
                                                Leave empty if there is no specific application deadline.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            {/* Salary Range */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="salary_min"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Minimum Salary</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="e.g. 50000" {...field} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="salary_max"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Maximum Salary</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="e.g. 80000" {...field} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        </div>

                        {/* Step 3 */}
                        <div className={currentStep === 3 ? "space-y-12 animate-in fade-in slide-in-from-right-4 duration-500" : "hidden"}>
                            {/* Location */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold border-b pb-2">Location</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormField
                                    control={form.control}
                                    name="location"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Location / Country <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Remote, Nigeria, USA" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="city"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>City (Optional)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Lagos" {...field} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="state"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>State (Optional)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Lagos State" {...field} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Skills */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold border-b pb-2">Required Skills</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="must_have_skills"
                                    render={({ field }) => (
                                        <FormItem>
                                            <div className="flex items-center justify-between">
                                                <FormLabel>Must-Have Skills</FormLabel>
                                                {isAdmin && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 px-2 text-xs"
                                                        onClick={() => setQuickAddType('skills')}
                                                    >
                                                        <Plus className="h-3 w-3 mr-1" /> Add New
                                                    </Button>
                                                )}
                                            </div>
                                            <FormControl>
                                                <PopupSelector
                                                    multi={true}
                                                    value={field.value ? field.value.split(',').map((s: string) => s.trim()).filter(Boolean) : []}
                                                    onChange={(val: string[]) => field.onChange(val.join(', '))}
                                                    title="Select Must-Have Skills"
                                                    placeholder="Choose required skills..."
                                                    options={filteredMustHaveOptions}
                                                />
                                            </FormControl>
                                            <FormDescription className="text-xs">
                                                Skills that are absolutely required
                                            </FormDescription>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="nice_to_have_skills"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nice-to-Have Skills</FormLabel>
                                            <FormControl>
                                                <PopupSelector
                                                    multi={true}
                                                    value={field.value ? field.value.split(',').map((s: string) => s.trim()).filter(Boolean) : []}
                                                    onChange={(val: string[]) => field.onChange(val.join(', '))}
                                                    title="Select Nice-to-Have Skills"
                                                    placeholder="Choose preferred skills..."
                                                    options={filteredNiceToHaveOptions}
                                                />
                                            </FormControl>
                                            <FormDescription className="text-xs">
                                                Skills that are preferred but not required
                                            </FormDescription>
                                        </FormItem>
                                    )}
                                />
                            </div>
                            </div>

                        {/* Screening Questions */}
                        <div className="space-y-6 pt-8 border-t">
                            <div className="flex items-center justify-between border-b pb-2">
                                <div>
                                    <h3 className="text-lg font-semibold">Screening Questions</h3>
                                    <p className="text-xs text-muted-foreground">Questions are saved when you Save Draft or Publish</p>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => append({ question: "", type: "text", is_required: false })}
                                >
                                    <Plus className="h-4 w-4 mr-1" /> Add Question
                                </Button>
                            </div>

                            <div className="space-y-4">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="p-4 border rounded-lg bg-muted/5 space-y-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <FormField
                                                control={form.control}
                                                name={`screening_questions.${index}.question`}
                                                render={({ field }) => (
                                                    <FormItem className="flex-1">
                                                        <FormLabel>Question {index + 1}</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="Enter your question" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="mt-6 text-destructive hover:text-destructive"
                                                onClick={() => remove(index)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name={`screening_questions.${index}.type`}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Answer Type</FormLabel>
                                                        <FormControl>
                                                            <PillSelector
                                                                value={field.value}
                                                                onChange={field.onChange}
                                                                options={[
                                                                    { value: "text", label: "Text" },
                                                                    { value: "boolean", label: "Yes/No" },
                                                                    { value: "numeric", label: "Number" },
                                                                ]}
                                                            />
                                                        </FormControl>
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField
                                                control={form.control}
                                                name={`screening_questions.${index}.ideal_answer`}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Ideal Answer (Optional)</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="For reference only" {...field} />
                                                        </FormControl>
                                                    </FormItem>
                                                )}
                                            />
                                        </div>

                                        <FormField
                                            control={form.control}
                                            name={`screening_questions.${index}.is_required`}
                                            render={({ field }) => (
                                                <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                                                    <FormControl>
                                                        <Checkbox
                                                            checked={field.value}
                                                            onCheckedChange={field.onChange}
                                                        />
                                                    </FormControl>
                                                    <FormLabel className="text-sm font-normal">
                                                        Required to answer
                                                    </FormLabel>
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                ))}

                                {fields.length === 0 && (
                                    <div className="text-center py-8 border-2 border-dashed rounded-lg text-muted-foreground">
                                        <p>No screening questions added.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        </div>

                        {/* Step 4 */}
                        <div className={currentStep === 4 ? "space-y-8 animate-in fade-in slide-in-from-right-4 duration-500" : "hidden"}>
                            {!isAdmin && !isStaff && loadedJob?.status === 'pending' && (
                                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3">
                                    <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="text-sm font-semibold text-amber-500 text-left">Submission Received!</h4>
                                        <p className="text-xs text-muted-foreground mt-1 text-left">
                                            Your job post has been successfully submitted and is now <span className="font-semibold text-foreground">pending review</span>.
                                            Our team will moderate it shortly. Meanwhile, you can generate, customize, and download your promotional fliers below.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {currentStep === 4 && (
                                <JobFlierGenerator
                                    key={`flier-gen-${form.getValues("title")}-${(form.getValues("description") || '').length}-${(form.getValues("excerpt") || '').length}`}
                                    job={{
                                        id: loadedJob?.id || 'temp',
                                        title: form.getValues("title") || loadedJob?.title || "Job Opportunity",
                                        excerpt: form.getValues("excerpt") || loadedJob?.excerpt || "",
                                        location: form.getValues("location") || (form.getValues("city") ? `${form.getValues("city")}${form.getValues("state") ? `, ${form.getValues("state")}` : ''}` : '') || loadedJob?.location || "Remote / Hybrid",
                                        city: form.getValues("city") || loadedJob?.city,
                                        state: form.getValues("state") || loadedJob?.state,
                                        job_type: form.getValues("job_type") || loadedJob?.job_type || "Full Time",
                                        experience_level: form.getValues("experience_level") || loadedJob?.experience_level || "Experienced",
                                        salary_min: form.getValues("salary_min") || loadedJob?.salary_min,
                                        salary_max: form.getValues("salary_max") || loadedJob?.salary_max,
                                        salary_negotiable: loadedJob?.salary_negotiable,
                                        benefits: (form.getValues("benefit_ids") || [])
                                            .map((id: string) => masterData?.['benefits']?.find((b: any) => b.id.toString() === id.toString())?.name)
                                            .filter(Boolean).length > 0
                                            ? (form.getValues("benefit_ids") || [])
                                                .map((id: string) => masterData?.['benefits']?.find((b: any) => b.id.toString() === id.toString())?.name)
                                                .filter(Boolean)
                                            : loadedJob?.benefits?.map((b: any) => b.name) || [],
                                        description: form.getValues("description") || loadedJob?.description || "",
                                        requirements: form.getValues("description") || loadedJob?.description || "",
                                        skills: form.getValues("must_have_skills") || loadedJob?.must_have_skills || "",
                                        featured_image_url: selectedMedia?.url || loadedJob?.featured_image_url || loadedJob?.featured_image || '',
                                        identifier: loadedJob?.slug || loadedJob?.id || 'temp',
                                        employer: {
                                            company_name: (user as any)?.employer?.company_name || user?.name || 'A27 Global Services',
                                            logo_url: (user as any)?.employer?.logo_url || user?.avatar || '',
                                            email: user?.email || 'careers@a27.ng',
                                            phone: (user as any)?.employer?.phone || (user as any)?.profile?.phone || ''
                                        }
                                    }}
                                />
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 md:sticky bottom-0 bg-background md:bg-background/95 md:backdrop-blur py-4 border-t z-10 mt-12 pb-safe">
                            <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                                <span>Status: Draft</span>
                            </div>
                            
                            <div className="flex flex-wrap md:flex-nowrap items-center justify-center md:justify-end gap-3 w-full md:w-auto">
                                {currentStep > 1 && (
                                    <Button
                                        variant="outline"
                                        size="lg"
                                        type="button"
                                        onClick={handlePrevStep}
                                        disabled={isLoading || isSavingDraft}
                                    >
                                        <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                                    </Button>
                                )}
                                
                                {currentStep < 4 && (
                                    <Button
                                        variant="outline"
                                        size="lg"
                                        type="button"
                                        onClick={handleSaveDraft}
                                        disabled={isLoading || isSavingDraft}
                                    >
                                        {isSavingDraft && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Save Draft
                                    </Button>
                                )}
                                
                                {currentStep < 3 ? (
                                    <Button
                                        type="button"
                                        size="lg"
                                        onClick={handleNextStep}
                                        className="min-w-[120px]"
                                    >
                                        Next Step
                                    </Button>
                                ) : currentStep === 3 ? (
                                    <Button
                                        type="submit"
                                        size="lg"
                                        disabled={isLoading || isSavingDraft}
                                        className="min-w-[120px] bg-green-600 hover:bg-green-700 text-white"
                                    >
                                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        {isEditMode
                                            ? (loadedJob?.status === 'draft' ? "Publish Job" : "Update Job")
                                            : "Publish Job"}
                                    </Button>
                                ) : (
                                    <Button
                                        type="button"
                                        size="lg"
                                        onClick={() => {
                                            const redirectPath = isAdmin
                                                ? "/dashboard/admin/recruitment"
                                                : "/dashboard/recruitment/employer/manage";
                                            navigate(redirectPath);
                                        }}
                                        className="min-w-[120px] bg-blue-600 hover:bg-blue-700 text-white"
                                    >
                                        Finish
                                    </Button>
                                )}
                            </div>
                        </div>
                    </form>
                </Form>
            </div>

            {/* Quick Add Dialog (Admin only) */}
            {isAdmin && (
                <QuickAddDialog
                    open={quickAddType !== null}
                    onOpenChange={(open) => !open && setQuickAddType(null)}
                    type={quickAddType || 'categories'}
                    title={quickAddType === 'categories' ? 'Add New Category' : (quickAddType === 'skills' ? 'Add New Skill' : 'Add New Benefit')}
                    description={quickAddType === 'categories'
                        ? 'Create a new job category.'
                        : (quickAddType === 'skills' ? 'Create a new standardized skill.' : 'Create a new job benefit.')}
                    onSuccess={(newItem) => {
                        refetchMasterData();
                        if (quickAddType === 'categories') {
                            const current = form.getValues('category_ids') || [];
                            form.setValue('category_ids', [...current, newItem.id.toString()]);
                        } else if (quickAddType === 'benefits') {
                            const current = form.getValues('benefit_ids') || [];
                            form.setValue('benefit_ids', [...current, newItem.id.toString()]);
                        } else if (quickAddType === 'skills') {
                            // Skills are strings in this form, comma separated
                            const current = form.getValues('must_have_skills');
                            const skillsArray = current ? current.split(',').map((s: string) => s.trim()) : [];
                            if (!skillsArray.includes(newItem.name)) {
                                form.setValue('must_have_skills', [...skillsArray, newItem.name].join(', '));
                            }
                        }
                    }}
                />
            )}

            {/* Media Picker Modal */}
            <MediaPickerModal
                open={isMediaPickerOpen}
                onOpenChange={setIsMediaPickerOpen}
                accept="images"
                showOnlyMine={!isAdmin && !isStaff}
                onSelect={(media) => {
                    const selected = Array.isArray(media) ? media[0] : media;
                    if (selected) {
                        setSelectedMedia(selected);
                        form.setValue('featured_image_id', selected.id);
                        setIsMediaPickerOpen(false);
                        toast.success("Image selected");
                    }
                }}
            />
        </>
    );
};

export default PostJob;
