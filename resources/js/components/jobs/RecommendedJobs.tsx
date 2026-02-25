import { useRef } from "react";
import Autoplay from "embla-carousel-autoplay";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { Sparkles, LogIn } from "lucide-react";
import { Job } from "@/hooks/useJobs";
import JobCard from "./JobCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface RecommendedJobsProps {
    jobs: Job[];
    isAuthenticated: boolean;
    isLoading?: boolean;
}

const RecommendedJobs = ({ jobs, isAuthenticated, isLoading }: RecommendedJobsProps) => {
    const plugin = useRef(
        Autoplay({ delay: 6000, stopOnInteraction: true })
    );

    if (!isAuthenticated) {
        return (
            <section className="py-4 bg-card/50 backdrop-blur-sm rounded-2xl border border-border px-6 overflow-hidden relative group">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                    {/* Left: Button */}
                    <div className="flex-shrink-0 w-full lg:w-auto order-3 lg:order-1">
                        <Button asChild className="w-full lg:w-auto rounded-xl h-12 px-8 font-bold bg-gold hover:bg-gold/90 text-black shadow-none">
                            <Link to="/login" className="flex items-center gap-2">
                                <LogIn className="w-4 h-4" />
                                Sign In to View Matches
                            </Link>
                        </Button>
                    </div>

                    {/* Middle: Subtitle */}
                    <div className="flex-1 text-center lg:text-left order-2">
                        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-md mx-auto lg:mx-0">
                            Get tailored job matches based on your unique skills and experience using our advanced DNA algorithm.
                        </p>
                    </div>

                    {/* Right: Headline */}
                    <div className="flex-shrink-0 text-center lg:text-right order-1 lg:order-3">
                        <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground">
                            Find Roles That Match Your <span className="text-gold uppercase">DNA</span>
                        </h2>
                    </div>
                </div>
            </section>
        );
    }

    if (isLoading) {
        return (
            <section className="py-10 bg-secondary/5 rounded-[2.5rem] border border-border/50 px-6 md:px-10 overflow-hidden">
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 bg-secondary/50 animate-pulse rounded-2xl" />
                    <div className="space-y-2">
                        <div className="w-48 h-6 bg-secondary/50 animate-pulse rounded-md" />
                        <div className="w-32 h-4 bg-secondary/50 animate-pulse rounded-md" />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-64 bg-secondary/30 animate-pulse rounded-3xl" />
                    ))}
                </div>
            </section>
        );
    }

    if (jobs.length === 0) {
        return (
            <section className="py-10 bg-secondary/5 rounded-[2.5rem] border border-border/50 px-6 md:px-10 overflow-hidden">
                <div className="flex flex-col items-center text-center py-4">
                    <div className="p-4 bg-secondary/20 rounded-full mb-4">
                        <Sparkles className="h-8 w-8 text-gold opacity-50" />
                    </div>
                    <h2 className="text-xl font-bold text-foreground mb-2">Finding Your DNA Matches</h2>
                    <p className="text-muted-foreground max-w-sm">
                        Complete your profile and upload your CV to help our DNA algorithm find the perfect roles for you.
                    </p>
                    <Button variant="link" asChild className="mt-2 text-gold hover:text-gold/80">
                        <Link to="/candidate/profile">Complete Profile</Link>
                    </Button>
                </div>
            </section>
        );
    }

    return (
        <section className="py-10 bg-secondary/5 rounded-[2.5rem] border border-border/50 px-6 md:px-10 overflow-hidden">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3 md:gap-4">
                    <div className="p-2 md:p-3 bg-gold text-black rounded-xl md:rounded-2xl shadow-none">
                        <Sparkles className="h-4 w-4 md:h-6 md:w-6" />
                    </div>
                    <div>
                        <h2 className="text-lg md:text-2xl font-black tracking-tight text-foreground">Recommended For You</h2>
                        <p className="text-muted-foreground text-[10px] md:text-sm font-medium">Based on your CV and career profile</p>
                    </div>
                </div>
            </div>

            <div className="relative group">
                <Carousel
                    plugins={[plugin.current]}
                    opts={{
                        align: "start",
                        loop: true,
                    }}
                    className="w-full"
                    onMouseEnter={plugin.current.stop}
                    onMouseLeave={plugin.current.reset}
                >
                    <CarouselContent className="-ml-4">
                        {jobs.map((job) => (
                            <CarouselItem key={job.id} className="pl-4 basis-full md:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                                <div className="h-full p-1 relative">
                                    {job.match_score && (
                                        <div className="absolute top-4 right-4 z-20 px-3 py-1 bg-gold text-white text-xs font-bold rounded-full">
                                            {job.match_score}% Match
                                        </div>
                                    )}
                                    <JobCard job={job} layout="grid" />
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>

                    {/* Navigation */}
                    <div className="flex items-center gap-2 mt-6 lg:mt-0 lg:absolute lg:-top-16 lg:right-0">
                        <CarouselPrevious className="static translate-y-0 h-10 w-10 flex items-center justify-center bg-background border-border hover:bg-gold hover:text-white transition-all rounded-xl" />
                        <CarouselNext className="static translate-y-0 h-10 w-10 flex items-center justify-center bg-background border-border hover:bg-gold hover:text-white transition-all rounded-xl" />
                    </div>
                </Carousel>
            </div>
        </section>
    );
};

export default RecommendedJobs;
