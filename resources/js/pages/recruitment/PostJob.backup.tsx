import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import axios from "axios";
import { format } from "date-fns";
import { Loader2, ArrowLeft, Image as ImageIcon, AlertCircle, Plus, Trash2, Heading2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import MediaPickerModal from "@/components/media/MediaPickerModal";
import { MediaItem } from "@/types/media";

const formatImageUrl = (path: string | null | undefined) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    return `/storage/${path}`;
};

import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { toast } from "sonner";

import { useJobs } from "@/hooks/useJobs";
import { useMasterData } from "@/hooks/useMasterData";


// Pill Selector Component
import { PillSelector } from "@/components/ui/pill-selector";
import { QuickAddDialog } from "@/components/recruitment/QuickAddDialog";

// Schema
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
    description: z.string().min(10, "Description must be at least 10 characters"),
    requirements: z.string().optional(),
    // package: z.string().default("standard"),
    must_have_skills: z.string().optional(),
    nice_to_have_skills: z.string().optional(),
    featured_image: z.any().optional(),
    featured_image_id: z.number().optional(),
    screening_questions: z.array(z.object({
        question: z.string().min(1, "Question is required"), // Relaxed min length
        type: z.enum(["text", "boolean", "numeric"]),
        is_required: z.boolean().default(false),
        ideal_answer: z.string().optional()
    })).optional().default([]),
    expires_at: z.string().optional(),
    is_featured: z.boolean().default(false).optional(),
});



import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useFormPersistence } from "@/hooks/useFormPersistence";

// ... existing imports

