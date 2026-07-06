import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, DollarSign, ChevronRight, Briefcase } from "lucide-react";
import axios from "axios";
import { format } from "date-fns";

const RecommendedFeed = () => {
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const { data } = await axios.get('/recommendations');
                setItems(data);
            } catch (error) {
                console.error("Failed to load recommendations", error);
            } finally {
                setLoading(false);
            }
        };

        fetchRecommendations();
    }, []);

    const renderJobCard = (item: any) => {
        const job = item.data;
        return (
            <Link key={item.id} to={`/jobs/${job.slug || job.id}`} className="block">
                <Card className="group hover:border-primary/50 transition-colors cursor-pointer">
                    <CardContent className="p-3 md:p-4">
                        <div className="flex gap-3 md:gap-4 mb-2 md:mb-3">
                            <Avatar className="h-10 w-10 md:h-12 md:w-12 rounded-lg">
                                <AvatarImage src={`/storage/${job.employer?.avatar}`} />
                                <AvatarFallback className="rounded-lg">{job.employer?.company_name?.[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start gap-2">
                                    <div className="min-w-0">
                                        <h4 className="font-semibold text-base md:text-lg truncate group-hover:text-primary transition-colors">
                                            {job.title}
                                        </h4>
                                        <p className="text-xs md:text-sm text-muted-foreground truncate">{job.employer?.company_name}</p>
                                    </div>
                                    <div className="h-8 w-8 flex items-center justify-center shrink-0">
                                        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs md:text-sm text-muted-foreground mt-2 md:mt-3">
                                    <span className="flex items-center gap-1">
                                        <MapPin className="h-3 w-3 md:h-3.5 md:w-3.5" /> {job.location}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <DollarSign className="h-3 w-3 md:h-3.5 md:w-3.5" /> {Number(job.salary_min).toLocaleString()}
                                    </span>
                                    <Badge variant="secondary" className="font-normal capitalize ml-auto text-[10px] md:text-xs px-1.5 py-0 md:px-2.5 md:py-0.5 h-5 md:h-auto">
                                        {job.job_type?.replace('-', ' ') || 'Unspecified'}
                                    </Badge>
                                </div>

                                <div className="mt-3 pt-2 border-t flex items-center justify-between text-[10px] md:text-xs text-muted-foreground">
                                    <span>Posted {format(new Date(job.created_at), 'MMM d, yyyy')}</span>
                                    {item.score ? (
                                        <span className="flex items-center gap-1">
                                            Match:
                                            <span className={`font-bold ${item.score >= 80 ? 'text-green-500' : item.score >= 50 ? 'text-amber-500' : 'text-muted-foreground'}`}>
                                                {item.score}%
                                            </span>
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

    const renderEmptyState = () => (
        <div className="text-center py-20 bg-card border rounded-xl border-dashed">
            <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <h3 className="text-lg font-medium">Coming Soon</h3>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                We're curating the best jobs for you.
            </p>
        </div>
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Recommended For You</h1>
                <p className="text-muted-foreground">
                    Personalized job opportunities matching your profile.
                </p>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-40" />)}
                </div>
            ) : items.filter(i => i.type === 'job').length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {items.filter(i => i.type === 'job').map(renderJobCard)}
                </div>
            ) : renderEmptyState()}
        </div>
    );
};

export default RecommendedFeed;
