import { motion } from "framer-motion";
import { format } from "date-fns";
import { CheckCircle2, Circle, MapPin, Video, Calendar, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface ApplicationTrackerProps {
    application: {
        id: number;
        status: string;
        job: {
            id: number;
            title: string;
            employer: {
                name: string;
                company_name?: string;
                avatar?: string;
            };
            location: string;
        };
        interview?: {
            scheduled_at: string;
            location: string;
            notes?: string;
        };
        created_at: string;
    };
}

const steps = [
    { id: 'pending', label: 'Applied' },
    { id: 'shortlisted', label: 'Screening' },
    { id: 'interviewed', label: 'Interview' },
    { id: 'offered', label: 'Offer' },
    { id: 'hired', label: 'Hired' },
];

const ApplicationTrackerCard = ({ application }: ApplicationTrackerProps) => {
    // Determine current step index
    const currentStepIndex = steps.findIndex(s => s.id === application.status) === -1
        ? (application.status === 'reviewed' ? 0 : 0) // Default map 'reviewed' to 'Applied' visually or arguably index 1? Let's say index 0.5? No, just keep at Applied.
        : steps.findIndex(s => s.id === application.status);

    // Handle rejected separately
    const isRejected = application.status === 'rejected';

    return (
        <Card className="border-l-4 border-l-primary overflow-hidden">
            <CardHeader className="bg-muted/20 pb-4">
                <div className="flex justify-between items-start">
                    <div className="flex gap-3">
                        <div className="h-12 w-12 rounded-lg bg-white border flex items-center justify-center p-1 shadow-sm">
                            {application.job.employer.avatar ? (
                                <img src={application.job.employer.avatar} className="h-full w-full object-contain rounded" alt="Logo" />
                            ) : (
                                <div className="text-xl font-bold text-primary">{application.job.employer.company_name?.charAt(0) || "C"}</div>
                            )}
                        </div>
                        <div>
                            <CardTitle className="text-lg">{application.job.title}</CardTitle>
                            <CardDescription className="flex items-center gap-2 mt-1">
                                <span className="font-medium text-foreground">{application.job.employer.company_name || application.job.employer.name}</span>
                                <span>•</span>
                                <span className="flex items-center text-xs"><MapPin className="h-3 w-3 mr-0.5" /> {application.job.location}</span>
                            </CardDescription>
                        </div>
                    </div>
                    <Badge variant={isRejected ? "destructive" : "outline"} className="capitalize">
                        {application.status}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="p-6">

                {/* Stepper */}
                {!isRejected && (
                    <div className="relative flex items-center justify-between mb-8">
                        {/* Connecting Line */}
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-muted -z-10" />

                        {steps.map((step, index) => {
                            const isCompleted = index <= currentStepIndex;
                            const isCurrent = index === currentStepIndex;

                            return (
                                <div key={step.id} className="flex flex-col items-center gap-2 bg-card px-2 z-10">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors ${isCompleted ? "bg-primary border-primary text-primary-foreground" : "bg-card border-muted text-muted-foreground"
                                        }`}>
                                        {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                                    </div>
                                    <span className={`text-xs font-medium ${isCurrent ? "text-primary" : "text-muted-foreground"}`}>
                                        {step.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Interview Detail Box */}
                {application.status === 'interviewed' && application.interview && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4 flex gap-4"
                    >
                        <div className="h-10 w-10 bg-blue-100 dark:bg-blue-800 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-300 shrink-0">
                            <Video className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                            <h4 className="font-semibold text-blue-900 dark:text-blue-100">Interview Scheduled</h4>
                            <p className="text-sm text-blue-700 dark:text-blue-300 flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                {format(new Date(application.interview.scheduled_at), "EEEE, MMMM do 'at' h:mm a")}
                            </p>
                            {application.interview.location && (
                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                    Location: {application.interview.location}
                                </p>
                            )}
                        </div>
                    </motion.div>
                )}

                <div className="flex justify-end gap-3">
                    <Button variant="outline" size="sm" asChild>
                        <Link to={`/jobs/${application.job.title.toLowerCase().replace(/ /g, '-')}-${application.job.id}`}>View Job</Link>
                    </Button>
                    <Button size="sm" asChild>
                        <Link to="/dashboard/recruitment/applications">Track Application <ChevronRight className="ml-1 h-3 w-3" /></Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};

export default ApplicationTrackerCard;
