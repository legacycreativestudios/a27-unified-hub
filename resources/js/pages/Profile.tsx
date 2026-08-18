import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
    User, Building2, MapPin,
    Upload, Trash2, CheckCircle2, Circle, Camera, Loader2,
    Briefcase, CreditCard, BadgeInfo, FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile, ProfileUpdateData, ProfileOptions } from "@/hooks/useProfile";

import MediaPickerModal from "@/components/media/MediaPickerModal";
import { MediaItem } from "../types/media";
import CVBuilderComponent from "@/components/recruitment/CVBuilderComponent";

const Profile = () => {
    const { user, isCompany, onboardingProgress, refreshUser } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get("tab") || "personal";

    const {
        profile,
        isLoading,
        error,
        fetchOptions,
        updateProfile,
        uploadAvatar,
        removeAvatar,
        uploadLogo,
        setAvatarFromMedia,
        setLogoFromMedia,
        upgradeToCompany,
    } = useProfile();

    const [formData, setFormData] = useState<ProfileUpdateData>({});
    const [profileOptions, setProfileOptions] = useState<ProfileOptions | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
    const [showResumePrompt, setShowResumePrompt] = useState(false);
    const [pickerConfig, setPickerConfig] = useState<{
        type: "avatar" | "logo";
        multiple: boolean;
    }>({ type: "avatar", multiple: false });

    // Upgrade State
    const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
    const [isUpgrading, setIsUpgrading] = useState(false);
    const [upgradeForm, setUpgradeForm] = useState({
        company_name: "",
        company_registration: "",
        industry: "",
        company_description: ""
    });

    const handleUpgrade = async () => {
        setIsUpgrading(true);
        const success = await upgradeToCompany(upgradeForm);
        setIsUpgrading(false);
        if (success) {
            toast.success("Account upgraded successfully!");
            setIsUpgradeOpen(false);
            window.location.reload(); // Force reload to update sidebar and session
        } else {
            toast.error(error || "Failed to upgrade account");
        }
    };

    // Load options and set initial form data
    useEffect(() => {
        fetchOptions().then(setProfileOptions);
    }, [fetchOptions]);

    useEffect(() => {
        if (profile) {
            setFormData({
                phone: profile.phone || "",
                address: profile.address || "",
                city: profile.city || "",
                state: profile.state || "",
                country: profile.country || "Nigeria",
                bio: profile.bio || "",
                preferred_locations: (user as any)?.resumes?.[0]?.preferred_locations || [],
                willing_to_relocate: (user as any)?.resumes?.[0]?.willing_to_relocate ?? false,
                company_name: user?.company_name || "",
                company_registration: profile.company_registration || "",
                company_size: profile.company_size || "",
                industry: profile.industry || "",
                company_description: profile.company_description || "",
                company_website: profile.company_website || "",
                contact_person: profile.contact_person || user?.name || "",
                contact_phone: profile.contact_phone || profile.phone || "",
                billing_email: profile.billing_email || user?.email || "",
                billing_address: profile.billing_address || "",
                tax_id: profile.tax_id || "",
            });
        }
    }, [profile, user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        const success = await updateProfile(formData);
        const updatedUser = await refreshUser();
        setIsSaving(false);

        if (success) {
            toast.success("Profile updated successfully!");
            // Prompt candidates to complete their resume if not already done
            const cvStep = updatedUser?.onboarding?.steps?.cv_upload;
            if (!isCompany && (!cvStep || !cvStep.completed)) {
                setShowResumePrompt(true);
            }
        } else {
            toast.error(error || "Failed to update profile");
        }
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const result = await uploadAvatar(file);
            if (result) {
                toast.success("Avatar uploaded successfully!");
            }
        }
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const result = await uploadLogo(file);
            if (result) {
                toast.success("Logo uploaded successfully!");
            }
        }
    };

    const openMediaPicker = (type: "avatar" | "logo") => {
        setPickerConfig({ type, multiple: false });
        setIsMediaPickerOpen(true);
    };

    const handleMediaSelect = async (media: MediaItem | MediaItem[]) => {
        const selected = Array.isArray(media) ? media[0] : media;
        if (!selected) return;

        if (pickerConfig.type === "avatar") {
            const result = await setAvatarFromMedia(selected.id);
            if (result) toast.success("Photo updated from library!");
        } else {
            const result = await setLogoFromMedia(selected.id);
            if (result) toast.success("Logo updated from library!");
        }
    };

    const formatImageUrl = (path: string | null | undefined) => {
        if (!path) return "";
        if (path.startsWith("http")) return path;
        return `/storage/${path}`;
    };

    const onboarding = user?.onboarding;

    return (
        <>
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                >
                    {/* Header with Progress */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="font-heading text-2xl font-bold">
                                {isCompany ? "Company Profile" : "My Profile"}
                            </h1>
                            <p className="text-muted-foreground">
                                {onboardingProgress < 100
                                    ? "Complete your profile to unlock all features"
                                    : "Manage your profile information"}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            {/* Upgrade Button or Pending Status */}
                            {user?.verification_status === 'pending' ? (
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 text-amber-600 rounded-lg text-sm font-medium border border-amber-500/20">
                                    <Loader2 size={14} className="animate-spin" />
                                    Verification Pending
                                </div>
                            ) : !isCompany && (
                                <Button
                                    variant="outline"
                                    className="gap-2 border-primary text-primary hover:bg-primary hover:text-white"
                                    onClick={() => setIsUpgradeOpen(true)}
                                >
                                    <Briefcase size={18} />
                                    Upgrade to Business Account
                                </Button>
                            )}

                            {onboarding && (
                                <div className="flex items-center gap-3 bg-secondary/50 px-4 py-2 rounded-lg">
                                    <span className="text-sm text-muted-foreground">Profile</span>
                                    <Progress value={onboardingProgress} className="w-24 h-2" />
                                    <span className="text-sm font-medium">{onboardingProgress}%</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <Tabs value={activeTab} onValueChange={(val) => setSearchParams({ tab: val })} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 bg-secondary/50 p-1 mb-8 h-auto">
                            <TabsTrigger value="personal" className="flex items-center gap-2 py-2">
                                {isCompany ? <Building2 size={16} /> : <User size={16} />}
                                {isCompany ? "Company Details" : "Personal Profile"}
                            </TabsTrigger>
                            <TabsTrigger value="resume" className="flex items-center gap-2" disabled={isCompany}>
                                <FileText size={16} />
                                Professional Resume
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="personal" className="space-y-6 mt-0">
                            <Dialog open={isUpgradeOpen} onOpenChange={setIsUpgradeOpen}>
                                <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                                    <DialogHeader className="pb-2">
                                        <DialogTitle className="flex items-center gap-2 text-xl">
                                            <Building2 className="text-primary" />
                                            Upgrade to Business Account
                                        </DialogTitle>
                                        <DialogDescription>
                                            Transform to a Company account to post jobs.
                                        </DialogDescription>
                                    </DialogHeader>

                                    <div className="space-y-4 py-2">
                                        <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg flex gap-3 text-amber-600 dark:text-amber-400 text-sm">
                                            <BadgeInfo className="shrink-0 mt-0.5 size-4" />
                                            <div>
                                                <p className="font-medium">Important Note</p>
                                                <p>This change requires admin approval. You will lose access to individual features.</p>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <div className="space-y-1.5">
                                                <Label>Company Name <span className="text-red-500">*</span></Label>
                                                <Input
                                                    placeholder="e.g. Acme Innovations Ltd."
                                                    value={upgradeForm.company_name}
                                                    onChange={(e) => setUpgradeForm({ ...upgradeForm, company_name: e.target.value })}
                                                />
                                            </div>

                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="space-y-1.5">
                                                    <Label>Reg. Number (Optional)</Label>
                                                    <Input
                                                        placeholder="RC Number"
                                                        value={upgradeForm.company_registration}
                                                        onChange={(e) => setUpgradeForm({ ...upgradeForm, company_registration: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>Industry</Label>
                                                    <Select
                                                        value={upgradeForm.industry}
                                                        onValueChange={(val) => setUpgradeForm({ ...upgradeForm, industry: val })}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select industry" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {profileOptions?.industries && Object.entries(profileOptions.industries).map(([key, label]) => (
                                                                <SelectItem key={key} value={key}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label>Company Description</Label>
                                                <span className="text-red-500">*</span>
                                                <Textarea
                                                    placeholder="Brief description..."
                                                    value={upgradeForm.company_description}
                                                    onChange={(e) => setUpgradeForm({ ...upgradeForm, company_description: e.target.value })}
                                                    className="min-h-[80px]"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <DialogFooter className="pt-2">
                                        <Button variant="ghost" size="sm" onClick={() => setIsUpgradeOpen(false)}>Cancel</Button>
                                        <Button size="sm" onClick={handleUpgrade} disabled={!upgradeForm.company_name || isUpgrading}>
                                            {isUpgrading ? (
                                                <>
                                                    <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                                                    Upgrading...
                                                </>
                                            ) : (
                                                "Confirm Upgrade"
                                            )}
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>

                            {/* Onboarding Steps Overview */}
                            {
                                onboarding && onboardingProgress < 100 && (
                                    <div className="bg-card border border-border rounded-xl p-4">
                                        <h3 className="font-medium mb-3">Complete these steps:</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                            {Object.entries(onboarding.steps).map(([key, step]) => (
                                                <div
                                                    key={key}
                                                    className={`flex items-center gap-2 p-2 rounded-lg ${step.completed
                                                        ? "bg-green-500/10 text-green-500"
                                                        : step.required
                                                            ? "bg-primary/10 text-primary"
                                                            : "bg-secondary text-muted-foreground"
                                                        }`}
                                                >
                                                    {step.completed ? (
                                                        <CheckCircle2 size={16} />
                                                    ) : (
                                                        <Circle size={16} />
                                                    )}
                                                    <span className="text-sm">{step.label}</span>
                                                    {step.required && !step.completed && (
                                                        <span className="text-xs bg-primary/20 px-1.5 py-0.5 rounded">Required</span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )
                            }

                            {/* Avatar / Logo Section */}
                            <div className="bg-card border border-border rounded-xl p-6">
                                <h2 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2">
                                    <Camera size={20} />
                                    {isCompany ? "Company Logo" : "Profile Photo"}
                                </h2>

                                <div className="flex items-center gap-6">
                                    <div className="relative">
                                        <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center overflow-hidden border-2 border-border">
                                            {user?.avatar ? (
                                                <img src={formatImageUrl(user.avatar)} alt="Avatar" className="w-full h-full object-cover" />
                                            ) : isCompany && profile?.company_logo ? (
                                                <img src={formatImageUrl(profile.company_logo)} alt="Logo" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="text-3xl text-muted-foreground">
                                                    {isCompany ? <Building2 size={40} /> : <User size={40} />}
                                                </div>
                                            )}
                                        </div>
                                        <label className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors">
                                            <Upload size={16} className="text-primary-foreground" />
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={isCompany ? handleLogoUpload : handleAvatarUpload}
                                            />
                                        </label>
                                    </div>

                                    <div className="text-sm text-muted-foreground">
                                        <p>Upload a {isCompany ? "company logo" : "profile photo"}</p>
                                        <p className="text-xs mt-1">JPG, PNG, WebP. Max 2MB</p>

                                        <div className="flex gap-2 mt-3">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                type="button"
                                                onClick={() => openMediaPicker(isCompany ? "logo" : "avatar")}
                                            >
                                                Choose from Library
                                            </Button>

                                            {(user?.avatar || profile?.company_logo) && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    type="button"
                                                    className="text-destructive hover:text-destructive"
                                                    onClick={() => isCompany ? undefined : removeAvatar()}
                                                >
                                                    <Trash2 size={14} className="mr-1" />
                                                    Remove
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Profile Form */}
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Basic Information */}
                                <div className="bg-card border border-border rounded-xl p-6">
                                    <h2 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2">
                                        {isCompany ? <Building2 size={20} /> : <User size={20} />}
                                        Basic Information
                                    </h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Phone Number <span className="text-red-500">*</span></Label>
                                            <Input
                                                id="phone"
                                                type="tel"
                                                placeholder="+234 800 000 0000"
                                                value={formData.phone || ""}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="bg-secondary"
                                                required={!isCompany}
                                            />
                                        </div>

                                        {isCompany && (
                                            <>
                                                <div className="space-y-2">
                                                    <Label htmlFor="industry">Industry</Label>
                                                    <Select
                                                        value={formData.industry || ""}
                                                        onValueChange={(value) => setFormData({ ...formData, industry: value })}
                                                    >
                                                        <SelectTrigger className="bg-secondary">
                                                            <SelectValue placeholder="Select industry" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {profileOptions?.industries && Object.entries(profileOptions.industries).map(([key, label]) => (
                                                                <SelectItem key={key} value={key}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor="company_size">Company Size</Label>
                                                    <Select
                                                        value={formData.company_size || ""}
                                                        onValueChange={(value) => setFormData({ ...formData, company_size: value })}
                                                    >
                                                        <SelectTrigger className="bg-secondary">
                                                            <SelectValue placeholder="Select size" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {profileOptions?.company_sizes && Object.entries(profileOptions.company_sizes).map(([key, label]) => (
                                                                <SelectItem key={key} value={key}>{label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <div className="mt-4 space-y-2">
                                        <Label htmlFor="bio">{isCompany ? "Company Description" : "About You"}</Label>
                                        <Textarea
                                            id="bio"
                                            placeholder={isCompany ? "Tell us about your company..." : "Tell us about yourself..."}
                                            value={isCompany ? (formData.company_description || "") : (formData.bio || "")}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                [isCompany ? "company_description" : "bio"]: e.target.value
                                            })}
                                            className="bg-secondary min-h-[100px]"
                                        />
                                    </div>
                                </div>

                                {/* Organization-specific Contact & Identity */}
                                {isCompany && (
                                    <div className="bg-card border border-border rounded-xl p-6">
                                        <h2 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2">
                                            <Building2 size={20} />
                                            Company Details
                                        </h2>

                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="company_name">Company Name <span className="text-red-500">*</span></Label>
                                                <Input
                                                    id="company_name"
                                                    placeholder="Company Name"
                                                    value={formData.company_name || ""}
                                                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                                                    className="bg-secondary"
                                                />
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="contact_person">Contact Person <span className="text-red-500">*</span></Label>
                                                    <Input
                                                        id="contact_person"
                                                        placeholder="Full Name"
                                                        value={formData.contact_person || ""}
                                                        onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                                                        className="bg-secondary"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="contact_phone">Contact Phone</Label>
                                                    <Input
                                                        id="contact_phone"
                                                        placeholder="+234..."
                                                        value={formData.contact_phone || ""}
                                                        onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                                                        className="bg-secondary"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Location */}
                                <div className="bg-card border border-border rounded-xl p-6">
                                    <h2 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2">
                                        <MapPin size={20} />
                                        Location
                                    </h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="md:col-span-2 space-y-2">
                                            <Label htmlFor="address">Address</Label>
                                            <Input
                                                id="address"
                                                placeholder="Street address"
                                                value={formData.address || ""}
                                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                                className="bg-secondary"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="city">City</Label>
                                            <Input
                                                id="city"
                                                placeholder="City"
                                                value={formData.city || ""}
                                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                                className="bg-secondary"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="state">State</Label>
                                            <Select
                                                value={formData.state || ""}
                                                onValueChange={(value) => setFormData({ ...formData, state: value })}
                                            >
                                                <SelectTrigger className="bg-secondary">
                                                    <SelectValue placeholder="Select state" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {profileOptions?.nigerian_states?.map((state) => (
                                                        <SelectItem key={state} value={state}>{state}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    {!isCompany && (
                                        <div className="mt-6 pt-4 border-t border-border space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <Label htmlFor="relocate" className="font-semibold cursor-pointer">Willing to Relocate</Label>
                                                    <p className="text-xs text-muted-foreground">Allows system to match you with on-site or hybrid jobs outside your current state.</p>
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    id="relocate"
                                                    checked={!!formData.willing_to_relocate}
                                                    onChange={(e) => setFormData({ ...formData, willing_to_relocate: e.target.checked })}
                                                    className="h-5 w-5 rounded border-border text-primary focus:ring-primary cursor-pointer"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="preferred_locations">Preferred Work States (comma separated)</Label>
                                                <Input
                                                    id="preferred_locations"
                                                    placeholder="e.g. Lagos, Abuja, Rivers"
                                                    value={Array.isArray(formData.preferred_locations) ? formData.preferred_locations.join(", ") : (formData.preferred_locations || "")}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        preferred_locations: e.target.value.split(",").map(s => s.trim()).filter(Boolean)
                                                    })}
                                                    className="bg-secondary"
                                                />
                                                <p className="text-xs text-muted-foreground">List states you are willing to work in for on-site/hybrid positions.</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {isCompany && (
                                    <>
                                        {/* Business Verification */}
                                        <div className="bg-card border border-border rounded-xl p-6">
                                            <h2 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2">
                                                <Briefcase size={20} />
                                                Business Verification
                                            </h2>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="company_registration">CAC Registration Number</Label>
                                                    <Input
                                                        id="company_registration"
                                                        placeholder="RC-123456"
                                                        value={formData.company_registration || ""}
                                                        onChange={(e) => setFormData({ ...formData, company_registration: e.target.value })}
                                                        className="bg-secondary"
                                                    />
                                                    <p className="text-xs text-muted-foreground">Required to post jobs</p>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor="company_website">Company Website</Label>
                                                    <Input
                                                        id="company_website"
                                                        type="url"
                                                        placeholder="https://example.com"
                                                        value={formData.company_website || ""}
                                                        onChange={(e) => setFormData({ ...formData, company_website: e.target.value })}
                                                        className="bg-secondary"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Billing Information */}
                                        <div className="bg-card border border-border rounded-xl p-6">
                                            <h2 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2">
                                                <CreditCard size={20} />
                                                Billing Information
                                            </h2>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="billing_email">Billing Email</Label>
                                                    <Input
                                                        id="billing_email"
                                                        type="email"
                                                        placeholder="billing@company.com"
                                                        value={formData.billing_email || ""}
                                                        onChange={(e) => setFormData({ ...formData, billing_email: e.target.value })}
                                                        className="bg-secondary"
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor="tax_id">Tax ID (TIN)</Label>
                                                    <Input
                                                        id="tax_id"
                                                        placeholder="TIN-12345678"
                                                        value={formData.tax_id || ""}
                                                        onChange={(e) => setFormData({ ...formData, tax_id: e.target.value })}
                                                        className="bg-secondary"
                                                    />
                                                </div>

                                                <div className="md:col-span-2 space-y-2">
                                                    <Label htmlFor="billing_address">Billing Address</Label>
                                                    <Textarea
                                                        id="billing_address"
                                                        placeholder="Billing address for invoices"
                                                        value={formData.billing_address || ""}
                                                        onChange={(e) => setFormData({ ...formData, billing_address: e.target.value })}
                                                        className="bg-secondary"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* Save Button */}
                                <div className="flex justify-end">
                                    <Button
                                        type="submit"
                                        variant="premium"
                                        size="lg"
                                        disabled={isSaving || isLoading}
                                    >
                                        {isSaving ? (
                                            <span className="flex items-center gap-2">
                                                <Loader2 size={18} className="animate-spin" />
                                                Saving...
                                            </span>
                                        ) : (
                                            "Save Changes"
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </TabsContent>

                        <TabsContent value="resume" className="space-y-6 mt-0">
                            <CVBuilderComponent hideHeader={true} />
                        </TabsContent>
                    </Tabs>
                </motion.div >
            </div >

            <MediaPickerModal
                open={isMediaPickerOpen}
                onOpenChange={setIsMediaPickerOpen}
                onSelect={handleMediaSelect}
                multiple={pickerConfig.multiple}
                collection={pickerConfig.type === "avatar" ? "avatars" : "default"}
                accept="images"
            />

            {/* Resume Completion Prompt */}
            <Dialog open={showResumePrompt} onOpenChange={setShowResumePrompt}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader className="flex flex-col items-center justify-center text-center space-y-4">
                        <div className="h-16 w-16 bg-primary/10 dark:bg-primary/20 rounded-full flex items-center justify-center">
                            <FileText className="h-10 w-10 text-primary dark:text-primary-foreground/90" />
                        </div>
                        <div className="space-y-2">
                            <DialogTitle className="text-2xl font-bold text-center">Profile Updated!</DialogTitle>
                            <DialogDescription className="text-base text-center">
                                Great job updating your personal details. To stand out to employers, make sure your professional resume is also up to date.
                            </DialogDescription>
                        </div>
                    </DialogHeader>
                    <DialogFooter className="flex flex-col sm:flex-row gap-3 sm:justify-center mt-4">
                        <Button
                            variant="outline"
                            className="w-full sm:w-auto px-6 h-11 rounded-xl"
                            onClick={() => setShowResumePrompt(false)}
                        >
                            Maybe Later
                        </Button>
                        <Button
                            className="w-full sm:w-auto px-10 h-11 rounded-xl shadow-lg shadow-primary/20"
                            onClick={() => {
                                setShowResumePrompt(false);
                                setSearchParams({ tab: "resume" });
                            }}
                        >
                            Update Resume
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default Profile;
