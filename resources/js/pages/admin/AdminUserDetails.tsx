import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Phone,
    MapPin,
    Calendar,
    Briefcase,
    FileText,
    Shield,
    Ban,
    CheckCircle,
    Activity,

    Edit,
    Printer,
    Download,
    Sparkles,
    CheckCircle2,
    XCircle,
    Info,
    TrendingUp
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import ModernTemplate from "@/components/resume-templates/ModernTemplate";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/hooks/useAdmin";
import { useConfirm } from "@/hooks/useConfirm";
import { formatDate, cn } from "@/lib/utils";
import axios from "axios";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

const AdminUserDetails = () => {
    const { isAdmin } = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const jobId = searchParams.get("job_id");

    const [user, setUser] = useState<any>(null);
    const [summary, setSummary] = useState<any>(null);
    const [matchBreakdown, setMatchBreakdown] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { toggleUserStatus, approveUpgrade, rejectUpgrade, updateUser } = useAdmin();
    const { confirm } = useConfirm();

    // Edit State
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        role: "user",
        account_type: "individual",
    });

    // Reject State
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [rejectReason, setRejectReason] = useState("");

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const { data } = await axios.get(`/admin/users/${id}${jobId ? `?job_id=${jobId}` : ""}`);
                setUser(data.user);
                setSummary(data.summary);
                setMatchBreakdown(data.match_breakdown);
            } catch (error) {
                toast.error("Failed to fetch user details");
                navigate("/dashboard/admin/users");
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchUser();
    }, [id, navigate]);

    const handleEditClick = () => {
        if (!user) return;
        setFormData({
            name: user.name,
            email: user.email,
            role: user.role,
            account_type: user.account_type,
        });
        setIsEditOpen(true);
    };

    const handleSaveUser = async () => {
        if (!user) return;

        const result = await updateUser(user.id, {
            name: formData.name,
            role: formData.role as any,
            account_type: formData.account_type as any,
        });

        if (result.success) {
            toast.success("User updated successfully");
            setIsEditOpen(false);
            setUser({ ...user, ...result.user });
        } else {
            toast.error(result.error || "Failed to update user");
        }
    };

    const handleApproveUpgrade = async () => {
        if (!user) return;
        const confirmed = await confirm({
            title: "Approve Company Upgrade",
            description: `Are you sure you want to approve ${user.name} for a Company account?`,
            confirmText: "Approve Upgrade",
            variant: "default", // or "emerald" if we supported it, but "default" is safe
        });

        if (confirmed) {
            const result = await approveUpgrade(user.id);
            if (result.success) {
                toast.success("Upgrade approved successfully");
                setUser({ ...user, verification_status: 'verified', account_type: 'company' });
            } else {
                toast.error(result.error || "Failed to approve upgrade");
            }
        }
    };

    const handleRejectClick = () => {
        setRejectReason("");
        setRejectDialogOpen(true);
    };

    const handleConfirmReject = async () => {
        if (!user || !rejectReason) return;

        const result = await rejectUpgrade(user.id, rejectReason);
        if (result.success) {
            toast.success("Upgrade rejected successfully");
            setRejectDialogOpen(false);
            setUser({ ...user, verification_status: 'rejected' });
        } else {
            toast.error(result.error || "Failed to reject upgrade");
        }
    };

    const [previewOpen, setPreviewOpen] = useState(false);
    const [resumeData, setResumeData] = useState<any>(null);

    const handleDownloadCv = async () => {
        if (!user) return;
        try {
            const response = await axios.get(`/admin/users/${user.id}/cv`, {
                responseType: 'blob',
            });

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;

            // Try to get filename from content-disposition header if available, else default
            const contentDisposition = response.headers['content-disposition'];
            let filename = `resume-${user.name.replace(/\s+/g, '-').toLowerCase()}.pdf`;
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
                if (filenameMatch && filenameMatch.length === 2)
                    filename = filenameMatch[1];
            }

            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error(error);
            toast.error("Failed to download CV. It may not exist.");
        }
    };

    const handlePreviewCv = () => {
        if (!user || !user.resumes || user.resumes.length === 0) return;

        const resume = user.resumes[0]; // Get primary or first resume
        const formattedData = {
            ...resume,
            user: {
                name: user.name,
                email: user.email,
                phone: user.profile?.phone,
                avatar: user.avatar ? `/storage/${user.avatar}` : null,
            },
            location: user.profile?.city || user.profile?.state || "N/A"
        };

        setResumeData(formattedData);
        setPreviewOpen(true);
    };



    const handleStatusToggle = async () => {
        if (!user) return;
        await toggleUserStatus(user.id);
        setUser({ ...user, is_active: !user.is_active });
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="max-w-5xl mx-auto space-y-6">
                    <Skeleton className="h-40 w-full rounded-xl" />
                    <Skeleton className="h-96 w-full rounded-xl" />
                </div>
            </DashboardLayout>
        );
    }

    if (!user) return null;

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto space-y-8 pb-20">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard/admin/users")}>
                        <ArrowLeft size={20} />
                    </Button>
                    <h1 className="text-2xl font-bold font-heading">User Profile Audit</h1>
                </div>

                {/* Header Card */}
                <div className="bg-card border border-border rounded-xl p-8 flex flex-col md:flex-row items-center md:items-start gap-8">
                    <Avatar className="h-32 w-32 border-4 border-background">
                        <AvatarImage src={`/storage/${user.avatar}`} />
                        <AvatarFallback className="text-4xl bg-primary/10 text-primary font-bold">
                            {user.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 text-center md:text-left space-y-4">
                        <div>
                            <h2 className="text-3xl font-bold">{user.name}</h2>
                            <p className="text-muted-foreground font-medium">{user.email}</p>
                        </div>

                        <div className="flex flex-wrap justify-center md:justify-start gap-3">
                            <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className="uppercase tracking-wider">
                                {user.role}
                            </Badge>
                            <Badge variant="outline" className="capitalize">
                                {user.account_type || 'individual'}
                            </Badge>
                            <Badge variant={user.is_active ? 'outline' : 'destructive'} className={user.is_active ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5' : ''}>
                                {user.is_active ? 'Active Account' : 'Suspended'}
                            </Badge>
                        </div>

                        <div className="flex flex-wrap justify-center md:justify-start gap-6 text-sm text-muted-foreground pt-2">
                            <div className="flex items-center gap-2">
                                <Calendar size={16} /> Joined {formatDate(user.created_at)}
                            </div>
                            {user.profile?.phone && (
                                <div className="flex items-center gap-2">
                                    <Phone size={16} /> {user.profile.phone}
                                </div>
                            )}
                            {(user.profile?.city || user.profile?.state) && (
                                <div className="flex items-center gap-2">
                                    <MapPin size={16} /> {user.profile?.city}, {user.profile?.state}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 min-w-[160px]">
                        {isAdmin && (
                            <>
                                {user.verification_status === 'pending' && (
                                    <>
                                        <Button className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700" onClick={handleApproveUpgrade}>
                                            <CheckCircle size={16} /> Approve Upgrade
                                        </Button>
                                        <Button variant="destructive" className="w-full gap-2" onClick={handleRejectClick}>
                                            <Ban size={16} /> Reject Upgrade
                                        </Button>
                                    </>
                                )}
                                {user.account_type === 'individual' && user.verification_status === 'verified' && (
                                    <Button className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700" onClick={handleApproveUpgrade}>
                                        <CheckCircle size={16} /> Upgrade to Company
                                    </Button>
                                )}
                                {user.account_type === 'company' && (
                                    <Button variant="destructive" className="w-full gap-2" onClick={handleRejectClick}>
                                        <Ban size={16} /> Downgrade to Individual
                                    </Button>
                                )}

                                <Button variant="outline" className="w-full gap-2" onClick={handleEditClick}>
                                    <Edit size={16} /> Edit Profile
                                </Button>

                                <Button
                                    variant={user.is_active ? "outline" : "default"}
                                    className={`w-full gap-2 ${user.is_active ? 'text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200' : ''}`}
                                    onClick={handleStatusToggle}
                                >
                                    {user.is_active ? <Ban size={16} /> : <CheckCircle size={16} />}
                                    {user.is_active ? 'Suspend User' : 'Activate User'}
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                {/* Match Insights - New Section */}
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
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x border-b">
                                    {/* Skill Match - Velocity */}
                                    <div className="p-6 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Skill Velocity</span>
                                            <TrendingUp size={14} className="text-emerald-500" />
                                        </div>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-3xl font-black">{matchBreakdown.skills.percent}%</span>
                                            <span className="text-xs font-bold text-muted-foreground">match</span>
                                        </div>
                                        <Progress value={matchBreakdown.skills.percent} className="h-1.5 bg-muted" />
                                        {matchBreakdown.skills.missing?.length > 0 && (
                                            <p className="text-[10px] text-muted-foreground font-medium italic">
                                                Missing: {matchBreakdown.skills.missing.slice(0, 3).join(', ')}...
                                            </p>
                                        )}
                                    </div>

                                    {/* Experience Fit */}
                                    <div className="p-6 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Experience Fit</span>
                                            {matchBreakdown.experience.passed ? <CheckCircle2 size={14} className="text-emerald-500" /> : <XCircle size={14} className="text-rose-500" />}
                                        </div>
                                        <p className="text-sm font-bold leading-tight">
                                            {matchBreakdown.experience.passed
                                                ? "Exceeds role tenure requirements."
                                                : matchBreakdown.experience.message || "Tenure mismatch identified."}
                                        </p>
                                        <Badge variant="outline" className={cn(
                                            "text-[9px] font-black tracking-widest uppercase",
                                            matchBreakdown.experience.passed ? "text-emerald-600 border-emerald-100 bg-emerald-50/50" : "text-rose-600 border-rose-100 bg-rose-50/50"
                                        )}>
                                            {matchBreakdown.experience.passed ? "Verified" : "Gap detected"}
                                        </Badge>
                                    </div>

                                    {/* Location & Type */}
                                    <div className="p-6 space-y-3 lg:col-span-1 sm:col-span-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Logistics Alignment</span>
                                            <MapPin size={14} className="text-blue-500" />
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-xs font-bold">
                                                {matchBreakdown.location.passed ? <CheckCircle2 size={12} className="text-emerald-500" /> : <Info size={12} className="text-amber-500" />}
                                                <span>{matchBreakdown.location.passed ? "Local / Remote match" : "Relocation required"}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs font-bold">
                                                {matchBreakdown.job_type.passed ? <CheckCircle2 size={12} className="text-emerald-500" /> : <Info size={12} className="text-amber-500" />}
                                                <span>{matchBreakdown.job_type.passed ? "Availability match" : "Preference mismatch"}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Compatibility Summary */}
                                <div className="p-4 bg-muted/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-background p-2 rounded-xl border font-black text-xl shadow-sm">
                                            {Math.round((matchBreakdown.education.score + matchBreakdown.experience.score + matchBreakdown.skills.score + matchBreakdown.job_type.score + matchBreakdown.location.score))}
                                            <span className="text-[10px] text-muted-foreground ml-1">pts</span>
                                        </div>
                                        <div>
                                            <p className="text-sm font-black">Overall Compatibility</p>
                                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Aggregate Score Matrix</p>
                                        </div>
                                    </div>
                                    <div className="text-[10px] font-bold text-muted-foreground max-w-sm text-right hidden lg:block">
                                        Weights: Edu (40%), Skills (30%), Exp (20%), Logistics (10%).
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </section>
                )}

                <Tabs defaultValue="overview" className="space-y-6">
                    <TabsList>
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="activity">Activity Log</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-6">
                        {/* Stats Summary */}
                        {summary && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <Card>
                                    <CardContent className="p-4 flex flex-col items-center text-center">
                                        <p className="text-xs text-muted-foreground uppercase font-bold">Jobs Posted</p>
                                        <p className="text-2xl font-bold mt-1">{summary.jobs_posted}</p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="p-4 flex flex-col items-center text-center">
                                        <p className="text-xs text-muted-foreground uppercase font-bold">Applications</p>
                                        <p className="text-2xl font-bold mt-1">{summary.jobs_applied}</p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="p-4 flex flex-col items-center text-center">
                                        <p className="text-xs text-muted-foreground uppercase font-bold">Bookings</p>
                                        <p className="text-2xl font-bold mt-1">{summary.bookings}</p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="p-4 flex flex-col items-center text-center">
                                        <p className="text-xs text-muted-foreground uppercase font-bold">Design Projects</p>
                                        <p className="text-2xl font-bold mt-1">{summary.design_projects}</p>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {user.account_type === 'company' && (
                                <Card className="md:col-span-2 border-l-4 border-l-blue-500">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                            <Briefcase size={20} className="text-blue-500" />
                                            Company Information
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid md:grid-cols-2 gap-6">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Company Name</p>
                                            <p className="text-lg font-semibold">{user.company_name || user.profile?.company_name || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Verification Status</p>
                                            <Badge
                                                variant={user.verification_status === 'verified' ? 'default' : user.verification_status === 'rejected' ? 'destructive' : 'secondary'}
                                                className="uppercase"
                                            >
                                                {user.verification_status || 'Unverified'}
                                            </Badge>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <Briefcase size={20} className="text-primary" />
                                        Professional Details
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Bio</p>
                                        <p className="text-sm leading-relaxed">{user.profile?.bio || "No bio provided"}</p>
                                    </div>
                                    {(user.profile?.cv_file || (user.resumes && user.resumes.length > 0)) && (
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Resume / CV</p>
                                            <div className="bg-muted/30 p-3 rounded-lg border border-dashed flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <FileText size={18} className="text-muted-foreground" />
                                                    <span className="text-sm font-medium">
                                                        {user.profile?.cv_file ? "Uploaded CV" : "Digital Resume Profile"}
                                                    </span>
                                                </div>
                                                {user.profile?.cv_file ? (
                                                    <Button variant="link" size="sm" onClick={handleDownloadCv}>
                                                        <Download size={16} className="mr-2" /> Download PDF
                                                    </Button>
                                                ) : (
                                                    user.resumes && user.resumes.length > 0 ? (
                                                        <Button variant="link" size="sm" onClick={handlePreviewCv}>
                                                            <Printer size={16} className="mr-2" /> Preview CV
                                                        </Button>
                                                    ) : (
                                                        <Button variant="link" size="sm" disabled className="opacity-50 cursor-not-allowed">
                                                            No PDF
                                                        </Button>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <Shield size={20} className="text-primary" />
                                        Security & Access
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 bg-muted/20 rounded-xl text-center">
                                            <p className="text-xs font-bold text-muted-foreground uppercase mb-1">Email Verified</p>
                                            <p className={`font-bold ${user.email_verified_at ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                {user.email_verified_at ? 'Verified' : 'Pending'}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-muted/20 rounded-xl text-center">
                                            <p className="text-xs font-bold text-muted-foreground uppercase mb-1">Role Level</p>
                                            <p className="font-bold capitalize">{user.role}</p>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t">
                                        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Login Methods</p>
                                        <div className="flex gap-2">
                                            {user.google_id && <Badge variant="secondary">Google</Badge>}
                                            <Badge variant="secondary">Email/Password</Badge>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="activity">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <Activity size={20} className="text-primary" />
                                    Recent Activity
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-12 text-muted-foreground">
                                    No recent activity logs found for this user.
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>
                            Make changes to the user's profile and permissions.
                        </DialogDescription>
                    </DialogHeader>
                    {user && (
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Name</Label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input
                                    value={formData.email}
                                    disabled
                                    className="bg-muted"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Role</Label>
                                    <Select
                                        value={formData.role}
                                        onValueChange={(val) => setFormData({ ...formData, role: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="user">User</SelectItem>
                                            <SelectItem value="staff">Staff</SelectItem>
                                            <SelectItem value="admin">Admin</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Account Type</Label>
                                    <Select
                                        value={formData.account_type}
                                        onValueChange={(val) => setFormData({ ...formData, account_type: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="individual">Individual</SelectItem>
                                            <SelectItem value="company">Company</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveUser}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject Upgrade Request</DialogTitle>
                        <DialogDescription>
                            Please provide a reason for rejecting this upgrade request.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Reason <span className="text-red-500">*</span></Label>
                            <Input
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="e.g. Incomplete company details provided."
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleConfirmReject} disabled={!rejectReason}>Reject Request</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Resume Preview Dialog */}
            <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto w-full p-0 gap-0">
                    <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-background border-b">
                        <DialogTitle>Digital CV Preview</DialogTitle>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => window.print()}>
                                <Printer size={16} className="mr-2" /> Print / Save PDF
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => setPreviewOpen(false)}>
                                <span className="sr-only">Close</span>
                                <ArrowLeft size={18} className="rotate-180" />
                            </Button>
                        </div>
                    </div>
                    <div className="bg-slate-100 p-8 flex justify-center min-h-[500px]">
                        <div className="bg-white shadow-xl w-full max-w-[210mm] origin-top">
                            {resumeData && <ModernTemplate data={resumeData} />}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
};

export default AdminUserDetails;
