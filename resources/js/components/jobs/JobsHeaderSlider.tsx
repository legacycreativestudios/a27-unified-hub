import { useRef } from "react";
import Autoplay from "embla-carousel-autoplay";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
} from "@/components/ui/carousel";
import { Briefcase, Search, Building2, MapPin, ArrowRight, Star } from "lucide-react";
import { Job, formatSalary } from "@/hooks/useJobs";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface JobsHeaderSliderProps {
    jobs?: Job[];
}

const DEFAULT_SLIDES = [
    {
        id: 1,
        title: "Find Your Dream Job",
        description: "Discover thousands of opportunities not found on other platforms.",
        icon: Search,
        bgClass: "bg-gradient-to-r from-blue-600 to-indigo-700",
        pattern: "radial-gradient(circle at 10% 20%, rgba(255,255,255,0.1) 0%, transparent 20%)",
        href: "#search"
    },
    {
        id: 2,
        title: "Hiring Top Talent?",
        description: "Post your job today and reach thousands of qualified candidates.",
        icon: Briefcase,
        bgClass: "bg-gradient-to-r from-emerald-600 to-teal-700",
        pattern: "radial-gradient(circle at 90% 80%, rgba(255,255,255,0.1) 0%, transparent 20%)",
        href: "/dashboard/recruitment/jobs/new"
    },
    {
        id: 3,
        title: "Explore Categories",
        description: "Browse jobs by industry, skill level, and location.",
        icon: Building2,
        bgClass: "bg-gradient-to-r from-purple-600 to-pink-700",
        pattern: "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.1) 0%, transparent 40%)",
        href: "#search"
    }
];

const JobsHeaderSlider = ({ jobs = [] }: JobsHeaderSliderProps) => {
    const plugin = useRef(
        Autoplay({ delay: 6000, stopOnInteraction: false })
    );

    // Map jobs to slides if available
    const slides = jobs.length > 0 ? jobs.map((job, index) => {
        const colors = [
            "from-blue-600 to-indigo-700",
            "from-emerald-600 to-teal-700",
            "from-purple-600 to-pink-700",
            "from-orange-600 to-red-700",
            "from-gold to-gold/80"
        ];

        return {
            id: job.id,
            title: job.title,
            description: `${job.employer?.company_name || 'Top Employer'} is hiring in ${job.location || 'Remote'}`,
            icon: Briefcase,
            bgClass: `bg-gradient-to-r ${colors[index % colors.length]}`,
            pattern: "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.1) 0%, transparent 40%)",
            href: `/jobs/${job.slug || job.id}`,
            job: job
        };
    }) : DEFAULT_SLIDES;

    return (
        <Carousel
            plugins={[plugin.current]}
            opts={{ loop: true }}
            className="w-full"
            onMouseEnter={plugin.current.stop}
            onMouseLeave={plugin.current.reset}
        >
            <CarouselContent>
                {slides.map((slide: any) => (
                    <CarouselItem key={slide.id}>
                        <div className={`relative overflow-hidden rounded-3xl ${slide.bgClass} text-white min-h-[320px] md:min-h-[400px] flex items-center`}>
                            {/* Abstract Pattern overlay */}
                            <div
                                className="absolute inset-0 pointer-events-none"
                                style={{ background: slide.pattern }}
                            />

                            {/* Optional Image Background if it's a dynamic job */}
                            {slide.job?.featured_image_url && (
                                <div className="absolute inset-0 z-0">
                                    <img
                                        src={slide.job.featured_image_url}
                                        alt=""
                                        className="w-full h-full object-cover opacity-20 mix-blend-overlay"
                                    />
                                </div>
                            )}

                            <div className="relative z-10 p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8 w-full">
                                <div className="max-w-2xl space-y-6 text-center md:text-left">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-sm font-medium">
                                        {slide.job ? (
                                            <>
                                                <Star size={14} className="fill-white" />
                                                <span>Featured Opportunity</span>
                                            </>
                                        ) : (
                                            <>
                                                <slide.icon size={16} />
                                                <span>A27 Recruitment</span>
                                            </>
                                        )}
                                    </div>

                                    <h2 className="text-3xl md:text-5xl font-bold font-heading tracking-tight leading-loose md:leading-tight">
                                        {slide.title}
                                    </h2>

                                    <div className="space-y-4">
                                        <p className="text-lg md:text-xl text-white/90 max-w-lg">
                                            {slide.description}
                                        </p>

                                        {slide.job && (
                                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm font-medium text-white/80">
                                                <div className="flex items-center gap-1.5">
                                                    <MapPin size={16} />
                                                    <span>{slide.job.location || 'Remote'}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Briefcase size={16} />
                                                    <span>{slide.job.job_type?.replace('-', ' ')}</span>
                                                </div>
                                                <div className="bg-white/10 px-3 py-1 rounded-md">
                                                    {formatSalary(slide.job.salary_min, slide.job.salary_max)}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="pt-4">
                                        <Button size="lg" className="bg-white text-black hover:bg-white/90 border-none px-8 h-12 rounded-xl group" asChild>
                                            <Link to={slide.href}>
                                                {slide.job ? 'View Details' : 'Get Started'}
                                                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>

                                <div className="hidden md:block opacity-20 mix-blend-soft-light transform scale-110">
                                    <slide.icon size={280} />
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
