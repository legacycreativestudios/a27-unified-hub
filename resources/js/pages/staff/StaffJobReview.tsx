import { useState, useEffect } from "react";
import { toast } from "sonner";
import axios from "axios";
import {
    ArrowLeft,
    Check,
    X,
    Briefcase,
    MapPin,
    DollarSign,
    Calendar,
    Globe,
    Loader2,
    CheckCircle,
    XCircle
} from "lucide-react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";

// No mock data needed anymore

const StaffJobReview = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [job, setJob] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [notes, setNotes] = useState("");

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const { data } = await axios.get(`/staff/item/job/${id}`);
                setJob(data.item);
            } catch (err: any) {
                toast.error(err.response?.data?.message || "Failed to load job details");
                navigate(user?.role === 'admin' ? '/dashboard/admin/jobs' : '/dashboard/staff');
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchJob();
    }, [id, navigate, user]);

    const handleApprove = async () => {
        setIsProcessing(true);
        try {
            await axios.post(`/staff/approve/job/${id}`, { notes });
            toast.success("Job posting approved successfully");
            // Refresh local state
            setJob({ ...job, status: 'active' });
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to approve job");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleReject = async () => {
        if (!notes) {
            toast.error("Please provide a reason for rejection in the notes field");
            return;
        }

        setIsProcessing(true);
        try {
            await axios.post(`/staff/reject/job/${id}`, { notes });
            toast.success("Job posting rejected");
            setJob({ ...job, status: 'rejected' });
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to reject job");
        } finally {
            setIsProcessing(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground animate-pulse">Loading Review Portal...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (!job) return null;

    const backPath = user?.role === 'admin' ? '/dashboard/admin/jobs' : '/dashboard/staff';

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link to={backPath}>
                            <ArrowLeft size={20} />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold font-heading">
                            Review Job Posting
                        </h1>
                        <p className="text-muted-foreground">
                            ID: #{id} • Submitted by {job.employer?.company_name || job.company || 'Employer'}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-card border border-border rounded-xl p-6 space-y-6">
                            <div className="flex items-start justify-between">
                                <div className="space-y-1">
                                    <h2 className="text-xl font-bold">{job.title}</h2>
                                    {job.employer && (
                                        <div className="flex items-center gap-2 text-primary mt-1">
                                            <Briefcase size={16} />
                                            <span className="font-medium">{job.employer.company_name}</span>
                                        </div>
                                    )}
                                </div>
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        "px-3 py-1 font-bold uppercase tracking-wider text-[10px]",
                                        job.status === 'pending' ? "text-amber-500 border-amber-500/50 bg-amber-500/10" :
                                            job.status === 'active' ? "text-emerald-500 border-emerald-500/50 bg-emerald-500/10" :
                                                "text-rose-500 border-rose-500/50 bg-rose-500/10"
                                    )}
                                >
                                    {job.status === 'pending' ? "Pending Review" : job.status === 'active' ? "Approved" : "Rejected"}
                                </Badge>
                            </div>

                            <Separator />

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                        <MapPin size={14} /> Location
                                    </div>
                                    <p className="font-medium">{job.location}</p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                        <Calendar size={14} /> Type
                                    </div>
                                    <p className="font-medium capitalize">{job.job_type?.replace('-', ' ')}</p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                        <DollarSign size={14} /> Salary Range
                                    </div>
                                    <p className="font-medium">
                                        {job.salary_min ? `₦${(job.salary_min / 1000).toFixed(0)}k - ₦${(job.salary_max / 1000).toFixed(0)}k` : 'Negotiable'}
                                    </p>
                                </div>
                                {job.website && (
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                            <Globe size={14} /> Website
                                        </div>
                                        <a href={job.website} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-500 hover:underline flex items-center gap-1">
                                            {job.website.replace(/^https?:\/\//, '')}
                                        </a>
                                    </div>
                                )}
                            </div>

                            <Separator />

                            <div className="space-y-3">
                                <h3 className="font-semibold">Job Description</h3>
                                <div
                                    className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground"
                                    dangerouslySetInnerHTML={{ __html: job.description }}
                                />
                                {job.requirements && (
                                    <>
                                        <h3 className="font-semibold mt-6">Requirements</h3>
                                        <div className="text-sm text-muted-foreground bg-muted/30 p-4 rounded-lg whitespace-pre-wrap border border-dashed">
                                            {job.requirements}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Actions */}
                    <div className="space-y-4">
                        <div className="bg-card border border-border rounded-xl p-6 space-y-4 sticky top-24">
                            <h3 className="font-semibold">Moderation Actions</h3>

                            {job.status === 'pending' ? (
                                <>
                                    <Button
                                        className="w-full bg-emerald-600 hover:bg-emerald-700 font-bold"
                                        onClick={handleApprove}
                                        disabled={isProcessing}
                                    >
                                        {isProcessing ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} className="mr-2" />}
                                        Approve Listing
                                    </Button>

                                    <Button
                                        variant="outline"
                                        className="w-full text-rose-500 border-rose-200 hover:bg-rose-50 font-bold"
                                        onClick={handleReject}
                                        disabled={isProcessing}
                                    >
                                        <X size={18} className="mr-2" /> Reject Listing
                                    </Button>

                                    <Separator />

                                    <div className="space-y-2">
                                        <p className="text-xs font-bold uppercase text-muted-foreground">Review Notes</p>
                                        <textarea
                                            className="w-full min-h-[100px] p-3 rounded-lg bg-secondary text-sm border-0 focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/50"
                                            placeholder="Add internal notes about this listing (required for rejection)..."
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                        />
                                    </div>
                                </>
                            ) : (
                                <div className="space-y-4 text-center py-4 bg-muted/20 rounded-xl border border-dashed">
                                    <div className={cn(
                                        "mx-auto h-12 w-12 rounded-full flex items-center justify-center",
                                        job.status === 'active' ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
                                    )}>
                                        {job.status === 'active' ? <CheckCircle size={24} /> : <XCircle size={24} />}
                                    </div>
                                    <div>
                                        <p className="font-black text-sm uppercase tracking-widest">
                                            {job.status === 'active' ? 'Approved' : 'Rejected'}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            This listing has already been moderated.
                                        </p>
                                    </div>
                                    {job.status === 'active' && (
                                        <Button variant="link" size="sm" className="font-bold text-primary" asChild>
                                            <Link to={`/jobs/${job.slug || job.id}`}>View Live Job Listing</Link>
                                        </Button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default StaffJobReview;
