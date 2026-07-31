import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
    Building2, MapPin, Calendar,
    Loader2, Clock, Briefcase,
    MoreHorizontal, Star, CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useJobs, JobApplication } from "@/hooks/useJobs";
import OfferAcceptanceModal from "@/components/recruitment/OfferAcceptanceModal";
import CandidateLayout from "@/components/recruitment/CandidateLayout";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Compact Status Badge Component
const CompactStatusBadge = ({ status }: { status: string }) => {
    const config = {
        'pending': { color: 'text-amber-500 bg-amber-500/5', label: 'Pending Review' },
        'reviewed': { color: 'text-blue-500 bg-blue-500/5', label: 'Reviewed' },
        'shortlisted': { color: 'text-purple-500 bg-purple-500/5', label: 'Shortlisted' },
        'interviewed': { color: 'text-orange-500 bg-orange-500/5', label: 'Interview' },
        'offered': { color: 'text-indigo-500 bg-indigo-500/5', label: 'Offered' },
        'hired': { color: 'text-emerald-500 bg-emerald-500/5', label: 'Hired' },
        'rejected': { color: 'text-rose-500 bg-rose-500/5', label: 'Rejected' },
        'withdrawn': { color: 'text-slate-500 bg-slate-500/5', label: 'Withdrawn' },
        'applied': { color: 'text-slate-500 bg-slate-500/5', label: 'Applied' },
    }[status] || { color: 'text-slate-500 bg-slate-500/5', label: status };

    return (
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${config.color} w-fit shrink-0`}>
            <span className="h-1 w-1 rounded-full bg-current" />
            <span>{config.label}</span>
        </div>
    );
};

const MyApplications = () => {
    const { fetchMyApplications } = useJobs();
    const [applications, setApplications] = React.useState<JobApplication[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [offerModal, setOfferModal] = React.useState<{ open: boolean; application: any }>({ open: false, application: null });

    const handleRefresh = async () => {
        setIsLoading(true);
        try {
            const data = await fetchMyApplications();
            if (data && data.data) {
                setApplications(data.data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        handleRefresh();
    }, [fetchMyApplications]);

    return (
        <CandidateLayout>
            <div className="space-y-8 max-w-4xl mx-auto">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold font-heading">My Applications</h1>
                        <p className="text-muted-foreground text-sm">Manage your job applications</p>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 space-y-4">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-muted-foreground text-sm animate-pulse">Loading...</p>
                    </div>
                ) : applications.length === 0 ? (
                    <div className="text-center py-20 border border-dashed rounded-[2rem]">
                        <div className="bg-primary/5 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Briefcase className="h-8 w-8 text-primary" />
                        </div>
                        <h3 className="text-lg font-bold mb-1">No applications yet</h3>
                        <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
                            You haven't applied to any jobs yet. Browse our open positions today.
                        </p>
                        <Button asChild size="sm" className="rounded-full px-6">
                            <Link to="/jobs">Browse Jobs</Link>
                        </Button>
                    </div>
                ) : (
                    <div className="divide-y divide-border/30">
                        {applications.map((app) => (
                            <motion.div
                                key={app.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2 }}
                                className="py-6 first:pt-0 last:pb-0"
                            >
                                <div>
                                    <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                                        {/* Job Info */}
                                        <div className="flex gap-4 items-center">
                                            <div className="h-10 w-10 rounded-xl bg-secondary/50 border border-border/50 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                {app.job?.employer?.avatar ? (
                                                    <img src={`/storage/${app.job.employer.avatar}`} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    <Building2 className="h-5 w-5 text-muted-foreground" />
                                                )}
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    <h3 className="font-bold text-base hover:text-primary transition-colors line-clamp-1">
                                                        <Link to={`/jobs/${app.job?.slug || app.job_id}`}>
                                                            {app.job?.title}
                                                        </Link>
                                                    </h3>
                                                    {app.status === 'hired' && (
                                                        <Badge className="bg-emerald-600/10 text-emerald-500 border-none shadow-none h-4 px-1.5 text-[9px] font-bold">HIRED</Badge>
                                                    )}
                                                </div>

                                                <div className="flex flex-wrap items-center gap-x-2.5 text-xs text-muted-foreground">
                                                    <span className="font-semibold text-foreground/70">
                                                        {app.job?.employer?.company_name}
                                                    </span>
                                                    <span className="opacity-30">•</span>
                                                    <span className="flex items-center gap-1">
                                                        <MapPin size={11} className="opacity-60" />
                                                        {app.job?.location}
                                                    </span>
                                                    <span className="opacity-30">•</span>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar size={11} className="opacity-60" />
                                                        {format(new Date(app.created_at), 'MMM d')}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Status & Actions */}
                                        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end mt-2 sm:mt-0">
                                            {app.status === 'offered' && (
                                                <Button
                                                    size="sm"
                                                    className="h-8 px-4 bg-primary text-primary-foreground font-black uppercase text-[10px] tracking-wider animate-pulse hover:animate-none rounded-full shadow-sm"
                                                    onClick={() => setOfferModal({ open: true, application: app })}
                                                >
                                                    Sign Offer
                                                </Button>
                                            )}
                                            <CompactStatusBadge status={app.status || 'pending'} />

                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                                                        <MoreHorizontal size={16} />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem asChild>
                                                        <Link to={`/jobs/${app.job?.slug || app.job_id}`}>View Job Details</Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <Link to={`/employer/${app.job?.employer?.id}`}>View Company</Link>
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>

                                    {/* Interview Details (Compact) */}
                                    {app.status === 'interviewed' && (
                                        <div className="mt-4 pl-4 border-l-2 border-orange-500/60 py-1 space-y-3">
                                            {app.interview ? (
                                                <div className="space-y-3">
                                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="text-sm">
                                                                <span className="font-bold text-foreground block leading-tight">
                                                                    Interview: {format(new Date(app.interview.scheduled_at), 'MMM d, h:mm a')}
                                                                </span>
                                                                <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider">
                                                                    {app.interview.duration_minutes} min • {app.interview.type}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2 w-full sm:w-auto">
                                                            {app.interview.type === 'video' && (app.interview.meeting_link || app.interview.location) && (
                                                                <Button size="sm" className="h-7 px-3 text-[10px] uppercase font-bold tracking-wider bg-orange-600 hover:bg-orange-700 text-white flex-1 sm:flex-initial" asChild>
                                                                    <a href={app.interview.meeting_link || app.interview.location} target="_blank" rel="noopener noreferrer">
                                                                        Join Meeting
                                                                    </a>
                                                                </Button>
                                                            )}
                                                            {app.interview.type === 'in-person' && app.interview.location && (
                                                                <Button variant="outline" size="sm" className="h-7 text-[10px] uppercase font-bold tracking-wider border-orange-200 text-orange-700 hover:bg-orange-50 flex-1 sm:flex-initial bg-transparent" asChild>
                                                                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(app.interview.location)}`} target="_blank" rel="noopener noreferrer">
                                                                        Directions
                                                                    </a>
                                                                </Button>
                                                            )}
                                                            {app.interview.type === 'phone' && (
                                                                <div className="text-[9px] font-bold text-orange-600 bg-orange-500/10 px-2 py-0.5 rounded w-fit uppercase tracking-tight shrink-0">
                                                                    Phone Interview
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Assessment Section */}
                                                    {app.interview.feedback && (
                                                        <div className="bg-muted/10 p-3 rounded-xl border border-border/30 max-w-2xl">
                                                            <div className="flex items-center justify-between mb-1.5">
                                                                    <span className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Interview Assessment</span>
                                                                <div className="flex gap-0.5">
                                                                    {[1, 2, 3, 4, 5].map(star => (
                                                                        <Star key={star} className={`h-2.5 w-2.5 ${star <= app.interview!.feedback!.rating ? 'fill-yellow-500 text-yellow-500' : 'text-muted-foreground/20'}`} />
                                                                    ))}
                                                                </div>
                                                            </div>
                                                            <p className="text-xs text-foreground/80 leading-relaxed italic">
                                                                "{app.interview.feedback.feedback}"
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-xs text-orange-600/80 font-semibold">
                                                    <Clock size={12} />
                                                    <span>Interview details coming soon...</span>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Hired Note (Compact) */}
                                    {app.status === 'hired' && (
                                        <div className="mt-4 pl-4 border-l-2 border-emerald-500/60 py-1">
                                            <div className="flex items-center gap-2 text-xs text-emerald-600 font-semibold">
                                                <CheckCircle2 size={14} className="text-emerald-500" />
                                                <span>You have been selected for this role! Check your email for next steps.</span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Rejection Note (Compact) */}
                                    {app.status === 'rejected' && app.employer_notes && (
                                        <div className="mt-4 pl-4 border-l-2 border-rose-500/60 py-1">
                                            <p className="text-xs text-rose-600/80 italic">
                                                <span className="font-semibold not-italic">Feedback:</span> {app.employer_notes}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {offerModal.application && (
                <OfferAcceptanceModal
                    open={offerModal.open}
                    onOpenChange={(open) => setOfferModal({ ...offerModal, open })}
                    application={offerModal.application}
                    onSuccess={() => {
                        handleRefresh();
                    }}
                />
            )}
        </CandidateLayout>
    );
};

export default MyApplications;
