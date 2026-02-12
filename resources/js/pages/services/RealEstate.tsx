import { Link } from "react-router-dom";
import { ShieldCheck, Map, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";

import { useProperties } from "@/hooks/useProperties";
import { useMaintenanceMode } from "@/hooks/useMaintenanceMode";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/hooks/useSettings";
import HeroSection from "@/components/landing/HeroSection";
import { useSEO, structuredData } from "@/hooks/useSEO";

const RealEstate = () => {
    useSEO({
        title: 'Real Estate & Property Investment',
        description: 'A27 Global Services provides premium real estate services including property acquisition, management, and investment advisory. Browse verified listings and invest with certainty.',
        canonicalPath: '/services/real-estate',
        keywords: ['real estate', 'property investment', 'property management', 'Nigeria real estate', 'luxury properties', 'verified listings'],
        structuredData: structuredData.service({
            name: 'Real Estate & Property Investment',
            description: 'Premium real estate services including property acquisition, portfolio management, and investment advisory for discerning investors.',
            url: '/services/real-estate',
        }),
    });
    const { maintenanceMode } = useMaintenanceMode();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const { properties, isLoading } = useProperties();

    const { settings } = useSettings('design');
    const heroesConfig = settings.find(s => s.key === 'heroes_config')?.value;
    const parsedHeroes = heroesConfig ? (typeof heroesConfig === 'string' ? JSON.parse(heroesConfig) : heroesConfig) : null;
    const pageHero = parsedHeroes?.['real-estate'];

    // Filter featured properties
    const featured = properties.filter((p: any) => p.is_featured).slice(0, 3);

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            <HeroSection
                {...pageHero}
                cta1={maintenanceMode && !isAdmin
                    ? { text: "Service Paused", href: "#" }
                    : { text: pageHero?.cta1?.text || "Explore Listings", href: "/real-estate/properties" }
                }
            />

            {/* The Problem (Agitation) */}
            <section className="py-20 md:py-24 bg-background border-y border-border/50">
                <div className="max-w-7xl mx-auto px-4 md:px-8 grid lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-6">
                        <h2 className="text-3xl md:text-4xl font-heading font-medium text-foreground">
                            Real Estate Decisions Driven by Intelligence, Not Impulse.
                        </h2>
                        <p className="text-muted-foreground text-lg leading-relaxed">
                            The market is flooded with 'opportunities' that are actually liabilities. Unverified titles, overpriced listings, and hidden structural defects are the norm.
                        </p>
                        <p className="text-foreground text-lg leading-relaxed font-medium">
                            Acquire, manage, and divest assets with the precision of an institutional investor. Discretion guaranteed.
                        </p>
                    </div>
                    <div className="relative p-8 rounded-2xl bg-card border border-border md:translate-x-8">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl" />
                        <div className="grid gap-6">
                            {[
                                { label: "Unverified Titles", value: "High Risk" },
                                { label: "Overpriced Listings", value: "Avg +25%" },
                                { label: "Wasted Viewing Time", value: "Significant" }
                            ].map((stat: any) => (
                                <div key={stat.label} className="flex items-center justify-between p-4 rounded-lg bg-secondary/30">
                                    <span className="text-muted-foreground">{stat.label}</span>
                                    <span className="text-red-400 font-mono font-medium">{stat.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Portfolio Highlight */}
            <section id="portfolio" className="py-20 md:py-24 bg-background overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
                        <div className="max-w-2xl">
                            <h2 className="text-3xl md:text-5xl font-heading font-medium mb-6">Featured Portfolio.</h2>
                            <p className="text-lg text-muted-foreground italic">
                                A curated selection of high-yield residential and commercial assets currently under A27 management.
                            </p>
                        </div>
                        <Button variant="outline" className="h-12 px-8 border-border hover:bg-secondary rounded-xl" asChild>
                            <Link to="/real-estate/properties">View All Holdings</Link>
                        </Button>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {isLoading ? (
                            Array(3).fill(0).map((_, i) => (
                                <div key={i} className="rounded-xl overflow-hidden bg-background border border-border h-[400px] animate-pulse">
                                    <div className="h-48 bg-muted" />
                                    <div className="p-6 space-y-4">
                                        <div className="h-4 w-24 bg-muted rounded" />
                                        <div className="h-6 w-3/4 bg-muted rounded" />
                                        <div className="h-4 w-1/2 bg-muted rounded" />
                                    </div>
                                </div>
                            ))
                        ) : featured.length > 0 ? (
                            featured.map((item: any) => (
                                <div key={item.id} className="group rounded-xl overflow-hidden bg-background border border-border transition-all hover:shadow-lg">
                                    <div className="h-48 overflow-hidden relative">
                                        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white z-10 capitalize">
                                            {item.property_type}
                                        </div>
                                        <img
                                            src={item.images?.[0] ? `/storage/${item.images[0]}` : "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800"}
                                            alt={item.title}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    </div>
                                    <div className="p-6">
                                        <div className="flex items-center gap-2 text-primary text-sm font-medium mb-2">
                                            <Map className="w-4 h-4" />
                                            {item.location}
                                        </div>
                                        <h3 className="text-xl font-heading font-medium mb-4 line-clamp-1">{item.title}</h3>
                                        <div className="flex items-center justify-between pb-4 border-b border-border">
                                            <div className="text-2xl font-bold text-foreground">
                                                {new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(item.price)}
                                            </div>
                                        </div>
                                        <div className="flex gap-4 pt-4">
                                            <Button className="flex-1 h-11 rounded-lg" asChild>
                                                <Link to={`/real-estate/properties/${item.slug}`}>Details</Link>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full py-12 text-center text-muted-foreground bg-secondary/30 rounded-2xl">
                                <p>No featured properties available right now.</p>
                                <Button variant="link" asChild>
                                    <Link to="/real-estate/properties">Browse all listings</Link>
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* The Process */}
            <section className="py-20 md:py-24 bg-card border-y border-border/50">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    <div className="mb-20 space-y-4">
                        <h2 className="text-3xl md:text-5xl font-heading font-medium">Systematic Acquisition.</h2>
                        <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed italic">
                            A27’s four-stage protocol ensures every asset we touch meets the standard of absolute certainty.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-4 gap-8">
                        {[
                            { step: "01", category: "Audit", title: "Technical Due Diligence", desc: "Structural, legal, and environmental vetting." },
                            { step: "02", category: "Strategy", title: "Market Valuation", desc: "Predictive analysis of yield and appreciation." },
                            { step: "03", category: "Action", title: "Master Negotiation", desc: "Securing optimal terms through professional leverage." },
                            { step: "04", category: "Sustain", title: "Asset Management", desc: "Maintenance, tenanting, and yield optimization." }
                        ].map((phase, i) => (
                            <div key={i} className="space-y-6">
                                <div className="text-4xl font-heading font-medium text-primary/20">{phase.step}</div>
                                <div className="space-y-3">
                                    <div className="text-xs uppercase tracking-widest text-primary font-bold">{phase.category}</div>
                                    <h3 className="text-xl font-heading font-medium">{phase.title}</h3>
                                    <p className="text-muted-foreground text-sm leading-relaxed">{phase.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Specialized Streams */}
            <section className="py-20 md:py-24 bg-background">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    <div className="grid md:grid-cols-2 gap-8">
                        {[
                            {
                                icon: LayoutTemplate,
                                title: "Institutional Portfolio Management",
                                desc: "Comprehensive management of real estate portfolios for family offices and organizations, focusing on risk-adjusted returns."
                            },
                            {
                                icon: ShieldCheck,
                                title: "Distressed Asset Recovery",
                                desc: "Identifying, acquiring, and rehabilitating distressed properties to unlock hidden market value."
                            }
                        ].map((specialty, i) => (
                            <div key={i} className="p-10 rounded-3xl bg-secondary/20 border border-border group hover:border-primary/30 transition-all duration-500">
                                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-8 text-primary group-hover:scale-110 transition-transform duration-500">
                                    <specialty.icon className="w-7 h-7" />
                                </div>
                                <h3 className="text-2xl font-heading font-medium mb-4">{specialty.title}</h3>
                                <p className="text-muted-foreground text-lg leading-relaxed italic">{specialty.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-20 px-4">
                <div className="max-w-5xl mx-auto rounded-3xl bg-primary p-8 md:p-16 text-center text-primary-foreground relative overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=2070')] opacity-10 bg-cover bg-center" />
                    <div className="relative z-10 space-y-8">
                        <h2 className="text-3xl md:text-5xl font-heading font-medium">Acquire with Certainty.</h2>
                        <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
                            Join the ranks of discerning investors who trust A27 Global Services for their most significant asset decisions.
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
                                    <span>Investment Paused</span>
                                ) : (
                                    <Link to="/contact">Request a Consultation</Link>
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

export default RealEstate;
