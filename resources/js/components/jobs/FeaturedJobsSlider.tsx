import { useRef } from "react";
import Autoplay from "embla-carousel-autoplay";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { Job } from "@/hooks/useJobs";
import JobCard from "@/components/jobs/JobCard";

interface FeaturedJobsSliderProps {
    jobs: Job[];
}

const FeaturedJobsSlider = ({ jobs }: FeaturedJobsSliderProps) => {
    const plugin = useRef(
        Autoplay({ delay: 4000, stopOnInteraction: false })
    );

    if (jobs.length === 0) return null;

    return (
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
            <CarouselContent className="-ml-4 pb-4">
                {jobs.map((job) => (
                    <CarouselItem key={job.id} className="pl-4 md:basis-1/2 lg:basis-1/4">
                        <div className="h-full">
                            <JobCard job={job} />
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>
            {/* Added controls for better usability with list */}
            <div className="hidden md:block">
                <CarouselPrevious className="-left-4 border-primary/20 hover:bg-primary/10 hover:text-primary" />
                <CarouselNext className="-right-4 border-primary/20 hover:bg-primary/10 hover:text-primary" />
            </div>
        </Carousel>
    );
};

export default FeaturedJobsSlider;
