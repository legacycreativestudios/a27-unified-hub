import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Briefcase, DollarSign } from "lucide-react";
import { MatchScoreBadge } from "@/components/recruitment/MatchScoreBadge";
import { format } from "date-fns";

export interface JobData {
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
    created_at?: string;
    created_at_human?: string; // Optional/Compat
    match_score?: number;
    vetting_flags?: string[];
}

interface JobRecommendationCardProps {
    job: JobData;
}

export const JobRecommendationCard = ({ job }: JobRecommendationCardProps) => {
    return (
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
                                <span>Posted {job.created_at ? format(new Date(job.created_at), 'MMM d') : (job.created_at_human || 'Recently')}</span>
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
    );
};
