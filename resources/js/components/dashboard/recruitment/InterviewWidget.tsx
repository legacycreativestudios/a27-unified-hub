import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Calendar, Video, MapPin, Clock } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

interface InterviewProps {
    interviews: any[] | null;
    loading: boolean;
}

export default function InterviewWidget({ interviews, loading }: InterviewProps) {
    return (
        <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-semibold">Upcoming Interviews</CardTitle>
                <Button variant="link" size="sm" asChild>
                    <Link to="/dashboard/recruitment/interviews">View Calendar</Link>
                </Button>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {loading ? (
                        Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
                    ) : interviews && interviews.length > 0 ? (
                        interviews.map((interview) => (
                            <div key={interview.id} className="flex items-start gap-4 p-3 rounded-lg border bg-card hover:bg-muted/40 transition-colors">
                                <div className="flex flex-col items-center justify-center h-12 w-12 rounded bg-primary/10 dark:bg-primary/20 text-primary">
                                    <span className="text-xs font-bold uppercase">{format(new Date(interview.scheduled_at), 'MMM')}</span>
                                    <span className="text-lg font-bold">{format(new Date(interview.scheduled_at), 'd')}</span>
                                </div>
                                <div className="flex-1 space-y-1">
                                    <h4 className="font-semibold text-sm">{interview.application?.applicant?.name}</h4>
                                    <p className="text-xs text-muted-foreground">{interview.application?.job?.title}</p>
                                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-2">
                                        <span className="flex items-center">
                                            <Clock className="h-3 w-3 mr-1" />
                                            {format(new Date(interview.scheduled_at), 'h:mm a')}
                                        </span>
                                        <span className="flex items-center">
                                            {interview.type === 'video' ? <Video className="h-3 w-3 mr-1" /> : <MapPin className="h-3 w-3 mr-1" />}
                                            {interview.type === 'video' ? 'Remote' : 'In-Person'}
                                        </span>
                                    </div>
                                </div>
                                <Button size="sm" variant="outline" className="text-xs h-8">
                                    Details
                                </Button>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-8 text-muted-foreground">
                            <Calendar className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            <p className="text-sm">No interviews scheduled</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
