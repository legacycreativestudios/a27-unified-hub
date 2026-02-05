import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Briefcase, ChevronRight, Loader2, DollarSign } from "lucide-react";
import { MatchScoreBadge } from "@/components/recruitment/MatchScoreBadge";
import { format } from "date-fns";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { useSettings } from "@/hooks/useSettings";

const isValidDate = (date: any) => {
    return date && !isNaN(new Date(date).getTime());
};

interface Job {
    id: number;
    slug: string;
    title: string;
    company_img?: string;
    employer: {
        name: string;
        company_name?: string;
        avatar?: string;
    };
    location: string;
    job_type: string;
    salary_min: string;
    salary_max: string;
    is_featured: boolean;
    created_at: string;
    created_at_human: string;
    match_score?: number;
    vetting_flags?: string[];
}

interface RecommendedJobsWidgetProps {
    jobs?: Job[];
    className?: string;
}

const RecommendedJobsWidget = ({ jobs: providedJobs, className }: RecommendedJobsWidgetProps) => {
    const [jobs, setJobs] = useState<Job[]>(providedJobs || []);
    const [isLoading, setIsLoading] = useState(!providedJobs);

    const { settings } = useSettings('design');
    const slidersConfig = settings.find(s => s.key === 'sliders_config')?.value;
    const parsedSliders = slidersConfig ? (typeof slidersConfig === 'string' ? JSON.parse(slidersConfig) : slidersConfig) : null;
    const config = parsedSliders?.recommended_jobs;

    useEffect(() => {
        if (providedJobs) {
            setJobs(providedJobs);
            setIsLoading(false);
            return;
        }

        const fetchJobs = async () => {
            try {
                const res = await axios.get("/jobs/recommended");
                setJobs(res.data);
            } catch (error) {
                console.error("Failed to load recommended jobs", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchJobs();
    }, [providedJobs]);

    if (isLoading) return <div className="h-40 flex items-center justify-center"><Loader2 className="animate-spin text-muted-foreground" /></div>;
    if (jobs.length === 0) return null;

    return (
        <div className={`space-y-4 ${className}`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold tracking-tight">{config?.title || "Recommended for You 🎯"}</h2>
                    {config?.subtitle && <p className="text-sm text-muted-foreground">{config.subtitle}</p>}
                </div>
                <Button variant="ghost" size="sm" asChild className="self-start md:self-auto">
                    <Link to="/dashboard/recruitment/jobs/recommended">View All <ChevronRight className="ml-1 h-4 w-4" /></Link>
                </Button>
            </div>

            <Carousel
                opts={{
                    align: "start",
                }}
                className="w-full"
            >
                <CarouselContent className="-ml-2 md:-ml-4">
                    {jobs.map((job) => (
                        <CarouselItem key={job.id} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
                            <Link to={`/jobs/${job.slug || job.id}`}>
                                <Card className="h-full hover:border-primary/50 transition-colors group cursor-pointer relative overflow-hidden">
                                    <div className={`absolute top-0 left-0 w-1 h-full transition-colors ${job.is_featured ? 'bg-amber-400' : 'bg-transparent group-hover:bg-primary'}`} />
                                    <CardContent className="p-3 md:p-4">
                                        <div className="flex gap-3 md:gap-4 mb-2 md:mb-3">
                                            <Avatar className="h-10 w-10 md:h-12 md:w-12 rounded-lg shrink-0">
                                                <AvatarImage src={`/storage/${job.employer?.avatar}`} />
                                                <AvatarFallback className="rounded-lg">{job.employer?.company_name?.[0]}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start gap-2">
                                                    <div className="min-w-0">
                                                        <h4 className="font-semibold text-base md:text-lg truncate group-hover:text-primary transition-colors">
                                                            {job.title}
                                                        </h4>
                                                        <p className="text-xs md:text-sm text-muted-foreground truncate">{job.employer?.company_name || job.employer?.name}</p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs md:text-sm text-muted-foreground mt-2 md:mt-3">
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="h-3 w-3 md:h-3.5 md:w-3.5" /> {job.location}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <DollarSign className="h-3 w-3 md:h-3.5 md:w-3.5" /> {Number(job.salary_min).toLocaleString()}
                                                    </span>
                                                    <Badge variant="secondary" className="font-normal capitalize ml-auto text-[10px] md:text-xs px-1.5 py-0 md:px-2.5 md:py-0.5 h-5 md:h-auto whitespace-nowrap">
                                                        {job.job_type?.replace('-', ' ')}
                                                    </Badge>
                                                </div>

                                                <div className="mt-3 pt-2 border-t flex items-center justify-between text-[10px] md:text-xs text-muted-foreground">
                                                    <span>Posted {job.created_at && isValidDate(job.created_at) ? format(new Date(job.created_at), 'MMM d') : 'Recently'}</span>
                                                    {job.match_score !== undefined ? (
                                                        <MatchScoreBadge score={job.match_score} flags={job.vetting_flags} className="shrink-0 h-5" />
                                                    ) : job.is_featured ? (
                                                        <span className="flex items-center gap-1 text-amber-600 font-medium">
                                                            Promoted
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 text-primary/80">
                                                            <Briefcase className="w-3 h-3" /> Recommended
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                <div className="hidden md:block">
                    <CarouselPrevious />
                    <CarouselNext />
                </div>
            </Carousel>
        </div>
    );
};

export default RecommendedJobsWidget;
