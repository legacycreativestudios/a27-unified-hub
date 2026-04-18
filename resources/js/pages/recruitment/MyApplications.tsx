import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
    Building2, MapPin, Calendar,
    FileText, Loader2, CheckCircle2,
    Clock, XCircle,
    Briefcase, Mail,
    MoreHorizontal, Star, Video, Phone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
        'pending': { color: 'text-yellow-600 bg-yellow-500/10 border-yellow-500/20', icon: Clock, label: 'Pending Review' },
        'reviewed': { color: 'text-blue-600 bg-blue-500/10 border-blue-500/20', icon: FileText, label: 'Reviewed' },
        'shortlisted': { color: 'text-purple-600 bg-purple-500/10 border-purple-500/20', icon: Briefcase, label: 'Shortlisted' },
        'interviewed': { color: 'text-orange-600 bg-orange-500/10 border-orange-500/20', icon: Calendar, label: 'Interview Stage' },
        'offered': { color: 'text-indigo-600 bg-indigo-500/10 border-indigo-500/20', icon: Mail, label: 'Offer Received' },
        'hired': { color: 'text-green-600 bg-green-500/10 border-green-500/20', icon: CheckCircle2, label: 'Hired' },
        'rejected': { color: 'text-red-600 bg-red-500/10 border-red-500/20', icon: XCircle, label: 'Not Selected' },
        'withdrawn': { color: 'text-gray-600 bg-gray-500/10 border-gray-500/20', icon: XCircle, label: 'Withdrawn' },
        'applied': { color: 'text-slate-600 bg-slate-500/10 border-slate-500/20', icon: FileText, label: 'Applied' },
    }[status] || { color: 'text-gray-600 bg-gray-500/10 border-gray-500/20', icon: FileText, label: status };

    const Icon = config.icon;

    return (
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${config.color} w-fit`}>
            <Icon size={14} />
            <span className="text-xs font-semibold uppercase tracking-wide">{config.label}</span>
        </div>
    );
};

const MyApplications = () => {
    const { fetchMyApplications, isLoading } = useJobs();
    const [applications, setApplications] = React.useState<JobApplication[]>([]);
    const [offerModal, setOfferModal] = React.useState<{ open: boolean; application: any }>({ open: false, application: null });

    const handleRefresh = async () => {
        const data = await fetchMyApplications();
        if (data && data.data) {
            setApplications(data.data);
        }
    };

    useEffect(() => {
        handleRefresh();
    }, [fetchMyApplications]);

    return (
        <CandidateLayout>
            <div className="space-y-6 max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-2">
                    <div>
                        <h1 className="text-2xl font-bold font-heading">My Applications</h1>
                        <p className="text-muted-foreground text-sm">Manage your job applications</p>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 space-y-4">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-muted-foreground text-sm animate-pulse">Loading...</p>
                    </div>
                ) : applications.length === 0 ? (
                    <Card className="text-center py-12 border-dashed">
                        <CardContent>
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
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4">
                        {applications.map((app) => (
                            <motion.div
                                key={app.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Card className="overflow-hidden border-border/50 hover:border-primary/30 transition-all duration-200 group">
                                    <div className="p-4 sm:p-5">
                                        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                                            {/* Job Info */}
                                            <div className="flex gap-4 items-center">
                                                <div className="h-12 w-12 rounded-xl bg-secondary/50 border border-border flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                    {app.job?.employer?.avatar ? (
                                                        <img src={`/storage/${app.job.employer.avatar}`} alt="" className="h-full w-full object-cover" />
                                                    ) : (
                                                        <Building2 className="h-6 w-6 text-muted-foreground" />
                                                    )}
                                                </div>

                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h3 className="font-bold text-base hover:text-primary transition-colors line-clamp-1">
                                                            <Link to={`/jobs/${app.job?.slug || app.job_id}`}>
                                                                {app.job?.title}
                                                            </Link>
                                                        </h3>
                                                        {app.status === 'hired' && (
                                                            <Badge className="bg-green-600 h-5 px-1.5 text-[10px]">HIRED</Badge>
                                                        )}
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                                        <span className="flex items-center gap-1 font-medium text-foreground/70">
                                                            <Building2 size={12} />
                                                            {app.job?.employer?.company_name}
                                                        </span>
                                                        <span className="text-border">•</span>
                                                        <span className="flex items-center gap-1">
                                                            <MapPin size={12} />
                                                            {app.job?.location}
                                                        </span>
                                                        <span className="text-border">•</span>
                                                        <span className="flex items-center gap-1">
                                                            <Clock size={12} />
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
                                                        className="h-8 px-4 bg-primary text-primary-foreground font-black uppercase text-[10px] tracking-wider animate-pulse hover:animate-none"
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
                                            <div className="mt-4 pt-3 border-t border-border/40 flex flex-col gap-3 bg-orange-500/5 -mx-5 -mb-5 px-5 py-3">
                                                {app.interview ? (
                                                    <div className="space-y-3">
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                            <div className="flex items-center gap-3">
                                                                <div className="bg-orange-100 dark:bg-orange-900/40 p-1.5 rounded-lg text-orange-600 dark:text-orange-400">
                                                                    {app.interview.type === 'phone' ? <Phone size={16} /> : app.interview.type === 'in-person' ? <MapPin size={16} /> : <Video size={16} />}
                                                                </div>
                                                                <div className="text-sm">
                                                                    <span className="font-semibold text-orange-900 dark:text-orange-100 block leading-tight">
                                                                        Interview: {format(new Date(app.interview.scheduled_at), 'MMM d, h:mm a')}
                                                                    </span>
                                                                    <span className="text-orange-700/80 dark:text-orange-400/80 text-[10px] uppercase font-bold tracking-tight">
                                                                        {app.interview.duration_minutes} min • {app.interview.type}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                                                {app.interview.type === 'video' && (app.interview.meeting_link || app.interview.location) && (
                                                                    <Button size="sm" className="h-7 text-xs bg-orange-600 hover:bg-orange-700 text-white flex-1 sm:flex-initial" asChild>
                                                                        <a href={app.interview.meeting_link || app.interview.location} target="_blank" rel="noopener noreferrer">
                                                                            Join Meeting
                                                                        </a>
                                                                    </Button>
                                                                )}
                                                                {app.interview.type === 'in-person' && app.interview.location && (
                                                                    <Button variant="outline" size="sm" className="h-7 text-xs border-orange-200 text-orange-700 hover:bg-orange-100 flex-1 sm:flex-initial bg-white/50" asChild>
                                                                        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(app.interview.location)}`} target="_blank" rel="noopener noreferrer">
                                                                            Directions
                                                                        </a>
                                                                    </Button>
                                                                )}
                                                                {app.interview.type === 'phone' && (
                                                                    <div className="text-[10px] font-bold text-orange-800 bg-orange-200/50 px-2 py-1 rounded w-fit uppercase tracking-tight shrink-0">
                                                                        Phone Interview
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Assessment Section (Unchanged logic, just consistent styling) */}
                                                        {app.interview.feedback && (
                                                            <div className="bg-white/40 dark:bg-black/20 p-2.5 rounded-lg border border-orange-200/50 dark:border-orange-900/20">
                                                                <div className="flex items-center justify-between mb-1.5">
                                                                    <span className="text-[9px] font-black uppercase text-orange-900/60 tracking-widest">Interview Assessment</span>
                                                                    <div className="flex gap-0.5">
                                                                        {[1, 2, 3, 4, 5].map(star => (
                                                                            <Star key={star} className={`h-2.5 w-2.5 ${star <= app.interview!.feedback!.rating ? 'fill-yellow-500 text-yellow-500' : 'text-muted-foreground/20'}`} />
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                                <p className="text-xs text-foreground/90 leading-relaxed italic">
                                                                    "{app.interview.feedback.feedback}"
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2 text-sm text-orange-800">
                                                        <Clock size={14} />
                                                        <span>Interview details coming soon...</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Hired Note (Compact) */}
                                        {app.status === 'hired' && (
                                            <div className="mt-4 pt-3 border-t border-border/40 bg-green-500/5 -mx-5 -mb-5 px-5 py-3">
                                                <div className="flex items-center gap-2 text-sm text-green-800">
                                                    <CheckCircle2 size={16} className="text-green-600" />
                                                    <span className="font-medium">You have been selected for this role! Check email for next steps.</span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Rejection Note (Compact) */}
                                        {app.status === 'rejected' && app.employer_notes && (
                                            <div className="mt-4 pt-3 border-t border-border/40 bg-red-500/5 -mx-5 -mb-5 px-5 py-3">
                                                <p className="text-xs text-red-800 italic">
                                                    <span className="font-semibold not-italic">Feedback:</span> {app.employer_notes}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </Card>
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
