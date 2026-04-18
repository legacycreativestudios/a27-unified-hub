import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
    Building2, MapPin, Calendar,
    FileText, Loader2, CheckCircle2,
    Clock, XCircle,
    Briefcase, Sparkles,
    MoreHorizontal
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useJobs, JobInvitation } from "@/hooks/useJobs";
import CandidateLayout from "@/components/recruitment/CandidateLayout";
import { toast } from "sonner";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const InvitationStatusBadge = ({ status }: { status: string }) => {
    const config = {
        'pending': { color: 'text-amber-600 bg-amber-500/10 border-amber-500/20', icon: Clock, label: 'Invitation Pending' },
        'accepted': { color: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20', icon: CheckCircle2, label: 'Accepted' },
        'rejected': { color: 'text-rose-600 bg-rose-500/10 border-rose-500/20', icon: XCircle, label: 'Declined' },
        'expired': { color: 'text-gray-600 bg-gray-500/10 border-gray-500/20', icon: Clock, label: 'Expired' },
    }[status] || { color: 'text-gray-600 bg-gray-500/10 border-gray-500/20', icon: FileText, label: status };

    const Icon = config.icon;

    return (
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${config.color} w-fit`}>
            <Icon size={14} />
            <span className="text-xs font-semibold uppercase tracking-wide">{config.label}</span>
        </div>
    );
};

const CandidateInvitations = () => {
    const { fetchInvitations, acceptInvitation, rejectInvitation, isLoading } = useJobs();
    const [invitations, setInvitations] = React.useState<JobInvitation[]>([]);
    const [error, setError] = React.useState<string | null>(null);
    const navigate = useNavigate();

    const handleRefresh = async () => {
        setError(null);
        try {
            const result = await fetchInvitations();
            console.log("Invitations API response:", result);

            if (!result) {
                setError("No response from server");
                return;
            }

            // Handle both Laravel paginated response and direct array
            let invitationData: JobInvitation[] = [];
            if (result.data && Array.isArray(result.data)) {
                invitationData = result.data;
            } else if (Array.isArray(result)) {
                invitationData = result;
            } else {
                console.warn("Unexpected invitations data format:", result);
            }

            setInvitations(invitationData);
        } catch (err: any) {
            console.error("Error refreshing invitations:", err);
            setError(err.message || "Failed to load invitations");
        }
    };

    useEffect(() => {
        handleRefresh();
    }, [fetchInvitations]);

    const handleAccept = async (invite: JobInvitation) => {
        const success = await acceptInvitation(invite.id);
        if (success) {
            toast.success("Invitation accepted! Redirecting to application...");
            setTimeout(() => {
                navigate(`/jobs/${invite.job?.slug || invite.job_id}?action=apply`);
            }, 1000);
        } else {
            toast.error("Failed to accept invitation");
        }
    };

    const handleReject = async (id: number) => {
        const success = await rejectInvitation(id);
        if (success) {
            toast.success("Invitation declined");
            handleRefresh();
        } else {
            toast.error("Failed to decline invitation");
        }
    };

    return (
        <CandidateLayout>
            <div className="space-y-6 max-w-4xl mx-auto font-body">
                <div className="flex items-center justify-between mb-2">
                    <div>
                        <h1 className="text-2xl font-bold font-heading flex items-center gap-2">
                            Job Invitations
                            <span className="text-[10px] bg-amber-500/10 text-amber-600 border border-amber-500/20 px-2 py-0.5 rounded-full font-black tracking-widest uppercase italic">Beta</span>
                        </h1>
                        <p className="text-muted-foreground text-sm">Review jobs you've been invited to apply for</p>
                    </div>
                </div>

                {error && (
                    <Card className="border-destructive/20 bg-destructive/5 text-destructive p-4 flex items-center gap-3">
                        <XCircle className="h-5 w-5" />
                        <p className="text-sm font-medium">{error}</p>
                        <Button variant="outline" size="sm" onClick={handleRefresh} className="ml-auto h-8 hover:bg-destructive/10 border-destructive/20">
                            Try Again
                        </Button>
                    </Card>
                )}

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 space-y-4">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-muted-foreground text-sm animate-pulse">Loading invitations...</p>
                    </div>
                ) : invitations.length === 0 ? (
                    <Card className="text-center py-12 border-dashed">
                        <CardContent>
                            <div className="bg-amber-500/5 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Sparkles className="h-8 w-8 text-amber-500" />
                            </div>
                            <h3 className="text-lg font-bold mb-1 font-heading">No invitations yet</h3>
                            <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto font-body">
                                Employers who value your skills will send you invitations here. Keep your profile updated to increase your visibility!
                            </p>
                            <Button asChild size="sm" className="rounded-full px-6">
                                <Link to="/dashboard/profile?tab=resume">Update Portfolio</Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4">
                        {invitations.map((invite) => (
                            <motion.div
                                key={invite.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Card className="overflow-hidden border-border/50 hover:border-primary/30 transition-all duration-200 group">
                                    <div className="p-4 sm:p-5">
                                        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                                            {/* Employer Info */}
                                            <div className="flex gap-4 items-center">
                                                <div className="h-12 w-12 rounded-xl bg-secondary/50 border border-border flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                    {invite.employer?.avatar ? (
                                                        <img src={invite.employer.avatar} alt="" className="h-full w-full object-cover" />
                                                    ) : (
                                                        <Building2 className="h-6 w-6 text-muted-foreground" />
                                                    )}
                                                </div>

                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h3 className="font-bold text-base hover:text-primary transition-colors line-clamp-1 font-heading">
                                                            <Link to={`/jobs/${invite.job?.slug || invite.job_id}`}>
                                                                {invite.job?.title}
                                                            </Link>
                                                        </h3>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground font-body">
                                                        <span className="flex items-center gap-1 font-medium text-foreground/70">
                                                            <Building2 size={12} />
                                                            {invite.employer?.company_name}
                                                        </span>
                                                        <span className="text-border">•</span>
                                                        <span className="flex items-center gap-1">
                                                            <MapPin size={12} />
                                                            {invite.job?.location}
                                                        </span>
                                                        <span className="text-border">•</span>
                                                        <span className="flex items-center gap-1">
                                                            <Calendar size={12} />
                                                            {format(new Date(invite.created_at), 'MMM d, yyyy')}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end mt-2 sm:mt-0">
                                                <InvitationStatusBadge status={invite.status} />

                                                {invite.status === 'pending' ? (
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            size="sm"
                                                            className="h-8 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 font-bold text-[10px] uppercase tracking-wider"
                                                            onClick={() => handleAccept(invite)}
                                                        >
                                                            Accept
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 px-4 rounded-full font-bold text-[10px] uppercase tracking-wider"
                                                            onClick={() => handleReject(invite.id)}
                                                        >
                                                            Decline
                                                        </Button>
                                                    </div>
                                                ) : invite.status === 'accepted' ? (
                                                    <Button asChild size="sm" className="h-8 px-4 rounded-full bg-primary font-bold text-[10px] uppercase tracking-wider">
                                                        <Link to={`/jobs/${invite.job?.slug || invite.job_id}?action=apply`}>
                                                            Apply Now
                                                        </Link>
                                                    </Button>
                                                ) : (
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                                                                <MoreHorizontal size={16} />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem asChild>
                                                                <Link to={`/jobs/${invite.job?.slug || invite.job_id}`}>View Job Details</Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link to={`/employer/${invite.employer?.id}`}>View Company</Link>
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </CandidateLayout>
    );
};

export default CandidateInvitations;
