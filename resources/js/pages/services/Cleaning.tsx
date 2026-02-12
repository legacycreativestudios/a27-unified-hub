import { Link } from "react-router-dom";
import { CheckCircle2, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";

import { useMaintenanceMode } from "@/hooks/useMaintenanceMode";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/hooks/useSettings";
import HeroSection from "@/components/landing/HeroSection";
import { useSEO, structuredData } from "@/hooks/useSEO";

const Cleaning = () => {
    useSEO({
        title: 'Professional Cleaning Services',
        description: 'A27 Global Services provides professional cleaning for homes and offices with verified professionals, smart scheduling, and quality audits. Book your cleaning service today.',
        canonicalPath: '/services/cleaning',
        keywords: ['cleaning services', 'professional cleaning', 'office cleaning', 'home cleaning', 'facility management', 'Nigeria cleaning'],
        structuredData: structuredData.service({
            name: 'Professional Cleaning Services',
            description: 'Professional cleaning services for homes and offices with verified professionals, smart scheduling, and quality audits.',
            url: '/services/cleaning',
        }),
    });
    const { maintenanceMode } = useMaintenanceMode();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const { settings } = useSettings('design');
    const heroesConfig = settings.find(s => s.key === 'heroes_config')?.value;
    const parsedHeroes = heroesConfig ? (typeof heroesConfig === 'string' ? JSON.parse(heroesConfig) : heroesConfig) : null;
    const pageHero = parsedHeroes?.cleaning;

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            {/* Hero Section */}
            <HeroSection
                {...pageHero}
                cta1={maintenanceMode && !isAdmin ? { text: "Service Paused", href: "#" } : pageHero?.cta1}
            />

            {/* The Problem (Agitation) */}
            <section className="py-16 md:py-24 bg-background border-y border-border/50">
                <div className="max-w-7xl mx-auto px-4 md:px-8 grid lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-6">
                        <h2 className="text-3xl md:text-4xl font-heading font-medium text-foreground text-balance">
                            Environmental Chaos Stifles Momentum.
                        </h2>
                        <p className="text-muted-foreground text-lg leading-relaxed">
                            Substandard cleaning isn't just a nuisance—it's a liability. It impacts employee morale, compromises client impressions, and accelerates asset depreciation.
                        </p>
                        <p className="text-foreground text-lg leading-relaxed font-medium">
                            Managing multiple unverified cleaners leads to inconsistent quality and security risks. A27 provides the structure you're missing.
                        </p>
                    </div>
                    <div className="relative p-8 rounded-2xl bg-card border border-border">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl" />
                        <div className="grid gap-6">
                            {[
                                { label: "Project Delays", value: "Avg +40%" },
                                { label: "Hidden Costs", value: "Significant" },
                                { label: "Redesign Frequency", value: "High" }
                            ].map((stat: { label: string; value: string }) => (
                                <div key={stat.label} className="flex items-center justify-between p-4 rounded-lg bg-secondary/30">
                                    <span className="text-muted-foreground">{stat.label}</span>
                                    <span className="text-red-400 font-mono font-medium">{stat.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Feature Highlights */}
            <section className="py-16 md:py-24 bg-background overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    <div className="text-left md:text-center max-w-3xl mx-auto mb-20">
                        <h2 className="text-3xl md:text-5xl font-heading font-medium mb-6">Structured Hygiene.</h2>
                        <p className="text-lg text-muted-foreground">
                            We don't just clean; we manage environments using a data-backed, systematic approach.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: Sparkles,
                                title: "Smart Scheduling",
                                desc: "Automated recurring bookings and real-time status tracking via your A27 dashboard."
                            },
                            {
                                icon: ShieldCheck,
                                title: "Verified Professionals",
                                desc: "Every personnel undergoes rigorous background checks and A27 standard certification."
                            },
                            {
                                icon: CheckCircle2,
                                title: "Quality Audits",
                                desc: "Regular inspection reports and feedback loops to ensure zero deviation from standards."
                            }
                        ].map((feature, i) => (
                            <div key={i} className="p-8 rounded-2xl bg-card border border-border group hover:border-primary/30 transition-all duration-300">
                                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                                    <feature.icon className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-heading font-medium mb-3">{feature.title}</h3>
                                <p className="text-muted-foreground leading-relaxed italic">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* B2B Process Section */}
            <section className="py-16 md:py-24 bg-secondary/10 border-y border-border/50">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <img
                            src="https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&q=80&w=1200"
                            className="rounded-3xl shadow-2xl"
                            alt="Facility Management"
                        />
                        <div className="space-y-8">
                            <h2 className="text-3xl md:text-4xl font-heading font-medium text-foreground">Facility Management for the Modern Business.</h2>
                            <p className="text-muted-foreground text-lg leading-relaxed">
                                From single office suites to industrial complexes, we provide the logistical backbone for your environment.
                            </p>
                            <div className="space-y-4">
                                {[
                                    { title: "Standardized Protocol", desc: "Uniform quality across all your locations." },
                                    { title: "Consolidated Billing", desc: "Manage all cleaning expenses in one invoice." },
                                    { title: "Dedicated Support", desc: "A single point of contact for all your facility needs." }
                                ].map((item, i) => (
                                    <div key={i} className="flex gap-4 p-4 rounded-xl bg-background border border-border">
                                        <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                                            <div className="h-2 w-2 rounded-full bg-primary" />
                                        </div>
                                        <div>
                                            <h4 className="font-medium mb-1">{item.title}</h4>
                                            <p className="text-sm text-muted-foreground">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4">
                <div className="max-w-5xl mx-auto rounded-3xl bg-primary p-8 md:p-16 text-center text-primary-foreground relative overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=1920')] opacity-10 bg-cover bg-center" />
                    <div className="relative z-10 space-y-8">
                        <h2 className="text-3xl md:text-5xl font-heading font-medium">Standardize Your Environment.</h2>
                        <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
                            Join the businesses and individuals who trust A27 for uncompromising purity and operational excellence.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Button
                                size="lg"
                                variant="secondary"
                                className="h-14 px-10 text-primary font-bold w-full sm:w-auto"
                                asChild={!maintenanceMode || isAdmin}
                                disabled={maintenanceMode && !isAdmin}
                            >
                                {maintenanceMode && !isAdmin ? (
                                    <span>Booking Paused</span>
                                ) : (
                                    <Link to="/contact">Book a Consultation</Link>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default Cleaning;
