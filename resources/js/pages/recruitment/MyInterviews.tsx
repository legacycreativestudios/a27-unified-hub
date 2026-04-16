import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
    Calendar, Clock, MapPin, Video, Phone, Building,
    CalendarPlus, CheckCircle2, Star, MailOpen
} from "lucide-react";
import axios from "axios";
import { format, isSameDay, parseISO, isPast } from "date-fns";
import InterviewFeedbackModal from "@/components/recruitment/InterviewFeedbackModal";

const MyInterviews = () => {
    const { isCompany, isAdmin, isStaff, user } = useAuth();

    const [interviews, setInterviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const [activeTab, setActiveTab] = useState("list");
    const [viewScope, setViewScope] = useState<'global' | 'mine'>('global');
    const [feedbackModal, setFeedbackModal] = useState({ open: false, interview: null as any });
    const [invitationsCount, setInvitationsCount] = useState(0);

    const handleFeedbackSuccess = (updatedInterview: any) => {
        setInterviews(prev => prev.map(i => i.id === updatedInterview.id ? updatedInterview : i));
    };

    useEffect(() => {
        const fetchInterviews = async () => {
            setLoading(true);
            try {
                // Fetch interviews and invitations in parallel to avoid waterfalls
                const [intRes, invRes] = await Promise.all([
                    axios.get("/interviews", {
                        params: { scope: (isAdmin || isStaff) ? viewScope : undefined }
                    }),
                    // Only fetch invitations for candidates
                    (!isCompany && !isAdmin && !isStaff) 
                        ? axios.get("/invitations") 
                        : Promise.resolve({ data: { total: 0 } })
                ]);

                const fetchedInterviews = intRes.data.data || intRes.data;
                setInterviews(fetchedInterviews);

                // Handle invitations count if candidate
                if (!isCompany && !isAdmin && !isStaff) {
                    setInvitationsCount(invRes.data.total || invRes.data.length || 0);
                }
            } catch (error) {
                console.error("Failed to fetch interviews", error);
            } finally {
                setLoading(false);
            }
        };

        fetchInterviews();
    }, [viewScope, isCompany, isAdmin, isStaff]);

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'video'   : return <Video className="h-4 w-4" />;
            case 'phone'   : return <Phone className="h-4 w-4" />;
            case 'in-person' : return <MapPin className="h-4 w-4" />;
            default: return <Calendar className="h-4 w-4" />;
        }
    };

    const getAddToCalendarUrl = (interview: any) => {
        const start = format(parseISO(interview.scheduled_at), "yyyyMMdd'T'HHmmss'Z'");
        const end = format(new Date(parseISO(interview.scheduled_at).getTime() + interview.duration_minutes * 60000), "yyyyMMdd'T'HHmmss'Z'");
        const title = encodeURIComponent(`Interview: ${interview.application?.job?.title || "Job Interview"}`);
        const details = encodeURIComponent(interview.notes || "");

        // Use meeting link or location based on type
        const locationValue = interview.type === 'video'
            ? (interview.meeting_link || interview.location || "")
            : (interview.location || "");

        const location = encodeURIComponent(locationValue);
        return `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}`;
    };

    const isMeetingActive = (scheduledAt: string) => {
        const interviewTime = parseISO(scheduledAt).getTime();
        const now = new Date().getTime();
        // Active if it started in the last 15 mins or starts in the next 15 mins
        return Math.abs(now - interviewTime) < 15 * 60 * 1000;
    };

    if (loading) {
        return (
            <>
                <div className="space-y-6">
                    <div className="flex justify-between items-end">
                        <div className="space-y-2">
                            <Skeleton className="h-10 w-48" />
                            <Skeleton className="h-4 w-64" />
                        </div>
                    </div>
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}
                </div>
            </>
        );
    }

    const interviewsOnSelectedDate = interviews.filter(i =>
        selectedDate && isSameDay(parseISO(i.scheduled_at), selectedDate)
    );

    return (
        <>
            <div className="max-w-5xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            {(isAdmin || isStaff) ? "Global Interview Management" : (isCompany ? "Interview Management" : "My Interviews")}
                        </h1>
                        <p className="text-muted-foreground mt-1 text-lg">
                            {(isAdmin || isStaff)
                                ? "Oversight of all interviews scheduled across the platform."
                                : (isCompany
                                    ? "Manage and track interviews scheduled with candidates."
                                    : "Manage your upcoming and past interviews.")
                            }
                        </p>
                    </div>

                    <div className="flex flex-col gap-4 w-full md:w-auto">
                        {(isAdmin || isStaff) && (
                            <Tabs value={viewScope} onValueChange={(v: any) => setViewScope(v)} className="w-full">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="global" className="text-xs uppercase font-bold tracking-wider">Global Schedule</TabsTrigger>
                                    <TabsTrigger value="mine" className="text-xs uppercase font-bold tracking-wider">My Interviews</TabsTrigger>
                                </TabsList>
                            </Tabs>
                        )}
                        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="list" className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4" /> List
                                </TabsTrigger>
                                <TabsTrigger value="calendar" className="flex items-center gap-2">
                                    <CalendarPlus className="h-4 w-4" /> Calendar
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>
                </div>

                <Tabs value={activeTab} className="mt-0">
                    <TabsContent value="list" className="mt-0 outline-none">
                        {interviews.length === 0 ? (
                            <div className="space-y-6">
                                {invitationsCount > 0 && (
                                    <Card className="bg-orange-500/5 border-orange-200 dark:bg-orange-500/10 dark:border-orange-500/20 overflow-hidden">
                                        <CardContent className="p-6">
                                            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                                                <div className="h-16 w-16 bg-orange-100 dark:bg-orange-900/40 rounded-full flex items-center justify-center shrink-0">
                                                    <MailOpen className="h-8 w-8 text-orange-600 dark:text-orange-400" />
                                                </div>
                                                <div className="flex-1 space-y-2">
                                                    <h3 className="text-xl font-bold text-orange-950 dark:text-orange-100">
                                                        Looking for your job invitation?
                                                    </h3>
                                                    <p className="text-orange-800/80 dark:text-orange-300/80 max-w-lg">
                                                        You have <span className="font-bold">{invitationsCount} pending job invitation{invitationsCount !== 1 ? 's' : ''}</span>.
                                                        Job invitations are separate from scheduled interviews.
                                                    </p>
                                                    <Button asChild className="bg-orange-600 hover:bg-orange-700 text-white mt-2">
                                                        <Link to="/dashboard/recruitment/invitations">View Invitations Now</Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                <Card className="text-center py-16 border-dashed bg-muted/30">
                                    <CardContent>
                                        <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                                            <Calendar className="h-8 w-8 text-muted-foreground opacity-20" />
                                        </div>
                                        <h3 className="text-xl font-semibold">No interviews scheduled yet</h3>
                                        <p className="text-muted-foreground max-w-xs mx-auto mt-2 text-sm sm:text-base">
                                            {isAdmin
                                                ? (viewScope === 'global'
                                                    ? "No interviews have been scheduled across the entire platform yet."
                                                    : "You haven't scheduled any personal interviews with candidates yet.")
                                                : (isCompany
                                                    ? "You haven't scheduled any interviews yet. Visit the Applications page to invite candidates."
                                                    : "When an employer invites you for an interview (after you accept their initial invitation and apply), it will appear here.")
                                            }
                                        </p>
                                        {(isCompany || isAdmin || isStaff) && (
                                            <Button asChild variant="default" className="mt-6">
                                                <Link to={(isAdmin || isStaff) ? "/dashboard/admin/recruitment" : "/dashboard/recruitment/employer/applications"}>
                                                    Go to Applications
                                                </Link>
                                            </Button>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {interviews.map((interview) => (
                                    <Card key={interview.id} className="group hover:border-primary/50 transition-all duration-300 overflow-hidden">
                                        <div className="p-3">
                                            <div className="flex flex-col md:flex-row md:items-center gap-3">
                                                {/* Left: Date & Core Info */}
                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                    <div className="bg-primary/5 dark:bg-primary/10 text-primary rounded-lg h-12 w-12 flex flex-col items-center justify-center min-w-[3rem] border border-primary/10 shrink-0">
                                                        <span className="text-[8px] font-black uppercase tracking-tighter opacity-70 leading-none">{format(parseISO(interview.scheduled_at), 'MMM')}</span>
                                                        <span className="text-xl font-black leading-none">{format(parseISO(interview.scheduled_at), 'd')}</span>
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                                            <h4 className="font-bold text-base truncate group-hover:text-primary transition-colors">
                                                                {interview.application?.job?.title || "Job Interview"}
                                                            </h4>
                                                            <div className="flex items-center gap-1">
                                                                <Badge variant="outline" className="text-[8px] uppercase font-bold py-0 h-4 px-1.5 border-primary/20">
                                                                    {getTypeIcon(interview.type)}
                                                                    <span className="ml-1">{interview.type}</span>
                                                                </Badge>
                                                                <Badge variant={interview.status === 'scheduled' ? 'default' : interview.status === 'completed' ? 'secondary' : 'outline'}
                                                                    className="text-[8px] uppercase font-bold py-0 h-4 px-1.5"
                                                                >
                                                                    {interview.status}
                                                                </Badge>
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground font-medium">
                                                            <span className="flex items-center gap-1 truncate max-w-[150px]">
                                                                <Building className="h-3 w-3 shrink-0" />
                                                                {(isAdmin || isStaff)
                                                                    ? `${interview.application?.applicant?.name} • ${interview.application?.job?.employer?.company_name || 'Employer'}`
                                                                    : (isCompany ? interview.application?.applicant?.name : interview.application?.job?.employer?.company_name)}
                                                            </span>
                                                            <span className={`flex items-center gap-1 ${isPast(parseISO(interview.scheduled_at)) && interview.status === 'scheduled' ? "text-red-500 font-bold" : ""}`}>
                                                                <Clock className="h-3 w-3 shrink-0" />
                                                                {format(parseISO(interview.scheduled_at), 'h:mm a')}
                                                                <span className="opacity-60 text-[10px]">({interview.duration_minutes}m)</span>
                                                            </span>
                                                            <span className="flex items-center gap-1 truncate max-w-[200px]">
                                                                <MapPin className="h-3 w-3 shrink-0" />
                                                                {interview.type === 'video' ? 'Online' : (interview.location || "N/A")}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Right: Actions */}
                                                <div className="flex items-center gap-1.5 justify-end shrink-0">
                                                    {(isCompany || isAdmin || isStaff) && interview.application?.job?.employer?.id === user?.id && interview.status === 'scheduled' && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 px-3 text-[10px] font-bold border-primary/20 hover:bg-primary/5 text-primary"
                                                            onClick={() => setFeedbackModal({ open: true, interview })}
                                                        >
                                                            <CheckCircle2 className="mr-1.5 h-3 w-3" />
                                                            Complete
                                                        </Button>
                                                    )}
                                                    {interview.type === 'video' && (interview.meeting_link || interview.location) && (
                                                        <Button
                                                            variant={isMeetingActive(interview.scheduled_at) ? "default" : "outline"}
                                                            size="sm"
                                                            className="h-8 px-3 text-[10px] font-bold shrink-0"
                                                            asChild
                                                        >
                                                            <a href={interview.meeting_link || interview.location} target="_blank" rel="noreferrer">
                                                                <Video className="mr-1.5 h-3 w-3" />
                                                                {isMeetingActive(interview.scheduled_at) ? "Join" : "Link"}
                                                            </a>
                                                        </Button>
                                                    )}
                                                    {interview.type === 'in-person' && interview.location && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 px-3 text-[10px] font-bold shrink-0"
                                                            asChild
                                                        >
                                                            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(interview.location)}`} target="_blank" rel="noreferrer">
                                                                <MapPin className="mr-1.5 h-3 w-3" />
                                                                Directions
                                                            </a>
                                                        </Button>
                                                    )}
                                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 shrink-0" asChild title="Add to Calendar">
                                                        <a href={getAddToCalendarUrl(interview)} target="_blank" rel="noreferrer">
                                                            <CalendarPlus className="h-4 w-4" />
                                                        </a>
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* Minimalist Sub-row for Notes & Feedback */}
                                            {(interview.notes || interview.feedback) && (
                                                <div className="mt-2 pt-2 border-t border-border/40 flex flex-col gap-1.5">
                                                    {interview.notes && (
                                                        <p className="text-[11px] text-muted-foreground italic leading-none flex items-center gap-2">
                                                            <span className="font-bold uppercase tracking-tight opacity-50 text-[9px] not-italic shrink-0">Notes:</span>
                                                            <span className="truncate">"{interview.notes}"</span>
                                                        </p>
                                                    )}
                                                    {interview.feedback && (
                                                        <div className="flex items-center justify-between gap-4">
                                                            <p className="text-[11px] text-foreground/90 leading-none flex items-center gap-2 min-w-0">
                                                                <span className="font-bold uppercase tracking-tight opacity-50 text-[9px] shrink-0">Outcome:</span>
                                                                <span className="truncate">{interview.feedback.feedback}</span>
                                                            </p>
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                <div className="flex gap-0.5">
                                                                    {[1, 2, 3, 4, 5].map(star => (
                                                                        <Star key={star} className={`h-2.5 w-2.5 ${star <= interview.feedback.rating ? 'fill-yellow-500 text-yellow-500' : 'text-muted-foreground/20'}`} />
                                                                    ))}
                                                                </div>
                                                                {(isCompany || isAdmin || isStaff) && interview.application?.job?.employer?.id === user?.id && (
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="h-5 px-1.5 text-[9px] font-bold uppercase hover:text-primary"
                                                                        onClick={() => setFeedbackModal({ open: true, interview })}
                                                                    >
                                                                        Edit
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="calendar" className="mt-0 outline-none">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <Card className="lg:col-span-1 shadow-xl shadow-black/5 border-primary/10">
                                <CardContent className="p-4">
                                    <CalendarComponent
                                        mode="single"
                                        selected={selectedDate}
                                        onSelect={setSelectedDate}
                                        className="rounded-md border-none w-full"
                                        modifiers={{
                                            hasInterview: (date) => interviews.some(i => isSameDay(parseISO(i.scheduled_at), date))
                                        }}
                                        modifiersStyles={{
                                            hasInterview: { fontWeight: '900', color: 'hsl(var(--primary))', textDecoration: 'underline' }
                                        }}
                                    />
                                </CardContent>
                            </Card>

                            <div className="lg:col-span-2 space-y-6">
                                <div className="flex items-center justify-between bg-primary/5 dark:bg-primary/10 p-4 rounded-xl border border-primary/10">
                                    <h3 className="text-lg font-bold flex items-center gap-2">
                                        <Calendar className="h-5 w-5 text-primary" />
                                        Interviews for {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : "Select a date"}
                                    </h3>
                                    <Badge variant="outline" className="bg-background">
                                        {interviewsOnSelectedDate.length} {interviewsOnSelectedDate.length === 1 ? 'Session' : 'Sessions'}
                                    </Badge>
                                </div>

                                {interviewsOnSelectedDate.length === 0 ? (
                                    <div className="py-20 text-center border-2 border-dashed rounded-2xl bg-muted/20">
                                        <Calendar className="h-10 w-10 mx-auto text-muted-foreground opacity-20 mb-3" />
                                        <p className="text-muted-foreground font-medium">No interviews scheduled for this day.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {interviewsOnSelectedDate.map((interview) => (
                                            <div key={interview.id} className="relative pl-4 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-primary before:rounded-full group">
                                                <div className="bg-card border p-3 rounded-xl group-hover:shadow-md transition-all">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div className="space-y-0.5">
                                                            <p className="text-[10px] font-black uppercase text-primary tracking-widest leading-none">
                                                                {format(parseISO(interview.scheduled_at), 'h:mm a')}
                                                            </p>
                                                            <h4 className="font-bold text-base leading-tight">{interview.application?.job?.title}</h4>
                                                            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                                                                <Building className="h-3 w-3" />
                                                                {(isAdmin || isStaff)
                                                                    ? `${interview.application?.applicant?.name} • ${interview.application?.job?.employer?.company_name || 'Employer'}`
                                                                    : (isCompany ? interview.application?.applicant?.name : interview.application?.job?.employer?.company_name)}
                                                            </p>
                                                        </div>
                                                        <Badge variant="secondary" className="uppercase text-[8px] font-bold h-4 px-1">
                                                            {interview.type}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex gap-1.5 pt-1 border-t border-border/10 mt-2">
                                                        {interview.type === 'video' && (interview.meeting_link || interview.location) && (
                                                            <Button size="sm" className="h-7 text-[10px] font-bold px-2" asChild>
                                                                <a href={interview.meeting_link || interview.location} target="_blank" rel="noreferrer">Join</a>
                                                            </Button>
                                                        )}
                                                        <Button variant="outline" size="sm" className="h-7 text-[10px] font-bold px-2" asChild>
                                                            <Link to={isCompany
                                                                ? `/dashboard/recruitment/employer/applications/${interview.job_application_id}`
                                                                : `/dashboard/recruitment/my-applications`
                                                            }>Details</Link>
                                                        </Button>
                                                        {(isCompany || isAdmin || isStaff) && interview.scheduler_id === user?.id && interview.status === 'scheduled' && (
                                                            <Button
                                                                size="sm"
                                                                className="h-7 text-[10px] font-bold px-2"
                                                                onClick={() => setFeedbackModal({ open: true, interview })}
                                                            >
                                                                Rate
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>

                <InterviewFeedbackModal
                    open={feedbackModal.open}
                    interview={feedbackModal.interview}
                    onOpenChange={(open) => setFeedbackModal(prev => ({ ...prev, open }))}
                    onSuccess={handleFeedbackSuccess}
                />
            </div>
        </>
    );
};

export default MyInterviews;
