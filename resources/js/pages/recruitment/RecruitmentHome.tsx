import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
    Calendar, CheckCircle, Clock,
    FileText, ChevronRight, Search, AlertCircle, Banknote, MailOpen
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import axios from "axios";
import { format } from "date-fns";
import { motion } from "framer-motion";

import RecommendedJobsWidget from "@/components/dashboard/RecommendedJobsWidget";
import OnboardingBanner from "@/components/dashboard/OnboardingBanner";
import DashboardBanner from "@/components/dashboard/DashboardBanner";
import TimeGreeting from "@/components/dashboard/TimeGreeting";
import ActionFeedWidget from "@/components/dashboard/ActionFeedWidget";
import { useDashboardData } from "@/hooks/useDashboardData";

const isValidDate = (date: any) => {
    return date && !isNaN(new Date(date).getTime());
};

const RecruitmentHome = () => {
    const { user, isLoading: authLoading, isCompany } = useAuth();
    const navigate = useNavigate();
    const { pendingActions } = useDashboardData();

    const [stats, setStats] = useState<any>(null);
    const [recommendedJobs, setRecommendedJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCommissionNoticeOpen, setIsCommissionNoticeOpen] = useState(true);
    const [isProfileIncompleteDialogOpen, setIsProfileIncompleteDialogOpen] = useState(false);

    useEffect(() => {
        if (authLoading) return;

        // Redirect employers
        if (isCompany) {
            navigate('/dashboard/recruitment/employer', { replace: true });
            return;
        }

        const fetchData = async () => {
            try {
                const [statsRes, jobsRes] = await Promise.all([
                    axios.get('/dashboard/candidate'),
                    axios.get('/jobs/recommended')
                ]);
                setStats(statsRes.data);
                setRecommendedJobs(jobsRes.data);
            } catch (error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, authLoading, navigate]);

    useEffect(() => {
        if (!authLoading && !loading && !user?.onboarding?.is_complete) {
            setIsProfileIncompleteDialogOpen(true);
        }
    }, [authLoading, loading, user]);

    if (authLoading || loading) {
        return (
            <div className="space-y-6 pt-6">
                <div className="flex justify-between">
                    <Skeleton className="h-10 w-48" />
                    <Skeleton className="h-10 w-10" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32" />)}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="h-64 col-span-2" />
                    <Skeleton className="h-64" />
                </div>
            </div>
        );
    }

    // Safety check if redirected
    if (!stats) return null;

    return (
        <>
            <div className="space-y-8 pb-8">
                {/* 1. Welcome Greeting */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <TimeGreeting />
                </motion.div>

                {/* 2. Hero Banner */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <DashboardBanner />
                </motion.div>

                {/* 3. Onboarding (If incomplete) */}
                <OnboardingBanner />

                {/* 4. Priority Actions */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                >
                    <ActionFeedWidget
                        actions={pendingActions}
                        title="Pending Actions"
                        emptyMessage="No pending actions right now!"
                    />
                </motion.div>

                {/* Dynamic Commission Notice */}
                {(stats.outstanding_fees > 0 || isCommissionNoticeOpen) && (
                    <Alert className={`${stats.outstanding_fees > 0 ? 'bg-orange-50/50 border-orange-200 text-orange-900 dark:bg-orange-950/20 dark:border-orange-900/50 dark:text-orange-200' : 'bg-blue-50/50 border-blue-200 text-blue-900 dark:bg-blue-500/10 dark:border-blue-500/20 dark:text-blue-200'} transition-all`}>
                        <div className="flex items-center justify-between cursor-pointer select-none" onClick={() => setIsCommissionNoticeOpen(!isCommissionNoticeOpen)}>
                            <div className="flex items-center gap-2">
                                <Banknote className={`h-4 w-4 ${stats.outstanding_fees > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-blue-600 dark:text-blue-400'}`} />
                                <AlertTitle className={`${stats.outstanding_fees > 0 ? 'text-orange-800 dark:text-orange-200' : 'text-blue-800 dark:text-blue-200'} font-semibold mb-0`}>
                                    {stats.outstanding_fees > 0 ? 'Action Required: Outstanding Placement Fees' : 'Important Commission Notice'}
                                </AlertTitle>
                            </div>
                            <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${stats.outstanding_fees > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-blue-600 dark:text-blue-400'} ${isCommissionNoticeOpen ? 'rotate-90' : ''}`} />
                        </div>
                        {isCommissionNoticeOpen && (
                            <div className="mt-2 pl-6">
                                <AlertDescription className={`${stats.outstanding_fees > 0 ? 'text-orange-700/90 dark:text-orange-300/90' : 'text-blue-700/90 dark:text-blue-300/90'} text-sm mb-3`}>
                                    {stats.outstanding_fees > 0 ? (
                                        <>
                                            You have outstanding placement fees totaling <span className="font-bold">{new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(stats.outstanding_fees)}</span>.
                                            Please review your invoices to avoid service interruption.
                                        </>
                                    ) : (
                                        <>Please be aware that A27 Recruitment Consultants charges a commission of <span className="font-bold">50% of your first month's salary</span> upon successful job placement.</>
                                    )}
                                </AlertDescription>
                                {stats.outstanding_fees > 0 && (
                                    <Button size="sm" variant={stats.outstanding_fees > 0 ? "default" : "outline"} className={stats.outstanding_fees > 0 ? "bg-orange-600 hover:bg-orange-700 text-white border-0" : ""} asChild>
                                        <Link to="/dashboard/recruitment/commissions">View Fees & Pay</Link>
                                    </Button>
                                )}
                            </div>
                        )}
                    </Alert>
                )}


                {/* KPIs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="hover:shadow-md transition-shadow border-none shadow-sm bg-card/50 h-full">
                        <CardContent className="p-6 flex flex-col gap-4">
                            <div className="p-2.5 rounded-full bg-blue-100 dark:bg-blue-900/40 w-fit">
                                <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-muted-foreground">Applications Sent</p>
                                <div className="text-2xl font-bold">{stats.kpis?.applications_sent || 0}</div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="hover:shadow-md transition-shadow border-none shadow-sm bg-card/50 h-full relative overflow-hidden group">
                        {stats.kpis?.invitations_count > 0 && (
                            <div className="absolute top-0 right-0 w-12 h-12 bg-orange-500/10 rotate-45 translate-x-6 -translate-y-6 group-hover:bg-orange-500/20 transition-colors" />
                        )}
                        <CardContent className="p-6 flex flex-col gap-4">
                            <div className="p-2.5 rounded-full bg-orange-100 dark:bg-orange-900/40 w-fit">
                                <MailOpen className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-muted-foreground">Job Invitations</p>
                                <div className="flex items-center gap-2">
                                    <div className="text-2xl font-bold">{stats.kpis?.invitations_count || 0}</div>
                                    {stats.kpis?.invitations_count > 0 && (
                                        <Badge className="bg-orange-500 hover:bg-orange-600 animate-pulse">New</Badge>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="hover:shadow-md transition-shadow border-none shadow-sm bg-card/50 h-full">
                        <CardContent className="p-6 flex flex-col gap-4">
                            <div className="p-2.5 rounded-full bg-purple-100 dark:bg-purple-900/40 w-fit">
                                <Calendar className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-muted-foreground">Interviews</p>
                                <div className="text-2xl font-bold">{stats.kpis?.interviews_scheduled || 0}</div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="hover:shadow-md transition-shadow border-none shadow-sm bg-card/50 h-full">
                        <CardContent className="p-6 flex flex-col gap-4">
                            <div className="p-2.5 rounded-full bg-green-100 dark:bg-green-900/40 w-fit">
                                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-muted-foreground">Shortlisted</p>
                                <div className="text-2xl font-bold">{stats.kpis?.shortlisted || 0}</div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Profile Status - Compact full width */}
                <div className="bg-card border rounded-lg px-4 py-3 flex flex-col md:flex-row items-center gap-3">
                    <div className="flex-1 w-full">
                        <div className="flex justify-between text-sm mb-1">
                            <span className="font-semibold text-base">Profile Completeness: <span className="text-primary">{stats.profile_completeness}%</span></span>
                            {stats.profile_completeness === 100 ? (
                                <span className="text-green-500 flex items-center gap-1 text-sm font-medium">
                                    <CheckCircle className="h-4 w-4" /> All set
                                </span>
                            ) : (
                                <Link to="/dashboard/recruitment/cv" className="text-sm text-primary hover:underline font-medium">
                                    Improve to get noticed &rarr;
                                </Link>
                            )}
                        </div>
                        <Progress value={stats.profile_completeness} className="h-2" />
                    </div>
                </div>

                {/* Recommended Jobs Slider */}
                <RecommendedJobsWidget jobs={recommendedJobs} />

                {/* Lists Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

                    {/* Recent Applications List */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between border-b pb-2">
                            <h2 className="text-xl font-bold">Recent Applications</h2>
                            <Button variant="link" asChild className="p-0 h-auto">
                                <Link to="/dashboard/recruitment/applications">View All <ChevronRight className="h-4 w-4 ml-1" /></Link>
                            </Button>
                        </div>

                        {stats.recent_applications?.length > 0 ? (
                            <div className="space-y-1">
                                {stats.recent_applications.slice(0, 5).map((app: any) => (
                                    <div key={app.id} className="group flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                                        <Avatar className="h-10 w-10 rounded-lg border">
                                            <AvatarImage src={`/storage/${app.job?.employer?.avatar}`} />
                                            <AvatarFallback className="rounded-lg">{app.job?.employer?.company_name?.[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <h4 className="font-medium truncate pr-2">{app.job?.title}</h4>
                                                <Badge variant={
                                                    ['shortlisted', 'interviewed', 'offered', 'hired'].includes(app.status) ? 'default' :
                                                        app.status === 'rejected' ? 'destructive' : 'secondary'
                                                } className="capitalize text-[10px] h-5 px-1.5">
                                                    {app.status}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground truncate">{app.job?.employer?.company_name}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <p>No active applications yet.</p>
                                <Button variant="link" asChild>
                                    <Link to="/jobs">Start applying</Link>
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Upcoming Interviews List */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between border-b pb-2">
                            <h2 className="text-xl font-bold">Upcoming Interviews</h2>
                            <Button variant="link" asChild className="p-0 h-auto">
                                <Link to="/dashboard/recruitment/interviews">View All <ChevronRight className="h-4 w-4 ml-1" /></Link>
                            </Button>
                        </div>

                        {stats.upcoming_interviews?.length > 0 ? (
                            <div className="space-y-1">
                                {stats.upcoming_interviews.slice(0, 5).map((interview: any) => (
                                    <div key={interview.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                                        <div className="bg-primary/10 dark:bg-primary/20 text-primary rounded-lg h-10 w-10 flex flex-col items-center justify-center min-w-[2.5rem]">
                                            {interview.scheduled_at && isValidDate(interview.scheduled_at) ? (
                                                <>
                                                    <span className="text-[10px] font-bold uppercase leading-none">{format(new Date(interview.scheduled_at), 'MMM')}</span>
                                                    <span className="text-lg font-bold leading-none">{format(new Date(interview.scheduled_at), 'd')}</span>
                                                </>
                                            ) : (
                                                <span className="text-xs font-bold leading-none">TBD</span>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-medium truncate">{interview.application?.job?.title || interview.job?.title}</h4>
                                            <div className="flex items-center text-xs text-muted-foreground gap-3">
                                                {interview.scheduled_at && isValidDate(interview.scheduled_at) ? (
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />
                                                        {format(new Date(interview.scheduled_at), 'h:mm a')}
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1 text-orange-600 font-medium">
                                                        <Clock className="h-3 w-3" />
                                                        Pending Scheduling
                                                    </span>
                                                )}
                                                <span className="capitalize">{interview.type}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <p>No interviews scheduled yet.</p>
                            </div>
                        )}
                    </div>

                    {/* Pending Invitations List */}
                    {stats.recent_invitations?.length > 0 && (
                        <div className="space-y-4 lg:col-span-2">
                            <div className="flex items-center justify-between border-b pb-2">
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    Pending Invitations
                                    <Badge className="bg-orange-500">{stats.recent_invitations.length}</Badge>
                                </h2>
                                <Button variant="link" asChild className="p-0 h-auto">
                                    <Link to="/dashboard/recruitment/invitations">View All <ChevronRight className="h-4 w-4 ml-1" /></Link>
                                </Button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {stats.recent_invitations.map((invitation: any) => (
                                    <div key={invitation.id} className="group relative bg-orange-500/5 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/20 rounded-xl p-4 hover:shadow-md transition-all">
                                        <div className="flex gap-4">
                                            <Avatar className="h-12 w-12 rounded-lg border-2 border-orange-200 dark:border-orange-500/30">
                                                <AvatarImage src={`/storage/${invitation.employer?.avatar}`} />
                                                <AvatarFallback className="rounded-lg bg-orange-100 text-orange-700">
                                                    {invitation.employer?.company_name?.[0]}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <h4 className="font-bold text-orange-950 dark:text-orange-100 truncate pr-2">
                                                            {invitation.job?.title}
                                                        </h4>
                                                        <p className="text-sm text-orange-800/70 dark:text-orange-300/70 truncate">
                                                            {invitation.employer?.company_name}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="mt-4 flex items-center justify-between">
                                                    <span className="text-[10px] text-orange-600/60 dark:text-orange-400/60 uppercase font-bold">
                                                        Received {format(new Date(invitation.created_at), 'MMM d, yyyy')}
                                                    </span>
                                                    <Button size="sm" className="bg-orange-600 hover:bg-orange-700 text-white h-8 px-3 rounded-lg text-xs" asChild>
                                                        <Link to="/dashboard/recruitment/invitations">Review Invitation</Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}


                </div>
            </div>

            <Dialog open={isProfileIncompleteDialogOpen} onOpenChange={setIsProfileIncompleteDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader className="flex flex-col items-center justify-center text-center space-y-4">
                        <div className="h-16 w-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center">
                            <AlertCircle className="h-10 w-10 text-amber-600" />
                        </div>
                        <div className="space-y-2">
                            <DialogTitle className="text-2xl font-bold text-amber-700 text-center">Profile Action Required</DialogTitle>
                            <DialogDescription className="text-base text-center">
                                To unlock full access and start applying for the best opportunities, please complete your professional profile and resume details.
                            </DialogDescription>
                        </div>
                    </DialogHeader>
                    <DialogFooter className="flex flex-col sm:flex-row gap-3 sm:justify-center mt-4">
                        <Button
                            variant="outline"
                            className="w-full sm:w-auto px-6 h-11 rounded-xl"
                            onClick={() => setIsProfileIncompleteDialogOpen(false)}
                        >
                            Remind Me Later
                        </Button>
                        <Button
                            className="w-full sm:w-auto px-10 h-11 rounded-xl shadow-lg shadow-primary/20"
                            onClick={() => navigate("/dashboard/profile")}
                        >
                            Complete Profile
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default RecruitmentHome;