const PostJob = () => {
    // ... existing setup
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [loadedJob, setLoadedJob] = useState<any>(null);
    const { getJob } = useJobs();

    // Missing States
    const { data: masterData, refetch: refetchMasterData } = useMasterData();
    const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
    const [quickAddType, setQuickAddType] = useState<'categories' | 'benefits' | 'skills' | null>(null);

    // ... existing hooks

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            location: "",
            job_type: "full-time",
            experience_level: "mid",
            is_featured: false,
            category_ids: [],
            screening_questions: []
        }
    });

    // Auto-Save Logic
    const { clearDraft } = useFormPersistence(`post_job_${id || 'new'}`, form);

    // Navigation Guard is initialized after onSubmit is defined


    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "screening_questions"
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (isEditMode && id) {
                    setIsLoading(true);
                    console.log("Fetching job for edit:", id);
                    const job = await getJob(id);
                    console.log("Job data received:", job);
                    if (job) {
                        setLoadedJob(job);

                        // Handle legacy skills structure
                        let mustHave = "";
                        let niceHave = "";

                        if (job.screening_criteria) {
                            if (job.screening_criteria.must_have_skills) {
                                mustHave = job.screening_criteria.must_have_skills.join(',');
                            } else if (job.screening_criteria.skills) {
                                // Fallback: Assume all legacy skills are Must Have
                                mustHave = job.screening_criteria.skills.join(',');
                            }

                            if (job.screening_criteria.nice_to_have_skills) {
                                niceHave = job.screening_criteria.nice_to_have_skills.join(',');
                            }
                        } else if (job.skills) {
                            // Legacy column fallback (should correspond to restructuring)
                            mustHave = job.skills;
                        }

                        form.reset({
                            title: job.title,
                            excerpt: job.excerpt ? job.excerpt.replace(/<[^>]*>/g, '') : "",
                            category_ids: job.categories?.map((c: any) => c.id.toString()) || [],
                            benefit_ids: job.benefits?.map((b: any) => b.id.toString()) || [],
                            location: job.location,
                            city: job.city || "",
                            state: job.state || "",
                            job_type: job.job_type as any,
                            experience_level: job.experience_level as any,
                            education_level_ids: job.educationLevels?.map((l: any) => l.id.toString()) || (job as any).education_levels?.map((l: any) => l.id.toString()) || [],
                            description: job.description,
                            // package: job.package as any || "basic",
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
                        if (job.featured_image) {
                            setSelectedMedia({ url: job.featured_image } as any);
                        }
                    } else {
                        console.error("No job data returned for ID:", id);
                        toast.error("Job not found");
                    }
                    setIsLoading(false);
                }
            } catch (error) {
                console.error("Failed to load form data", error);
                toast.error("Failed to load job data");
                setIsLoading(false);
            }
        };
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isEditMode, id]);

    // Check for incomplete profile - moved here to satisfy Rules of Hooks
    const isProfileIncomplete = user?.role !== 'admin' && user?.account_type === 'company' && user?.onboarding && !user.onboarding.is_complete;

    if (isProfileIncomplete) {
        return (
            <DashboardLayout>
                <div className="max-w-3xl mx-auto px-4 py-8 pointer-events-none opacity-50 filter blur-sm h-[80vh] overflow-hidden">
                    {/* Render a dummy/disabled view behind the dialog */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <Heading2 className="h-8 w-48 bg-muted rounded animate-pulse" />
                        </div>
                        <div className="grid gap-6">
                            <div className="h-12 w-full bg-muted rounded animate-pulse" />
                            <div className="h-32 w-full bg-muted rounded animate-pulse" />
                        </div>
                    </div>
                </div>

                <Dialog open={true} onOpenChange={() => navigate(-1)}>
                    <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-red-600">
                                <AlertCircle className="h-5 w-5" />
                                Profile Completion Required
                            </DialogTitle>
                            <DialogDescription className="pt-2">
                                You must complete your organization profile before you can post jobs. This includes your company description, location, and contact details.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="flex-col sm:flex-col gap-2 mt-4">
                            <Button asChild className="w-full bg-red-600 hover:bg-red-700">
                                <Link to="/dashboard/recruitment/employer/profile">Complete Profile Now</Link>
                            </Button>
                            <Button variant="ghost" onClick={() => navigate(-1)} className="w-full">
                                Go Back
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </DashboardLayout>
        );
    }



    const onSubmit = async (values: z.infer<typeof formSchema>, status: 'active' | 'draft' = 'active') => {
        setIsLoading(true);
        setUploadProgress(0);
        try {
            // Prepare Screening Criteria properly
            const mustHave = values.must_have_skills ? values.must_have_skills.split(",").map(s => s.trim()).filter(Boolean) : [];
            const niceHave = values.nice_to_have_skills ? values.nice_to_have_skills.split(",").map(s => s.trim()).filter(Boolean) : [];

            // Combine for legacy 'skills' support if needed by other components, but rely on detailed fields
            const allSkills = [...mustHave, ...niceHave];

            const formData = new FormData();

            // Append basic fields
            Object.keys(values).forEach(key => {
                const val = values[key as keyof typeof values];
                if (key === 'screening_criteria' || key === 'featured_image' || key === 'category_ids' || key === 'benefit_ids' || key === 'education_level_ids' || key === 'screening_questions' || key === 'must_have_skills' || key === 'nice_to_have_skills') return;
                // if (key === 'package') return; // Explicitly ignore package if it still exists in z object
                if (val !== undefined && val !== null) {
                    formData.append(key, val.toString());
                }
            });

            if (values.category_ids) {
                values.category_ids.forEach((id, index) => {
                    formData.append(`category_ids[${index}]`, id);
                });
            }

            if (values.benefit_ids && values.benefit_ids.length > 0) {
                values.benefit_ids.forEach((id, index) => {
                    formData.append(`benefit_ids[${index}]`, id);
                });
            }
            if (values.salary_min) formData.append('salary_min', parseFloat(values.salary_min).toString());
            if (values.salary_max) formData.append('salary_max', parseFloat(values.salary_max).toString());

            if (values.education_level_ids && values.education_level_ids.length > 0) {
                values.education_level_ids.forEach((id, index) => {
                    formData.append(`education_level_ids[${index}]`, id);
                });
            }

            // Append structured screening criteria
            if (mustHave.length > 0) {
                mustHave.forEach((skill, index) => {
                    formData.append(`screening_criteria[must_have_skills][${index}]`, skill);
                });
            }
            if (niceHave.length > 0) {
                niceHave.forEach((skill, index) => {
                    formData.append(`screening_criteria[nice_to_have_skills][${index}]`, skill);
                });
            }

            // Allow legacy 'skills' array for backward compatibility
            if (allSkills.length > 0) {
                allSkills.forEach((skill, index) => {
                    formData.append(`screening_criteria[skills][${index}]`, skill);
                });
            }

            if (values.screening_questions && values.screening_questions.length > 0) {
                values.screening_questions.forEach((q, index) => {
                    formData.append(`screening_questions[${index}][question]`, q.question);
                    formData.append(`screening_questions[${index}][type]`, q.type);
                    formData.append(`screening_questions[${index}][is_required]`, q.is_required ? '1' : '0');
                    if (q.ideal_answer) formData.append(`screening_questions[${index}][ideal_answer]`, q.ideal_answer);
                });
            }

            if (values.is_featured !== undefined) {
                formData.append('is_featured', values.is_featured ? '1' : '0');
            }

            if (values.featured_image instanceof File) {
                formData.append('featured_image', values.featured_image);
            } else if (values.featured_image_id) {
                formData.append('featured_image_id', values.featured_image_id.toString());
            }

            if (isEditMode && id) {
                formData.append('_method', 'PUT');
            } else {
                formData.append('status', status);
            }

            const config = {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (progressEvent: any) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    console.log('Upload Progress:', percentCompleted);
                    setUploadProgress(percentCompleted);
                }
            };

            // Determine redirect path based on user role
            const redirectPath = user?.role === 'admin'
                ? "/dashboard/admin/jobs"
                : "/dashboard/recruitment/employer/manage";

            if (isEditMode && id) {
                console.log('Axios BaseURL:', axios.defaults.baseURL);
                const result = await axios.post(`/jobs/${id}`, formData, config);
                if (result.status === 200 || result.data.success) {
                    toast.success("Job updated successfully!");
                    clearDraft();
                    navigate(redirectPath);
                }
            } else {
                console.log('Axios BaseURL:', axios.defaults.baseURL);
                await axios.post("/jobs", formData, config);
                toast.success(status === 'draft' ? "Job saved as draft!" : "Job posted successfully!");
                clearDraft();
                navigate(redirectPath);
            }

        } catch (error: any) {
            console.error("Post job error", error);
            const msg = error.response?.data?.message || error.message || "Failed to save job";
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveDraft = async () => {
        const title = form.getValues("title");
        if (!title || title.length < 5) {
            form.setError("title", { message: "Title is required (min 5 chars) to save draft" });
            return;
        }

        // Bypass validation by taking current values directly
        const values = form.getValues();
        await onSubmit(values, 'draft');
    };

    // Navigation Guard - protects against browser refresh/close
    useUnsavedChanges({
        isDirty: form.formState.isDirty,
        onSaveDraft: handleSaveDraft
    });

    return (
        <DashboardLayout>
            <div className="max-w-[1000px] mx-auto p-4 lg:p-6 mb-24">
                <div className="flex items-center gap-4 mb-8">
                    <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full hover:bg-muted/50">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-xl md:text-2xl font-bold tracking-tight text-foreground/90">{isEditMode ? "Edit Job" : "Add New Job"}</h1>
                    </div>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit((values) => onSubmit(values, 'active'), (errors) => console.error("Form Validation Errors:", errors))} className="space-y-12">

                        {/* Basic Info */}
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
                                    https://a27-unified.com/jobs/{loadedJob?.slug || (form.watch('title') ? form.watch('title').toLowerCase().replace(/\s+/g, '-') : '...')}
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
                                                placeholder="Briefly describe the role for search results and lists..."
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
                        {/* Description */}
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="sr-only">Description</FormLabel>
                                    <FormControl>
                                        <RichTextEditor
                                            value={field.value}
                                            onChange={field.onChange}
                                            placeholder="Write a detailed description, responsibilities, and requirements here..."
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
                                <FormField
                                    control={form.control}
                                    name="featured_image"
                                    render={({ field: { value, onChange } }) => (
                                        <FormItem className="flex-1 relative">
                                            <FormControl>
                                                <div className="flex items-center justify-center w-full">
                                                    <div className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg bg-muted/10 overflow-hidden relative">
                                                        {selectedMedia ? (
                                                            <div className="relative w-full h-full group">
                                                                <img
                                                                    src={formatImageUrl(selectedMedia.url)}
                                                                    alt="Preview"
                                                                    className="w-full h-full object-cover"
                                                                />
                                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                                    <Button
                                                                        type="button"
                                                                        variant="secondary"
                                                                        size="sm"
                                                                        onClick={() => setIsMediaPickerOpen(true)}
                                                                    >
                                                                        Change Image
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="flex flex-col items-center justify-center text-center p-4">
                                                                <ImageIcon className="w-10 h-10 mb-3 text-muted-foreground" />
                                                                <p className="mb-4 text-sm text-muted-foreground">Select a featured image for this job</p>
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    onClick={() => setIsMediaPickerOpen(true)}
                                                                >
                                                                    Select from Media Library
                                                                </Button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                            {uploadProgress > 0 && (
                                                <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center z-50 rounded-lg backdrop-blur-sm border">
                                                    <div className="w-2/3 space-y-2">
                                                        <Progress value={uploadProgress} className="h-2" />
                                                        <p className="text-xs text-center text-muted-foreground font-medium">
                                                            {uploadProgress < 100 ? `Uploading ${uploadProgress}%...` : 'Processing...'}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </FormItem>
                                    )}
                                />

                                {selectedMedia && (
                                    <div className="flex justify-center mt-2">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="text-destructive hover:text-destructive gap-1"
                                            onClick={() => {
                                                form.setValue('featured_image', undefined);
                                                form.setValue('featured_image_id', undefined);
                                                setSelectedMedia(null);
                                            }}
                                        >
                                            <Trash2 size={14} />
                                            Remove Image
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Job Details */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold border-b pb-2">Job Details</h3>

                            {/* Admin: Featured Toggle */}
                            {user?.role === 'admin' && (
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
                                                    This job will be pinned to the top of lists and the homepage slider.
                                                </FormDescription>
                                            </div>
                                        </FormItem>
                                    )}
                                />
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="category_ids"
                                    render={({ field }) => (
                                        <FormItem className="col-span-full">
                                            <div className="flex items-center justify-between">
                                                <FormLabel>Job Categories</FormLabel>
                                                {user?.role === 'admin' && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 px-2 text-xs text-muted-foreground hover:text-primary"
                                                        onClick={() => setQuickAddType('categories')}
                                                    >
                                                        <Plus className="h-3 w-3 mr-1" /> Add New
                                                    </Button>
                                                )}
                                            </div>
                                            <FormControl>
                                                <PillSelector
                                                    multi={true}
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                    options={masterData['categories']?.map((cat: any) => ({
                                                        value: cat.id.toString(),
                                                        label: cat.name
                                                    })) || []}
                                                />
                                            </FormControl>
                                            <FormDescription className="text-xs text-primary font-medium">Select all that apply. Click to select.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="benefit_ids"
                                    render={({ field }) => (
                                        <FormItem className="col-span-full">
                                            <div className="flex items-center justify-between">
                                                <FormLabel>Extra Benefits</FormLabel>
                                                {user?.role === 'admin' && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 px-2 text-xs text-muted-foreground hover:text-primary"
                                                        onClick={() => setQuickAddType('benefits')}
                                                    >
                                                        <Plus className="h-3 w-3 mr-1" /> Add New
                                                    </Button>
                                                )}
                                            </div>
                                            <FormControl>
                                                <PillSelector
                                                    multi={true}
                                                    value={field.value || []}
                                                    onChange={field.onChange}
                                                    options={masterData['benefits']?.map((b: any) => ({
                                                        value: b.id.toString(),
                                                        label: b.name
                                                    })) || []}
                                                />
                                            </FormControl>
                                            <FormDescription className="text-xs text-primary font-medium">Select any additional benefits offered. Click to select.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="job_type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Type</FormLabel>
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
                                            <FormDescription className="text-primary font-medium">Click to select.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="experience_level"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Experience Level</FormLabel>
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
                                            <FormDescription className="text-xs text-primary font-medium">Click to select.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="education_level_ids"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Education Level</FormLabel>
                                            <FormControl>
                                                <PillSelector
                                                    multi={true}
                                                    value={field.value || []}
                                                    onChange={field.onChange}
                                                    options={masterData['education-levels']?.map((l: any) => ({
                                                        value: l.id.toString(),
                                                        label: l.name
                                                    })) || []}
                                                />
                                            </FormControl>
                                            <FormDescription className="text-xs text-primary font-medium">Select required education levels.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />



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
                                                If left empty, your post will automatically expire in 30 days.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="salary_min"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Minimum Salary</FormLabel>
                                            <FormControl>
                                                <Input type="number" {...field} />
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
                                                <Input type="number" {...field} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Location */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold border-b pb-2">Location</h3>
                            <div className="grid grid-cols-1 gap-6">
                                <FormField
                                    control={form.control}
                                    name="location"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Address / Location</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Full address or remote location" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Screening & Skills */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold border-b pb-2">Skills & Screening</h3>

                            <div className="grid grid-cols-1 gap-6">
                                {/* Must Have Skills */}
                                <FormField
                                    control={form.control}
                                    name="must_have_skills"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2">
                                                Must Have Skills <span className="text-red-500 text-xs">(Critical)</span>
                                            </FormLabel>
                                            <FormControl>
                                                <PillSelector
                                                    multi={true}
                                                    value={field.value ? field.value.split(',').map(s => s.trim()).filter(Boolean) : []}
                                                    onChange={(newSkills) => field.onChange(newSkills.join(','))}
                                                    options={masterData['skills']?.map((s: any) => ({
                                                        value: s.name,
                                                        label: s.name
                                                    })) || []}
                                                />
                                            </FormControl>
                                            <FormDescription className="text-xs text-muted-foreground">
                                                Candidates <strong>MUST</strong> have these skills to pass the initial screening.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Nice to Have Skills */}
                                <FormField
                                    control={form.control}
                                    name="nice_to_have_skills"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2">
                                                Nice to Have Skills <span className="text-blue-500 text-xs">(Bonus)</span>
                                            </FormLabel>
                                            <FormControl>
                                                <PillSelector
                                                    multi={true}
                                                    value={field.value ? field.value.split(',').map(s => s.trim()).filter(Boolean) : []}
                                                    onChange={(newSkills) => field.onChange(newSkills.join(','))}
                                                    options={masterData['skills']?.map((s: any) => ({
                                                        value: s.name,
                                                        label: s.name
                                                    })) || []}
                                                />
                                            </FormControl>
                                            <FormDescription className="text-xs text-muted-foreground">
                                                Skills that are not mandatory but will increase the candidate's match score.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Screening Questions */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between border-b pb-2">
                                <div>
                                    <h3 className="text-lg font-semibold">Custom Screening Questions</h3>
                                    <p className="text-sm text-muted-foreground">Add specific questions for candidates to answer.</p>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => append({ question: "", type: "text", is_required: false })}
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Question
                                </Button>
                            </div>

                            <div className="space-y-4">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="p-4 border rounded-lg bg-muted/5 relative group">
                                        <div className="absolute top-4 right-4">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                                                onClick={() => remove(index)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-8">
                                            <FormField
                                                control={form.control}
                                                name={`screening_questions.${index}.question`}
                                                render={({ field }) => (
                                                    <FormItem className="col-span-full">
                                                        <FormLabel>Question {index + 1}</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="e.g. Do you have a valid driver's license?" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField
                                                control={form.control}
                                                name={`screening_questions.${index}.type`}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Answer Type</FormLabel>
                                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Select type" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                <SelectItem value="text">Short Text</SelectItem>
                                                                <SelectItem value="boolean">Yes / No</SelectItem>
                                                                <SelectItem value="numeric">Numeric</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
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
                                                        <FormDescription className="text-xs">
                                                            User answer won't be auto-rejected, but highlighted if checking manually.
                                                        </FormDescription>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField
                                                control={form.control}
                                                name={`screening_questions.${index}.is_required`}
                                                render={({ field }) => (
                                                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 col-span-full bg-background">
                                                        <FormControl>
                                                            <Checkbox
                                                                checked={field.value}
                                                                onCheckedChange={field.onChange}
                                                            />
                                                        </FormControl>
                                                        <div className="space-y-1 leading-none">
                                                            <FormLabel>
                                                                Required to Answer
                                                            </FormLabel>
                                                            <FormDescription>
                                                                Candidates must provide an answer to submit their application.
                                                            </FormDescription>
                                                        </div>
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                ))}
                                {fields.length === 0 && (
                                    <div className="text-center py-8 border-2 border-dashed rounded-lg text-muted-foreground">
                                        <p>No custom screening questions added.</p>
                                    </div>
                                )}
                            </div>
                        </div>



                        {/* Actions */}
                        <div className="flex items-center justify-end gap-4 pt-8 sticky bottom-0 bg-background/95 backdrop-blur py-4 border-t z-10 transition-all">
                            <div className="flex items-center gap-2 mr-auto text-sm text-muted-foreground">
                                <span className={form.getValues('job_type') === 'full-time' ? 'text-primary' : ''}>Status: Draft</span>
                            </div>
                            <Button variant="outline" size="lg" type="button" onClick={handleSaveDraft}>
                                Save Draft
                            </Button>
                            <Button type="submit" size="lg" disabled={isLoading} className="min-w-[120px]">
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isEditMode ? "Update Job" : "Publish Job"}
                            </Button>
                        </div>

                    </form>
                </Form>
            </div>
            {
                user?.role === 'admin' && (
                    <QuickAddDialog
                        open={quickAddType !== null}
                        onOpenChange={(open) => !open && setQuickAddType(null)}
                        type={quickAddType || 'categories'}
                        title={quickAddType === 'categories' ? 'Add New Category' : 'Add New Benefit'}
                        description={quickAddType === 'categories'
                            ? 'Create a new job category. This will immediately be available for selection.'
                            : 'Create a new job benefit. This will immediately be available for selection.'}
                        onSuccess={(newItem) => {
                            refetchMasterData();
                            // Optional: auto-select the new item
                            if (quickAddType === 'categories') {
                                const current = form.getValues('category_ids') || [];
                                form.setValue('category_ids', [...current, newItem.id.toString()]);
                            } else if (quickAddType === 'benefits') {
                                const current = form.getValues('benefit_ids') || [];
                                form.setValue('benefit_ids', [...current, newItem.id.toString()]);
                            }
                        }}
                    />
                )
            }

            <MediaPickerModal
                open={isMediaPickerOpen}
                onOpenChange={setIsMediaPickerOpen}
                accept="images"
                showOnlyMine={true}
                onSelect={(media) => {
                    const selected = Array.isArray(media) ? media[0] : media;
                    if (selected) {
                        setSelectedMedia(selected);
                        form.setValue('featured_image_id', selected.id);
                        form.setValue('featured_image', undefined);
                        setIsMediaPickerOpen(false);
                        toast.success("Image selected from library");
                    }
                }}
            />
        </DashboardLayout >
    );
};

export default PostJob;
