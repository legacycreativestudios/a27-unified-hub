import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { ChevronRight, Loader2, Building, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { JobRecommendationCard, JobData } from "@/components/recruitment/JobRecommendationCard";

type RecommendationItem =
    | { type: 'job'; id: string; data: JobData; score: number }
    | { type: 'property'; id: string; data: any; score: number }
    | { type: 'service'; id: string; data: any; score: number };

const RecommendedMixedWidget = () => {
    const [items, setItems] = useState<RecommendationItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const res = await axios.get("/recommendations");
                setItems(res.data);
            } catch (error) {
                console.error("Failed to load recommendations", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchRecommendations();
    }, []);

    const renderPlaceholderCard = (type: string) => (
        <Card className="h-full border-dashed flex flex-col items-center justify-center p-6 text-center text-muted-foreground bg-muted/30">
            {type === 'property' && <Building className="h-10 w-10 mb-3 opacity-20" />}
            {type === 'service' && <Sparkles className="h-10 w-10 mb-3 opacity-20" />}
            <span className="text-sm font-medium">Coming Soon</span>
            <span className="text-xs">Personalized {type} picks</span>
        </Card>
    );

    if (isLoading) return <div className="h-40 flex items-center justify-center"><Loader2 className="animate-spin text-muted-foreground" /></div>;

    // If absolutely empty, don't render widget
    if (items.length === 0) return null;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold tracking-tight">Recommended for You 🎯</h2>
                <Button variant="ghost" size="sm" asChild>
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
                    {items.map((item, index) => (
                        <CarouselItem key={`${item.type}-${index}`} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
                            {item.type === 'job' ? (
                                <JobRecommendationCard job={item.data} />
                            ) : (
                                renderPlaceholderCard(item.type)
                            )}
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

export default RecommendedMixedWidget;
