import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, DollarSign, ChevronRight, Briefcase, Building, Sparkles } from "lucide-react";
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
            <Card key={item.id} className="group hover:border-primary/50 transition-colors">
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
                                        <Link to={`/jobs/${job.slug || job.id}`}>{job.title}</Link>
                                    </h4>
                                    <p className="text-xs md:text-sm text-muted-foreground truncate">{job.employer?.company_name}</p>
                                </div>
                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0 shrink-0" asChild>
                                    <Link to={`/jobs/${job.slug || job.id}`}><ChevronRight className="h-5 w-5" /></Link>
                                </Button>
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
        );
    };

    const renderEmptyState = (type: string) => (
        <div className="text-center py-20 bg-card border rounded-xl border-dashed">
            {type === 'job' && <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />}
            {type === 'property' && <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />}
            {type === 'service' && <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />}

            <h3 className="text-lg font-medium">Coming Soon</h3>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                {type === 'job'
                    ? "We're curating the best jobs for you."
                    : "We're working on bringing you personalized recommendations for this category."}
            </p>
        </div>
    );

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Recommended For You</h1>
                    <p className="text-muted-foreground">
                        Personalized opportunities across all our services.
                    </p>
                </div>

                <Tabs defaultValue="all" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 max-w-2xl mb-8">
                        <TabsTrigger value="all">All</TabsTrigger>
                        <TabsTrigger value="jobs">Jobs</TabsTrigger>
                        <TabsTrigger value="real-estate">Real Estate</TabsTrigger>
                        <TabsTrigger value="services">Services</TabsTrigger>
                    </TabsList>

                    <TabsContent value="all" className="space-y-4">
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-40" />)}
                            </div>
                        ) : items.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {items.map((item) => {
                                    if (item.type === 'job') return renderJobCard(item);
                                    return null;
                                })}
                            </div>
                        ) : renderEmptyState('job')}
                    </TabsContent>

                    <TabsContent value="jobs">
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-40" />)}
                            </div>
                        ) : items.filter(i => i.type === 'job').length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {items.filter(i => i.type === 'job').map(renderJobCard)}
                            </div>
                        ) : renderEmptyState('job')}
                    </TabsContent>

                    <TabsContent value="real-estate">
                        {renderEmptyState('property')}
                    </TabsContent>

                    <TabsContent value="services">
                        {renderEmptyState('service')}
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
};

export default RecommendedFeed;
