import { motion } from "framer-motion";
import { useSettings } from "@/hooks/useSettings";
import { Quote } from "lucide-react";

const SocialProofSection = () => {
    const { settings } = useSettings('design');
    const slidersConfig = settings.find(s => s.key === 'sliders_config')?.value;
    const parsedSliders = slidersConfig ? (typeof slidersConfig === 'string' ? JSON.parse(slidersConfig) : slidersConfig) : null;

    const rawStats = parsedSliders?.social_proof?.stats;
    const stats = (Array.isArray(rawStats) && rawStats.length > 0) ? rawStats : [
        { label: "Successful Placements", value: "120+" },
        { label: "Properties Managed", value: "$45M+" },
        { label: "Client Retention Rate", value: "98%" },
    ];

    const rawIndustries = parsedSliders?.social_proof?.industries;
    const industries = (Array.isArray(rawIndustries) && rawIndustries.length > 0) ? rawIndustries : [
        "Financial Services",
        "Technology",
        "Real Estate Development",
        "Luxury Retail",
        "Private Family Offices"
    ];

    const testimonials = Array.isArray(parsedSliders?.testimonials) ? parsedSliders.testimonials : [];

    return (
        <section className="py-24 bg-background">
            <div className="max-w-7xl mx-auto px-4 md:px-8">
                <div className="text-center mb-16 space-y-4">
                    <h2 className="text-3xl md:text-4xl font-heading font-medium text-foreground text-balance">
                        Trusted by Individuals & Organizations
                    </h2>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-8 mb-24 border-y border-border/50 py-12">
                    {stats.map((stat: any, index: number) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="text-center space-y-2"
                        >
                            <div className="text-4xl md:text-5xl font-heading font-bold text-plum">
                                {stat.value}
                            </div>
                            <div className="text-sm text-muted-foreground uppercase tracking-wider">
                                {stat.label}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Testimonials */}
                {testimonials.length > 0 && (
                    <div className="mb-32">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {testimonials.map((t: any, i: number) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    className="p-8 rounded-3xl bg-secondary/10 border border-border/40 relative group hover:bg-secondary/20 transition-all"
                                >
                                    <Quote className="absolute top-6 right-8 text-primary/10 h-12 w-12 group-hover:text-primary/20 transition-colors" />
                                    <div className="space-y-4 relative z-10">
                                        <p className="text-lg text-foreground italic leading-relaxed">
                                            "{t.content}"
                                        </p>
                                        <div>
                                            <h4 className="font-bold text-foreground">{t.name}</h4>
                                            <p className="text-sm text-muted-foreground">{t.role}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Industries */}
                <div className="text-center space-y-8">
                    <h3 className="text-sm font-medium text-foreground/70 uppercase tracking-widest">
                        Serving Leaders In
                    </h3>
                    <div className="flex flex-wrap justify-center gap-x-8 gap-y-4">
                        {industries.map((industry: string) => (
                            <span
                                key={industry}
                                className="text-lg md:text-xl text-muted-foreground font-light hover:text-gold transition-colors cursor-default"
                            >
                                {industry}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SocialProofSection;
