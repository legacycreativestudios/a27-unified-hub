import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import axios from "axios";
import { PillSelector } from "@/components/ui/pill-selector";
import { useMasterData } from "@/hooks/useMasterData";
import { Loader2, Plus, Trash2, Save, AlertCircle, Pencil, Check, MapPin, Printer, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MonthPicker } from "@/components/ui/month-picker";
import { Textarea } from "@/components/ui/textarea";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
    FormDescription,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { PopupSelector } from "@/components/ui/popup-selector";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { format } from "date-fns";

const currentMonth = format(new Date(), "yyyy-MM");

// Schema Definitions
const experienceSchema = z.object({
    title: z.string().min(2, "Job title is required"),
    company: z.string().min(2, "Company name is required"),
    start_date: z.string().min(1, "Start date is required").refine(val => val <= currentMonth, "Start date cannot be in the future"),
    end_date: z.string().optional().or(z.literal("")).or(z.null()).refine(val => !val || val <= currentMonth, "End date cannot be in the future"),
    current: z.boolean().default(false),
    description: z.string().min(10, "Description is required (at least 10 characters)"),
});

const educationSchema = z.object({
    institution: z.string().min(2, "Institution name is required"),
    degree: z.string().min(2, "Degree is required"),
    field_of_study: z.string().min(2, "Field of study is required"),
    start_date: z.string().min(1, "Start date is required").refine(val => val <= currentMonth, "Start date cannot be in the future"),
    end_date: z.string().min(1, "End date is required").refine(val => !val || val <= currentMonth, "End date cannot be in the future"),
    current: z.boolean().default(false),
});

