import { useRef } from "react";
import Autoplay from "embla-carousel-autoplay";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
} from "@/components/ui/carousel";
import { Briefcase, Search, Building2 } from "lucide-react";

const slides = [
    {
        id: 1,
        title: "Find Your Dream Job",
        description: "Discover thousands of opportunities not found on other platforms.",
        // cta: "Search Jobs", // Removed
        // link: "#search",
        icon: Search,
        bgClass: "bg-gradient-to-r from-blue-600 to-indigo-700",
        pattern: "radial-gradient(circle at 10% 20%, rgba(255,255,255,0.1) 0%, transparent 20%)"
    },
    {
        id: 2,
        title: "Hiring Top Talent?",
        description: "Post your job today and reach thousands of qualified candidates.",
        // cta: "Post a Job",
        // link: "/dashboard/recruitment/jobs/new",
        icon: Briefcase,
        bgClass: "bg-gradient-to-r from-emerald-600 to-teal-700",
        pattern: "radial-gradient(circle at 90% 80%, rgba(255,255,255,0.1) 0%, transparent 20%)"
    },
    {
        id: 3,
        title: "Explore Categories",
        description: "Browse jobs by industry, skill level, and location.",
        // cta: "Browse All",
        // link: "#categories",
        icon: Building2,
        bgClass: "bg-gradient-to-r from-purple-600 to-pink-700",
        pattern: "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.1) 0%, transparent 40%)"
    }
];

const JobsHeaderSlider = () => {
    const plugin = useRef(
        Autoplay({ delay: 5000, stopOnInteraction: false })
    );

    return (
        <Carousel
            plugins={[plugin.current]}
            opts={{ loop: true }}
            className="w-full"
            onMouseEnter={plugin.current.stop}
            onMouseLeave={plugin.current.reset}
        >
            <CarouselContent>
                {slides.map((slide) => (
                    <CarouselItem key={slide.id}>
                        <div className={`relative overflow-hidden rounded-3xl ${slide.bgClass} text-white`}>
                            {/* Abstract Pattern overlay */}
                            <div
                                className="absolute inset-0 pointer-events-none"
                                style={{ background: slide.pattern }}
                            />

                            <div className="relative z-10 p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8">
                                <div className="max-w-2xl space-y-6 text-center md:text-left">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-sm font-medium">
                                        <slide.icon size={16} />
                                        <span>Featured</span>
                                    </div>

                                    <h2 className="text-3xl md:text-5xl font-bold font-heading tracking-tight leading-tight">
                                        {slide.title}
                                    </h2>

                                    <p className="text-lg md:text-xl text-white/90 max-w-lg">
                                        {slide.description}
                                    </p>


                                </div>

                                <div className="hidden md:block opacity-80 mix-blend-soft-light transform scale-110">
                                    <slide.icon size={200} />
                                </div>
                            </div>
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>

        </Carousel>
    );
};

export default JobsHeaderSlider;
