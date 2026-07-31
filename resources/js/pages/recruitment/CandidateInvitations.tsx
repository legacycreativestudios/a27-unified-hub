import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
    Building2, MapPin, Calendar,
    Loader2, XCircle, Sparkles,
    MoreHorizontal
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
        'pending': { color: 'text-amber-500 bg-amber-500/5', label: 'Invitation Pending' },
        'accepted': { color: 'text-emerald-500 bg-emerald-500/5', label: 'Accepted' },
        'rejected': { color: 'text-rose-500 bg-rose-500/5', label: 'Declined' },
        'expired': { color: 'text-slate-500 bg-slate-500/5', label: 'Expired' },
    }[status] || { color: 'text-slate-500 bg-slate-500/5', label: status };

    return (
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${config.color} w-fit shrink-0`}>
            <span className="h-1 w-1 rounded-full bg-current" />
            <span>{config.label}</span>
        </div>
    );
};

const CandidateInvitations = () => {
    const { fetchInvitations, rejectInvitation } = useJobs();
    const [invitations, setInvitations] = React.useState<JobInvitation[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    const handleRefresh = async () => {
        setError(null);
        setIsLoading(true);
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
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        handleRefresh();
    }, [fetchInvitations]);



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
            <div className="space-y-8 max-w-4xl mx-auto font-body">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold font-heading flex items-center gap-2">
                            Job Invitations
                            <span className="text-[10px] bg-amber-500/10 text-amber-600 border border-amber-500/15 px-2 py-0.5 rounded-full font-black tracking-widest uppercase italic">Beta</span>
                        </h1>
                        <p className="text-muted-foreground text-sm">Review jobs you've been invited to apply for</p>
                    </div>
                </div>

                {error && (
                    <div className="border border-destructive/20 bg-destructive/5 text-destructive p-4 flex items-center gap-3 rounded-2xl">
                        <XCircle className="h-5 w-5" />
                        <p className="text-sm font-medium">{error}</p>
                        <Button variant="outline" size="sm" onClick={handleRefresh} className="ml-auto h-8 hover:bg-destructive/10 border-destructive/20 rounded-full">
                            Try Again
                        </Button>
                    </div>
                )}

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 space-y-4">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-muted-foreground text-sm animate-pulse">Loading invitations...</p>
                    </div>
                ) : invitations.length === 0 ? (
                    <div className="text-center py-20 border border-dashed rounded-[2rem]">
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
                    </div>
                ) : (
                    <div className="divide-y divide-border/30">
                        {invitations.map((invite) => (
                            <motion.div
                                key={invite.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2 }}
                                className="py-6 first:pt-0 last:pb-0"
                            >
                                <div>
                                    <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                                        {/* Employer Info */}
                                        <div className="flex gap-4 items-center">
                                            <div className="h-10 w-10 rounded-xl bg-secondary/50 border border-border/50 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                {invite.employer?.avatar ? (
                                                    <img src={invite.employer.avatar} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    <Building2 className="h-5 w-5 text-muted-foreground" />
                                                )}
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    <h3 className="font-bold text-base hover:text-primary transition-colors line-clamp-1 font-heading">
                                                        <Link to={`/jobs/${invite.job?.slug || invite.job_id}`}>
                                                            {invite.job?.title}
                                                        </Link>
                                                    </h3>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-x-2.5 text-xs text-muted-foreground font-body">
                                                    <span className="font-semibold text-foreground/70">
                                                        {invite.employer?.company_name}
                                                    </span>
                                                    <span className="opacity-30">•</span>
                                                    <span className="flex items-center gap-1">
                                                        <MapPin size={11} className="opacity-60" />
                                                        {invite.job?.location}
                                                    </span>
                                                    <span className="opacity-30">•</span>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar size={11} className="opacity-60" />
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
                                                        asChild
                                                        size="sm"
                                                        className="h-8 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 font-bold text-[10px] uppercase tracking-wider"
                                                    >
                                                        <Link to={`/jobs/${invite.job?.slug || invite.job_id}`}>
                                                            View & Apply
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-8 px-4 rounded-full font-bold text-[10px] uppercase tracking-wider bg-transparent"
                                                        onClick={() => handleReject(invite.id)}
                                                    >
                                                        Decline
                                                    </Button>
                                                </div>
                                            ) : (invite.status === 'accepted' && !invite.has_applied) ? (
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
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </CandidateLayout>
    );
};

export default CandidateInvitations;
