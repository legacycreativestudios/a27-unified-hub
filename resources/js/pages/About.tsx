import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import ValueSection from "@/components/landing/ValueSection";
import CapabilitiesSection from "@/components/landing/CapabilitiesSection";
import DifferentiationSection from "@/components/landing/DifferentiationSection";
import SocialProofSection from "@/components/landing/SocialProofSection";
import CtaSection from "@/components/landing/CtaSection";
import Footer from "@/components/landing/Footer";
import BoxedLayout from "@/components/layout/BoxedLayout";
import { motion } from "framer-motion";
import { Building, Sparkles, Users } from "lucide-react";

import { useSettings } from "@/hooks/useSettings";
import { useSEO } from "@/hooks/useSEO";

const About = () => {
    const { settings } = useSettings('design');

    useSEO({
        title: 'About Us',
        description: 'Learn about A27 Global Services — the architect of your lifestyle. One partner for recruitment, real estate, cleaning, and interior design with total clarity.',
        canonicalPath: '/about',
    });

    const heroesConfig = settings.find(s => s.key === 'heroes_config')?.value;
    const parsedHeroes = heroesConfig ? (typeof heroesConfig === 'string' ? JSON.parse(heroesConfig) : heroesConfig) : null;
    const aboutHero = parsedHeroes?.about || parsedHeroes?.home;

    return (
        <BoxedLayout hasHero={true}>
            <Navbar />
            <main>
                <HeroSection 
                    title="The Architect of Your Lifestyle"
                    subtitle="We built A27 because excellence shouldn't be fragmented. One partner. Total clarity."
                    {...aboutHero} 
                />
                
                {/* The Origin Story - Merged from original About */}
                <section className="py-24 border-y border-border/50 relative overflow-hidden bg-background">
                    <div className="max-w-7xl mx-auto px-4 md:px-8 grid lg:grid-cols-2 gap-16 items-center">
                        <div className="order-2 lg:order-1 relative">
                            <div className="aspect-square rounded-2xl overflow-hidden grayscale hover:grayscale-0 transition-all duration-700 shadow-2xl">
                                <img
                                    src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80"
                                    alt="Modern Architecture"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-primary/10 rounded-full blur-3xl -z-10" />
                        </div>

                        <div className="order-1 lg:order-2 space-y-8">
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                            >
                                <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-secondary text-primary mb-3 border border-border/50">
                                    Our Origin
                                </span>
                                <h2 className="text-3xl md:text-5xl font-heading font-medium mb-6 text-foreground">Born from <span className="text-plum">Frustration.</span></h2>
                                <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
                                    <p>
                                        A27 began with a simple observation: Managing a premium lifestyle required too many phone calls. Real estate agents, recruiters, contractors—all operating in silos, all with varying standards.
                                    </p>
                                    <p>
                                        We saw busy professionals acting as project managers for their own lives, bridging the gaps between vendors who didn't talk to each other.
                                    </p>
                                    <p className="font-medium text-foreground">
                                        We asked: What if one entity could manage it all with a single standard of perfection?
                                    </p>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                <ValueSection />
                
                {/* Methodology Section from original About */}
                <section className="py-32 bg-secondary/10">
                    <div className="max-w-7xl mx-auto px-4 md:px-8">
                        <div className="text-center max-w-3xl mx-auto mb-20">
                            <span className="text-sm font-medium tracking-widest uppercase text-plum/80">The Methodology</span>
                            <h2 className="mt-4 text-3xl md:text-5xl font-heading font-medium text-foreground">The Kinetic Ecosystem</h2>
                            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                                A house is just a building until it is clean. It is just a space until it is staffed. Our services are not random; they are the three pillars of a functioning high-end life.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8 relative">
                            <div className="relative z-10 bg-background/50 backdrop-blur-sm border border-border p-8 rounded-2xl text-center group hover:border-plum/50 transition-colors">
                                <div className="w-16 h-16 mx-auto bg-background border-4 border-secondary rounded-full flex items-center justify-center mb-6 text-plum group-hover:scale-110 transition-transform">
                                    <Building className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-heading font-medium mb-3">Acquisition</h3>
                                <p className="text-muted-foreground">
                                    <span className="font-medium">Real Estate.</span> You buy the asset. We ensure it's the right investment, secured with discretion.
                                </p>
                            </div>

                            <div className="relative z-10 bg-background/50 backdrop-blur-sm border border-border p-8 rounded-2xl text-center group hover:border-plum/50 transition-colors shadow-xl">
                                <div className="w-16 h-16 mx-auto bg-background border-4 border-secondary rounded-full flex items-center justify-center mb-6 text-plum group-hover:scale-110 transition-transform">
                                    <Sparkles className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-heading font-medium mb-3">Maintenance</h3>
                                <p className="text-muted-foreground">
                                    <span className="font-medium">Cleaning & Design.</span> You protect the asset. We maintain showroom standards daily.
                                </p>
                            </div>

                            <div className="relative z-10 bg-background/50 backdrop-blur-sm border border-border p-8 rounded-2xl text-center group hover:border-plum/50 transition-colors">
                                <div className="w-16 h-16 mx-auto bg-background border-4 border-secondary rounded-full flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                                    <Users className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-heading font-medium mb-3">Operation</h3>
                                <p className="text-muted-foreground">
                                    <span className="font-medium">Recruitment.</span> You staff the asset. We place the talent that brings the space to life.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <CapabilitiesSection />
                <DifferentiationSection />
                <SocialProofSection />
                <CtaSection />
            </main>
            <Footer />
        </BoxedLayout>
    );
};

export default About;
