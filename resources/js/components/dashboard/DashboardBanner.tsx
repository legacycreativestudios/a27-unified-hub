import { useRef } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/hooks/useSettings";

const DashboardBanner = () => {
    const { user } = useAuth();
    const { settings } = useSettings('design');
    const plugin = useRef(
        Autoplay({ delay: 5000, stopOnInteraction: true })
    );

    const slidersConfig = settings.find(s => s.key === 'sliders_config')?.value;
    const parsedSliders = slidersConfig ? (typeof slidersConfig === 'string' ? JSON.parse(slidersConfig) : slidersConfig) : null;

    const defaultSlides = [
        {
            id: 'd1',
            title: `Welcome back, ${user?.name.split(' ')[0]}!`,
            description: "Manage your jobs, properties, and services in one place.",
            cta: "View Profile",
            link: "/dashboard/profile",
            bgClass: "bg-slate-900",
        },
        {
            id: 'd2',
            title: "Get 50% Off Cleaning",
            description: "Book your first home cleaning today and save big.",
            cta: "Book Now",
            link: "/dashboard/cleaning",
            bgClass: "bg-blue-600",
        }
    ];

    const slides = parsedSliders?.dashboard_banner?.length > 0
        ? parsedSliders.dashboard_banner.map((s: any, i: number) => ({ ...s, id: `s-${i}` }))
        : defaultSlides;

    return (
        <Carousel
            plugins={[plugin.current]}
            className="w-full relative group"
            onMouseEnter={plugin.current.stop}
            onMouseLeave={plugin.current.reset}
        >
            <CarouselContent>
                {slides.map((slide: any) => (
                    <CarouselItem key={slide.id}>
                        <div className={`relative w-full overflow-hidden rounded-2xl bg-black text-white shadow-lg ${slide.bgImage ? 'h-auto aspect-auto' : 'aspect-[16/9]'} md:aspect-[3/1] lg:aspect-[3.5/1]`}>
                            {/* Background Image */}
                            {slide.bgImage && (
                                <div className="relative w-full h-auto md:absolute md:inset-0 md:h-full overflow-hidden bg-black">
                                    <img
                                        src={slide.bgImage}
                                        className="w-full h-auto block md:absolute md:inset-0 md:h-full md:w-full md:object-cover transition-transform duration-[10s] ease-out group-hover:scale-110"
                                        alt=""
                                    />
                                    <div className="absolute inset-0 bg-black/5" />
                                </div>
                            )}

                            {/* Abstract overlay (circles) - only show if no bg image for cleaner look */}
                            {!slide.bgImage && (
                                <>
                                    <div className="absolute top-0 right-0 -mr-16 -mt-16 h-48 w-48 rounded-full bg-white/10 blur-3xl opacity-50" />
                                    <div className="absolute bottom-0 left-0 -ml-16 -mb-16 h-48 w-48 rounded-full bg-white/10 blur-3xl opacity-50" />
                                </>
                            )}

                            <div className={`${slide.bgImage ? 'absolute inset-0' : 'relative'} z-10 flex h-full flex-col justify-center px-6 md:px-10`}>
                                <div className="max-w-xl">
                                    {slide.title && (
                                        <h2 className="text-xl md:text-3xl font-bold tracking-tight mb-1 leading-tight drop-shadow-md">
                                            {slide.title}
                                        </h2>
                                    )}
                                    {slide.description && (
                                        <p className="text-white/90 text-xs md:text-base font-medium mb-3 md:mb-5 line-clamp-2 md:line-clamp-none max-w-sm drop-shadow-md">
                                            {slide.description}
                                        </p>
                                    )}
                                    {(slide.cta || slide.link) && (
                                        <Button variant="secondary" size="sm" className="md:size-lg font-bold text-primary px-4 md:px-6 rounded-full hover:bg-white transition-all shadow-xl shadow-black/20" asChild>
                                            <Link to={slide.link || "#"}>{slide.cta || "View More"}</Link>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>
            {/* Navigation hidden on mobile, visible on hover desktop */}
            <div className="hidden md:block opacity-0 group-hover:opacity-100 transition-opacity">
                <CarouselPrevious className="left-4 bg-black/20 border-none text-white hover:bg-black/40" />
                <CarouselNext className="right-4 bg-black/20 border-none text-white hover:bg-black/40" />
            </div>
        </Carousel>
    );
};

export default DashboardBanner;
