import { useRef } from "react";
import { motion } from "framer-motion";
import Autoplay from "embla-carousel-autoplay";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselDots,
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
                        <div className={`relative overflow-hidden ${slide.bgClass} text-white min-h-[400px] md:min-h-[480px] flex items-center justify-center pt-28 pb-12 md:pt-32 md:pb-16 px-4 md:px-16`}>
                            {/* Abstract Pattern overlay */}
                            <div
                                className="absolute inset-0 pointer-events-none opacity-30"
                                style={{ background: slide.pattern }}
                            />

                            {/* Optional Image Background if it's a dynamic job */}
                            {slide.job?.featured_image_url && (
                                <div className="absolute inset-0 z-0">
                                    <img
                                        src={slide.job.featured_image_url}
                                        alt=""
                                        className="w-full h-full object-cover opacity-10 mix-blend-overlay"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                </div>
                            )}

                            {/* Massive Background Icon for "Hero" feel */}
                            <div className="absolute -right-24 -bottom-24 opacity-10 mix-blend-overlay transform scale-150 rotate-12 pointer-events-none">
                                <slide.icon size={600} />
                            </div>

                            <div className="container mx-auto max-w-5xl relative z-10 text-center space-y-4">
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-4"
                                >
                                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-sm font-medium border border-white/10 mx-auto">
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

                                    <h2 className="text-4xl md:text-5xl lg:text-7xl font-bold font-heading tracking-tight leading-tight">
                                        {slide.title}
                                    </h2>

                                    <div className="space-y-4">
                                        {slide.job && (
                                            <div className="flex flex-wrap items-center justify-center gap-6 text-sm md:text-base font-medium text-white/80">
                                                <div className="flex items-center gap-2">
                                                    <MapPin size={20} className="text-white" />
                                                    <span>{slide.job.location || 'Remote'}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Briefcase size={20} className="text-white" />
                                                    <span className="capitalize">{slide.job.job_type?.replace('-', ' ')}</span>
                                                </div>
                                                <div className="bg-white/20 px-4 py-1.5 rounded-full backdrop-blur-md border border-white/10">
                                                    {formatSalary(slide.job.salary_min, slide.job.salary_max)}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                                        <Button size="lg" className="bg-white text-black hover:bg-white/90 border-none px-10 h-14 rounded-2xl group text-lg font-bold w-full sm:w-auto shadow-xl shadow-black/10 transition-transform active:scale-95" asChild>
                                            <Link to={slide.href}>
                                                {slide.job ? 'Apply Now' : 'Get Started'}
                                                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                                            </Link>
                                        </Button>
                                        {!slide.job && (
                                            <Button size="lg" variant="ghost" className="h-14 px-10 text-lg border border-white/30 text-white hover:bg-white/10 rounded-2xl w-full sm:w-auto" asChild>
                                                <Link to="/jobs">Browse All</Link>
                                            </Button>
                                        )}
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>
            <CarouselDots className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 [&>button]:bg-white/20 [&>button[class*='bg-primary']]:bg-white" />
        </Carousel>
    );
};

export default JobsHeaderSlider;