const formSchema = z.object({
    title: z.string().min(2, "Professional title is required"),
    bio: z.string().min(20, "Professional summary is required (at least 20 characters)"),
    skills: z.string().min(3, "At least one skill is required for vetting"),
    social_links: z.object({
        linkedin: z.string().url("Invalid URL").optional().or(z.literal("")).or(z.null()),
        github: z.string().url("Invalid URL").optional().or(z.literal("")).or(z.null()),
        portfolio: z.string().url("Invalid URL").optional().or(z.literal("")).or(z.null()),
    }).optional(),
    experience: z.array(experienceSchema).optional(),
    education: z.array(educationSchema).optional(),
    is_primary: z.boolean().default(true),
    preferred_job_type: z.array(z.string()).min(1, "Preferred Job Type is required for vetting"),
    experience_level: z.string().min(1, "Experience level is required for vetting"),
    education_level: z.array(z.string()).min(1, "Education level is required for vetting"),
    job_industry_id: z.number({ required_error: "Primary Industry is required for vetting" }),
    job_category_ids: z.array(z.number()).optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface CVBuilderComponentProps {
    hideHeader?: boolean;
}

const CVBuilderComponent = ({ hideHeader = false }: CVBuilderComponentProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [resumeId, setResumeId] = useState<number | null>(null);
    const [expandedExp, setExpandedExp] = useState<number[]>([]);
    const [expandedEdu, setExpandedEdu] = useState<number[]>([]);
    const [profileLocation, setProfileLocation] = useState<string | null>(null);

    const toggleExp = (index: number) => {
        setExpandedExp(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]);
    };
    const toggleEdu = (index: number) => {
        setExpandedEdu(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]);
    };

    const { data: masterData } = useMasterData(['employment-types', 'experience-levels', 'education-levels', 'skills', 'industries', 'categories']);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        shouldUnregister: false,
        defaultValues: {
            title: "My Professional Resume",
            bio: "",
            skills: "",
            social_links: { linkedin: "", github: "", portfolio: "" },
            experience: [],
            education: [],
            is_primary: true,
            preferred_job_type: [],
            experience_level: "",
            education_level: [],
            job_industry_id: undefined,
            job_category_ids: [],
        },
    });

    const { fields: expFields, append: appendExp, remove: removeExp } = useFieldArray({
        control: form.control,
        name: "experience",
    });

    const { fields: eduFields, append: appendEdu, remove: removeEdu } = useFieldArray({
        control: form.control,
        name: "education",
    });

    useEffect(() => {
        const fetchResume = async () => {
            try {
                // Fetch Profile Data for Location Check
                try {
                    const { data: profileData } = await axios.get("/profile");
                    if (profileData.profile) {
                        const loc = [profileData.profile.state, profileData.profile.country].filter(Boolean).join(', ');
                        setProfileLocation(loc || null);
                    }
                } catch (e) {
                    console.log("Could not fetch profile", e);
                }

                // Try to get primary resume first
                const { data } = await axios.get("/resumes");
                const resumes = Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []);
                const primary = resumes.find((r: any) => r.is_primary) || resumes[0];

                if (primary) {
                    setResumeId(primary.id);
                    form.reset({
                        title: primary.title,
                        bio: primary.bio || "",
                        skills: Array.isArray(primary.skills) ? primary.skills.join(", ") : primary.skills,
                        social_links: {
                            linkedin: primary.social_links?.linkedin || "",
                            github: primary.social_links?.github || "",
                            portfolio: primary.social_links?.portfolio || ""
                        },
                        experience: primary.experience || [],
                        education: primary.education || [],
                        is_primary: primary.is_primary,
                        preferred_job_type: primary.preferred_job_type || [],
                        experience_level: primary.experience_level || "",
                        education_level: primary.education_level || [],
                        job_industry_id: primary.job_industry_id,
                        job_category_ids: primary.job_category_ids || [],
                    });
                } else {
                    // No resume found, try to pre-fill from Profile
                    try {
                        const { data: profileData } = await axios.get("/profile");
                        if (profileData.profile?.bio) {
                            form.setValue("bio", profileData.profile.bio);
                        }
                    } catch (e) {
                        console.log("Could not fetch profile for pre-fill", e);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch resumes", error);
            } finally {
                setIsFetching(false);
            }
        };

        fetchResume();
    }, [form]);

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectUrl = searchParams.get("redirect");

    const onSubmit = async (values: FormValues) => {
        setIsLoading(true);
        try {
            const payload = {
                ...values,
                skills: values.skills ? values.skills.split(",").map(s => s.trim()).filter(Boolean) : [],
            };

            if (resumeId) {
                await axios.put(`/resumes/${resumeId}`, payload);
                toast.success("Resume updated successfully");
            } else {
                const { data } = await axios.post("/resumes", payload);
                setResumeId(data.id);
                toast.success("Resume created successfully");
            }

            if (redirectUrl) {
                setTimeout(() => {
                    navigate(redirectUrl);
                }, 1000);
            }

        } catch (error: any) {
            console.error("Save error", error);
            toast.error(error.response?.data?.message || "Failed to save resume");
        } finally {
            setIsLoading(false);
        }
    };

    const onInvalid = (errors: any) => {
        console.error("Form Validation Errors:", errors);
        if (errors.title) { toast.error(errors.title.message); return; }
        if (errors.bio) { toast.error(errors.bio.message); return; }
        if (errors.social_links?.linkedin) { toast.error("Invalid LinkedIn URL"); return; }
        if (errors.skills) { toast.error("Please add least one skill"); return; }
        if (errors.preferred_job_type) { toast.error("Please select a preferred job type"); return; }
        if (errors.experience_level) { toast.error(errors.experience_level.message); return; }
        if (errors.education_level) { toast.error(errors.education_level.message); return; }
        if (errors.job_industry_id) { toast.error("Please select a primary industry"); return; }

        if (errors.experience) {
            const errorIndex = errors.experience.findIndex((e: any) => e !== undefined);
            if (errorIndex !== -1) {
                const specificError = errors.experience[errorIndex];
                const msg = specificError.title?.message || specificError.company?.message || specificError.start_date?.message || specificError.description?.message || "Missing required fields";
                toast.error(`Work Experience #${errorIndex + 1}: ${msg}`);
                if (!expandedExp.includes(errorIndex)) setExpandedExp(prev => [...prev, errorIndex]);
                return;
            }
        }

        if (errors.education) {
            const errorIndex = errors.education.findIndex((e: any) => e !== undefined);
            if (errorIndex !== -1) {
                const specificError = errors.education[errorIndex];
                const msg = specificError.institution?.message || specificError.degree?.message || specificError.field_of_study?.message || specificError.end_date?.message || "Missing required fields";
                toast.error(`Education #${errorIndex + 1}: ${msg}`);
                if (!expandedEdu.includes(errorIndex)) setExpandedEdu(prev => [...prev, errorIndex]);
                return;
            }
        }
        toast.error("Please check the form for errors and try again.");
    };

    if (isFetching) {
        return <div className="flex items-center justify-center p-12"><Loader2 className="animate-spin text-primary h-8 w-8" /></div>;
    }

    const handlePreview = () => {
        const values = form.getValues();
        const previewData = {
            ...values,
            skills: values.skills ? values.skills.split(",").map(s => s.trim()).filter(Boolean) : [],
        };
        localStorage.setItem('resume_preview_draft', JSON.stringify(previewData));
        window.open('/dashboard/recruitment/cv/preview', '_blank');
    };

    return (
        <div className="space-y-4 md:space-y-6">
            {!hideHeader && (
                <div className="flex flex-col md:flex-row md:items-center justify-between relative z-20 bg-background py-2 md:py-4 border-b mb-2 md:mb-6 transition-all gap-4 md:gap-0">
                    <div>
                        <h1 className="text-xl md:text-3xl font-bold leading-tight">Resume Builder</h1>
                        <p className="text-muted-foreground text-xs md:text-base">Create and manage your professional profile</p>
                    </div>
                    <div className="hidden md:flex gap-2">
                        <Button variant="outline" onClick={handlePreview}>
                            <Printer className="mr-2 h-4 w-4" />
                            Preview & Download
                        </Button>
                        <Button onClick={form.handleSubmit(onSubmit, onInvalid)} disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            <Save className="mr-2 h-4 w-4" />
                            Save Changes
                        </Button>
                    </div>
                </div>
            )}

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-4 md:space-y-6">
                    <div className="space-y-4 md:space-y-8">
                        {/* BASICS SECTION */}
                        <Card className="border-0 md:border ring-1 ring-border/50 md:ring-0 bg-transparent md:bg-card">
                            <CardHeader className="px-0 md:px-6 pt-0 md:pt-6">
                                <CardTitle>Basic Information</CardTitle>
                                <CardDescription>Your primary details aimed at recruiters.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 px-0 md:px-6">
                                {/* Location Indicator */}
                                <div className={`p-4 rounded-lg flex items-center justify-between ${profileLocation ? 'bg-green-50/50 border border-green-100 dark:bg-green-500/10 dark:border-green-500/20' : 'bg-amber-50/50 border border-amber-100 dark:bg-amber-500/10 dark:border-amber-500/20'}`}>
                                    <div className="flex gap-3">
                                        <MapPin className={`h-5 w-5 ${profileLocation ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`} />
                                        <div>
                                            <p className="text-sm font-semibold">{profileLocation ? "Location Verified" : "Location Missing"}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {profileLocation
                                                    ? `Location set: ${profileLocation}`
                                                    : "Your profile location is used for vetting (5% of score)."
                                                }
                                            </p>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="sm" asChild className="h-8 bg-background">
                                        <Link to="/dashboard/profile">
                                            {profileLocation ? "Update" : "Add Location"}
                                        </Link>
                                    </Button>
                                </div>

                                {/* Matching Optimization Checklist */}
                                <div className="p-4 rounded-lg border bg-slate-50/30 dark:bg-slate-900/30 space-y-3">
                                    <div className="flex items-center gap-2 mb-1">
                                        <CheckCircle className="h-4 w-4 text-primary" />
                                        <h4 className="text-sm font-bold">Matching Optimization Checklist</h4>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4">
                                        <div className="flex items-center gap-2 text-xs">
                                            {(form.watch('skills')?.split(',').filter(Boolean).length ?? 0) >= 5 ? (
                                                <Check className="h-3 w-3 text-green-500" />
                                            ) : (
                                                <div className="h-3 w-3 rounded-full border border-muted-foreground/30" />
                                            )}
                                            <span className={(form.watch('skills')?.split(',').filter(Boolean).length ?? 0) >= 5 ? "text-foreground" : "text-muted-foreground"}>
                                                Add at least 5 key skills
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs">
                                            {(form.watch('experience')?.length ?? 0) > 0 ? (
                                                <Check className="h-3 w-3 text-green-500" />
                                            ) : (
                                                <div className="h-3 w-3 rounded-full border border-muted-foreground/30" />
                                            )}
                                            <span className={(form.watch('experience')?.length ?? 0) > 0 ? "text-foreground" : "text-muted-foreground"}>
                                                Include work history (20% score)
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs">
                                            {(form.watch('education_level')?.length ?? 0) > 0 ? (
                                                <Check className="h-3 w-3 text-green-500" />
                                            ) : (
                                                <div className="h-3 w-3 rounded-full border border-muted-foreground/30" />
                                            )}
                                            <span className={(form.watch('education_level')?.length ?? 0) > 0 ? "text-foreground" : "text-muted-foreground"}>
                                                Educational qualifications (40% score)
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs">
                                            {profileLocation ? (
                                                <Check className="h-3 w-3 text-green-500" />
                                            ) : (
                                                <div className="h-3 w-3 rounded-full border border-muted-foreground/30" />
                                            )}
                                            <span className={profileLocation ? "text-foreground" : "text-muted-foreground"}>
                                                Verified location (5% score)
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Professional Title <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Senior Full Stack Developer" {...field} />
                                            </FormControl>
                                            <FormDescription className="text-amber-600 dark:text-amber-400 font-bold bg-amber-500/5 px-3 py-1.5 rounded-lg mt-2 border border-amber-500/10 animate-pulse">
                                                <span className="flex items-center gap-2">
                                                    <AlertCircle size={14} />
                                                    CRITICAL: Use a professional headline (e.g. "Senior Accountant") NOT your name. Your name is already visible on your profile.
                                                </span>
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="bio"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Professional Summary <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Briefly describe your professional background and goals..."
                                                    className="min-h-[120px]"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="social_links.linkedin"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>LinkedIn URL</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="https://linkedin.com/in/..." {...field} value={field.value || ''} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="social_links.github"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>GitHub URL</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="https://github.com/..." {...field} value={field.value || ''} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="social_links.portfolio"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Portfolio URL</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="https://..." {...field} value={field.value || ''} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* PREFERENCES SECTION */}
                        <Card className="border-0 md:border ring-1 ring-border/50 md:ring-0 bg-transparent md:bg-card">
                            <CardHeader className="px-0 md:px-6">
                                <CardTitle>Job Preferences</CardTitle>
                                <CardDescription>Help us match you with the right opportunities.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6 px-0 md:px-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        control={form.control}
                                        name="preferred_job_type"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Preferred Job Type <span className="text-red-500">*</span></FormLabel>
                                                <FormControl>
                                                    <PillSelector
                                                        multi={true}
                                                        value={field.value || []}
                                                        onChange={field.onChange}
                                                        options={masterData?.['employment-types']?.map((t: any) => ({
                                                            value: t.slug,
                                                            label: t.name
                                                        })) || []}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="experience_level"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Experience Level <span className="text-red-500">*</span></FormLabel>
                                                <FormControl>
                                                    <PillSelector
                                                        value={field.value || ''}
                                                        onChange={field.onChange}
                                                        options={masterData?.['experience-levels']?.map((l: any) => ({
                                                            value: l.slug,
                                                            label: l.name
                                                        })) || []}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <div className="col-span-1 md:col-span-2">
                                        <FormField
                                            control={form.control}
                                            name="education_level"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Education Level <span className="text-red-500">*</span></FormLabel>
                                                    <FormControl>
                                                        <PillSelector
                                                            multi={true}
                                                            value={field.value || []}
                                                            onChange={field.onChange}
                                                            options={masterData?.['education-levels']?.map((l: any) => ({
                                                                value: l.slug,
                                                                label: l.name
                                                            })) || []}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>

                                {/* Targeting & Sectors */}
                                <div className="pt-4 border-t space-y-4">
                                    <h4 className="text-sm font-semibold flex items-center gap-2">
                                        <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                                        Targeting & Sectors
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <FormField
                                            control={form.control}
                                            name="job_industry_id"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Primary Industry <span className="text-red-500">*</span></FormLabel>
                                                    <FormControl>
                                                        <Select
                                                            value={field.value?.toString() || ""}
                                                            onValueChange={(val) => field.onChange(val ? parseInt(val) : null)}
                                                        >
                                                            <SelectTrigger className="bg-background">
                                                                <SelectValue placeholder="Select an industry..." />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {masterData?.['industries']?.map((i: any) => (
                                                                    <SelectItem key={i.id} value={i.id.toString()}>
                                                                        {i.name}
                                                                    </SelectItem>
                                                                )) || <SelectItem value="none" disabled>No industries available</SelectItem>}
                                                            </SelectContent>
                                                        </Select>
                                                    </FormControl>
                                                    <FormDescription className="text-[10px]">Select the industry you primarily focus on.</FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="job_category_ids"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Preferred Job Categories (Optional)</FormLabel>
                                                    <FormControl>
                                                        <PopupSelector
                                                            multi={true}
                                                            title="Select Categories"
                                                            placeholder="Select preferred categories..."
                                                            value={field.value?.map(id => id.toString()) || []}
                                                            onChange={(val) => field.onChange(val.map((v: string) => parseInt(v)))}
                                                            options={masterData?.['categories']?.map((c: any) => ({
                                                                value: c.id.toString(),
                                                                label: c.name
                                                            })) || []}
                                                        />
                                                    </FormControl>
                                                    <FormDescription className="text-[10px]">Choose specific roles that interest you.</FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* EXPERIENCE SECTION */}
                        <Card className="border-0 md:border ring-1 ring-border/50 md:ring-0 bg-transparent md:bg-card">
                            <CardHeader className="flex flex-row items-center justify-between px-0 md:px-6">
                                <div>
                                    <CardTitle className="text-lg md:text-xl">Work Experience</CardTitle>
                                    <CardDescription className="text-xs md:text-sm">Add your relevant work history.</CardDescription>
                                </div>
                                <Button type="button" variant="outline" size="sm" onClick={() => { appendExp({ title: "", company: "", start_date: "", description: "", current: false }); setExpandedExp(prev => [...prev, expFields.length]); }}>
                                    <Plus className="h-4 w-4 mr-2" /> Add Position
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-6 px-0 md:px-6">
                                {expFields.length === 0 && (
                                    <div className="text-center py-8 text-muted-foreground">No experience added yet.</div>
                                )}
                                {expFields.map((field, index) => {
                                    const isExpanded = expandedExp.includes(index);
                                    const watchedValues = form.watch(`experience.${index}`);
                                    return (
                                        <div key={field.id} className={`relative border rounded-lg p-4 transition-all ${isExpanded ? 'bg-muted/10 ring-1 ring-primary/20' : 'bg-card hover:border-primary/50'}`}>
                                            {!isExpanded ? (
                                                <div className="flex items-center justify-between group cursor-pointer select-none" onClick={() => toggleExp(index)}>
                                                    <div>
                                                        <h4 className="font-semibold text-base">{watchedValues?.title || "(No Title)"}</h4>
                                                        <p className="text-sm text-muted-foreground">{watchedValues?.company || "(No Company)"}</p>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Button type="button" variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); toggleExp(index); }}>
                                                            <Pencil className="h-4 w-4 text-muted-foreground" />
                                                        </Button>
                                                        <Button type="button" variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); removeExp(index); }} className="text-destructive hover:bg-destructive/10">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="space-y-4">
                                                    <div className="flex justify-between items-center mb-4 border-b pb-2">
                                                        <h4 className="text-sm font-medium text-muted-foreground">Edit Position</h4>
                                                        <Button type="button" variant="ghost" size="sm" onClick={() => removeExp(index)} className="text-destructive h-8 px-2">
                                                            <Trash2 className="h-4 w-4 mr-2" /> Remove
                                                        </Button>
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <FormField
                                                            control={form.control}
                                                            name={`experience.${index}.title`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Job Title <span className="text-red-500">*</span></FormLabel>
                                                                    <FormControl><Input placeholder="e.g. Software Engineer" {...field} /></FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                        <FormField
                                                            control={form.control}
                                                            name={`experience.${index}.company`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Company <span className="text-red-500">*</span></FormLabel>
                                                                    <FormControl><Input placeholder="e.g. Tech Corp" {...field} /></FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <FormField
                                                            control={form.control}
                                                            name={`experience.${index}.start_date`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Start Date <span className="text-red-500">*</span></FormLabel>
                                                                    <FormControl>
                                                                        <MonthPicker
                                                                            value={field.value}
                                                                            onChange={field.onChange}
                                                                            max={currentMonth}
                                                                        />
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                        <FormField
                                                            control={form.control}
                                                            name={`experience.${index}.end_date`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>End Date (Leave empty if current)</FormLabel>
                                                                    <FormControl>
                                                                        <MonthPicker
                                                                            value={field.value || ""}
                                                                            onChange={field.onChange}
                                                                            max={currentMonth}
                                                                            placeholder="Present"
                                                                        />
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </div>
                                                    <FormField
                                                        control={form.control}
                                                        name={`experience.${index}.description`}
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Description <span className="text-red-500">*</span></FormLabel>
                                                                <FormControl><Textarea placeholder="Key responsibilities and achievements..." {...field} value={field.value || ""} /></FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <div className="flex justify-end pt-2">
                                                        <Button type="button" size="sm" onClick={() => toggleExp(index)}>
                                                            <Check className="mr-2 h-4 w-4" /> Done
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </CardContent>
                        </Card>

                        {/* EDUCATION SECTION */}
                        <Card className="border-0 md:border ring-1 ring-border/50 md:ring-0 bg-transparent md:bg-card">
                            <CardHeader className="flex flex-row items-center justify-between px-0 md:px-6">
                                <div>
                                    <CardTitle className="text-lg md:text-xl">Education</CardTitle>
                                    <CardDescription className="text-xs md:text-sm">Schools, degrees, and certifications.</CardDescription>
                                </div>
                                <Button type="button" variant="outline" size="sm" onClick={() => { appendEdu({ institution: "", degree: "", field_of_study: "", start_date: "", end_date: "", current: false }); setExpandedEdu(prev => [...prev, eduFields.length]); }}>
                                    <Plus className="h-4 w-4 mr-2" /> Add Education
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-6 px-0 md:px-6">
                                {eduFields.length === 0 && (
                                    <div className="text-center py-8 text-muted-foreground">No education added yet.</div>
                                )}
                                {eduFields.map((field, index) => {
                                    const isExpanded = expandedEdu.includes(index);
                                    const watchedValues = form.watch(`education.${index}`);
                                    return (
                                        <div key={field.id} className={`relative border rounded-lg p-4 transition-all ${isExpanded ? 'bg-muted/10 ring-1 ring-primary/20' : 'bg-card hover:border-primary/50'}`}>
                                            {!isExpanded ? (
                                                <div className="flex items-center justify-between group cursor-pointer select-none" onClick={() => toggleEdu(index)}>
                                                    <div>
                                                        <h4 className="font-semibold text-base">{watchedValues?.institution || "(No Institution)"}</h4>
                                                        <p className="text-sm text-muted-foreground">{watchedValues?.degree ? `${watchedValues.degree} in ${watchedValues.field_of_study}` : "(No Degree)"}</p>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Button type="button" variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); toggleEdu(index); }}>
                                                            <Pencil className="h-4 w-4 text-muted-foreground" />
                                                        </Button>
                                                        <Button type="button" variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); removeEdu(index); }} className="text-destructive hover:bg-destructive/10">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="space-y-4">
                                                    <div className="flex justify-between items-center mb-4 border-b pb-2">
                                                        <h4 className="text-sm font-medium text-muted-foreground">Edit Education</h4>
                                                        <Button type="button" variant="ghost" size="sm" onClick={() => removeEdu(index)} className="text-destructive h-8 px-2">
                                                            <Trash2 className="h-4 w-4 mr-2" /> Remove
                                                        </Button>
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <FormField
                                                            control={form.control}
                                                            name={`education.${index}.institution`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Institution <span className="text-red-500">*</span></FormLabel>
                                                                    <FormControl><Input placeholder="e.g. University of Lagos" {...field} /></FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                        <FormField
                                                            control={form.control}
                                                            name={`education.${index}.degree`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Degree <span className="text-red-500">*</span></FormLabel>
                                                                    <FormControl><Input placeholder="e.g. BSc" {...field} /></FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <FormField
                                                            control={form.control}
                                                            name={`education.${index}.field_of_study`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Field of Study <span className="text-red-500">*</span></FormLabel>
                                                                    <FormControl><Input placeholder="e.g. Computer Science" {...field} /></FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <FormField
                                                                control={form.control}
                                                                name={`education.${index}.start_date`}
                                                                render={({ field }) => (
                                                                    <FormItem>
                                                                        <FormLabel>Start <span className="text-red-500">*</span></FormLabel>
                                                                        <FormControl>
                                                                            <MonthPicker
                                                                                value={field.value}
                                                                                onChange={field.onChange}
                                                                                max={currentMonth}
                                                                            />
                                                                        </FormControl>
                                                                        <FormMessage />
                                                                    </FormItem>
                                                                )}
                                                            />
                                                            <FormField
                                                                control={form.control}
                                                                name={`education.${index}.end_date`}
                                                                render={({ field }) => (
                                                                    <FormItem>
                                                                        <FormLabel>End <span className="text-red-500">*</span></FormLabel>
                                                                        <FormControl>
                                                                            <MonthPicker
                                                                                value={field.value || ""}
                                                                                onChange={field.onChange}
                                                                                max={currentMonth}
                                                                                placeholder="Present"
                                                                            />
                                                                        </FormControl>
                                                                        <FormMessage />
                                                                    </FormItem>
                                                                )}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="flex justify-end pt-2">
                                                        <Button type="button" size="sm" onClick={() => toggleEdu(index)}>
                                                            <Check className="mr-2 h-4 w-4" /> Done
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </CardContent>
                        </Card>

                        {/* SKILLS SECTION */}
                        <Card className="border-0 md:border ring-1 ring-border/50 md:ring-0 bg-transparent md:bg-card">
                            <CardHeader className="px-0 md:px-6">
                                <CardTitle>Skills & Expertise</CardTitle>
                                <CardDescription>Select skills that match your expertise.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 px-0 md:px-6">
                                <FormField
                                    control={form.control}
                                    name="skills"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Skills <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <PopupSelector
                                                    multi={true}
                                                    title="Select Skills"
                                                    placeholder="Search and select skills..."
                                                    value={field.value ? field.value.split(",").map(s => s.trim()).filter(Boolean) : []}
                                                    onChange={(val: string[]) => field.onChange(val.join(", "))}
                                                    options={masterData?.['skills']?.map((s: any) => ({
                                                        value: s.name,
                                                        label: s.name
                                                    })) || []}
                                                />
                                            </FormControl>
                                            <FormDescription className="text-xs">Select the key skills that match your professional expertise. These are used for automated job matching.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Floating Save Actions for Tabbed View */}
                    <div className="flex justify-end gap-3 pt-6 border-t">
                        <Button variant="outline" type="button" onClick={handlePreview}>
                            <Printer className="mr-2 h-4 w-4" /> Preview
                        </Button>
                        <Button type="submit" disabled={isLoading} variant="premium">
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            <Save className="mr-2 h-4 w-4" /> Save Resume
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    );
};

export default CVBuilderComponent;
