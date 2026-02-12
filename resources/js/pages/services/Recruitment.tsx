import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    Search, MapPin, ArrowRight, Briefcase,
    Building2, Users, CheckCircle, ShieldAlert
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import JobCard from "@/components/jobs/JobCard";
import { useJobs } from "@/hooks/useJobs";
import { useMaintenanceMode } from "@/hooks/useMaintenanceMode";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/hooks/useSettings";
import { useSEO, structuredData } from "@/hooks/useSEO";

const Recruitment = () => {
    useSEO({
        title: 'Recruitment & Executive Search',
        description: 'A27 Global Services connects top talent with exceptional companies through rigorous vetting, cultural fit analysis, and data-driven matching. Find your next career opportunity or hire with certainty.',
        canonicalPath: '/services/recruitment',
        keywords: ['recruitment', 'executive search', 'talent acquisition', 'hiring', 'job placement', 'Nigeria recruitment agency'],
        structuredData: structuredData.service({
            name: 'Recruitment & Executive Search',
            description: 'Professional recruitment and executive search services connecting top talent with exceptional companies through rigorous vetting and data-driven matching.',
            url: '/services/recruitment',
        }),
    });
    const { maintenanceMode } = useMaintenanceMode();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const navigate = useNavigate();
    const { jobs, categories, fetchJobs, fetchCategories, isLoading } = useJobs();

    // Search state
    const [searchQuery, setSearchQuery] = useState("");
    const [locationQuery, setLocationQuery] = useState("");

    const { settings } = useSettings('design');
    const heroesConfig = settings.find(s => s.key === 'heroes_config')?.value;
    const parsedHeroes = heroesConfig ? (typeof heroesConfig === 'string' ? JSON.parse(heroesConfig) : heroesConfig) : null;
    const pageHero = parsedHeroes?.recruitment;

    // Fetch data on mount
    useEffect(() => {
        // Fetch latest/featured jobs
        fetchJobs({ sort: "latest" });
        fetchCategories();
    }, [fetchJobs, fetchCategories]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (searchQuery) params.append("search", searchQuery);
        if (locationQuery) params.append("location", locationQuery);
        navigate(`/jobs/search?${params.toString()}`);
    };

    // Filter featured jobs or just take the first few
    const featuredJobs = jobs.filter(job => job.is_featured).slice(0, 3);
    const recentJobs = jobs.filter(job => !job.is_featured).slice(0, 3);
    const displayJobs = featuredJobs.length > 0 ? featuredJobs : recentJobs;

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            {/* Hero Section: Dual Focus */}
            <section className="relative pt-32 pb-12 md:pt-40 md:pb-16 px-4 md:px-16 overflow-hidden bg-background">
                <div className="absolute inset-0 z-0">
                    <img
                        src={pageHero?.bgImage || "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=1920"}
                        alt="Background"
                        className="w-full h-full object-cover opacity-10"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-background via-background/90 to-background" />
                </div>

                <div className="container mx-auto max-w-5xl relative z-10 text-center space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-secondary text-primary mb-3 border border-border/50">
                            {pageHero?.badge || "Executive Search & Talent Platform"}
                        </span>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-foreground tracking-tight mb-4 whitespace-pre-line">
                            {pageHero?.title || <>Where Top Talent Meets <br className="hidden md:block" /> <span className="text-plum">Exceptional Companies</span></>}
                        </h1>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6 leading-relaxed">
                            {pageHero?.subtitle || "We don't just fill seats. We secure the individuals who will drive your business forward—and connect professionals with roles that define careers."}
                        </p>

                        {/* Search Bar */}
                        <form onSubmit={handleSearch} className="max-w-3xl mx-auto bg-card p-2 rounded-2xl border border-border flex flex-col md:flex-row gap-2 mb-5 relative z-20">
                            <div className="flex-1 flex items-center px-4 h-12 md:h-14 bg-secondary/30 rounded-xl">
                                <Search className="w-5 h-5 text-muted-foreground mr-3 flex-shrink-0" />
                                <Input
                                    placeholder="Job title, keywords..."
                                    className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-full text-base p-0"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <div className="flex-1 flex items-center px-4 h-12 md:h-14 bg-secondary/30 rounded-xl">
                                <MapPin className="w-5 h-5 text-muted-foreground mr-3 flex-shrink-0" />
                                <Input
                                    placeholder="Location (e.g. Remote)"
                                    className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-full text-base p-0"
                                    value={locationQuery}
                                    onChange={(e) => setLocationQuery(e.target.value)}
                                />
                            </div>
                            <Button type="submit" size="lg" className="h-12 md:h-14 px-8 rounded-xl font-semibold text-base">
                                Search
                            </Button>
                        </form>

                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                            {maintenanceMode && !isAdmin ? (
                                <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/50 border border-border">
                                    <ShieldAlert size={12} className="text-primary" />
                                    Hiring services currently paused for maintenance
                                </span>
                            ) : (
                                <>
                                    <span>Hiring?</span>
                                    <Link to="/contact" className="text-primary font-medium hover:underline flex items-center">
                                        Start a Search with A27 <ArrowRight className="ml-1 w-3 h-3" />
                                    </Link>
                                </>
                            )}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-8 border-y border-border/50 bg-secondary/20">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[
                            { label: "Placements", value: "500+", icon: Briefcase },
                            { label: "Partner Companies", value: "120+", icon: Building2 },
                            { label: "Talent Pool", value: "10k+", icon: Users },
                            { label: "Retention Rate", value: "95%", icon: CheckCircle },
                        ].map((stat, i) => (
                            <div key={i} className="flex flex-col items-center text-center">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-2 text-primary">
                                    <stat.icon className="w-5 h-5" />
                                </div>
                                <h3 className="text-2xl font-bold font-heading mb-1">{stat.value}</h3>
                                <p className="text-sm text-muted-foreground">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* B2B: The Problem (Agitation) */}
            <section className="py-20 md:py-24 bg-background">
                <div className="max-w-7xl mx-auto px-4 md:px-8 grid lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-6">
                        <h2 className="text-3xl md:text-4xl font-heading font-medium text-foreground">
                            The Innovation Tax of a Bad Hire.
                        </h2>
                        <p className="text-muted-foreground text-lg leading-relaxed">
                            Your business loses momentum when you hire the wrong person. It’s not just the salary—it’s the lost time, the stalled projects, and the cultural friction.
                        </p>
                        <p className="text-foreground text-lg leading-relaxed font-medium">
                            Most agencies send you 'resume spam' hoping something sticks. We don't operate on hope.
                        </p>
                        <ul className="space-y-2 pt-2">
                            <li className="flex items-center gap-3 text-muted-foreground">
                                <CheckCircle className="w-5 h-5 text-primary" />
                                <span>Rigorous vetting protocol before presentation</span>
                            </li>
                            <li className="flex items-center gap-3 text-muted-foreground">
                                <CheckCircle className="w-5 h-5 text-primary" />
                                <span>Cultural & Technical fit analysis</span>
                            </li>
                            <li className="flex items-center gap-3 text-muted-foreground">
                                <CheckCircle className="w-5 h-5 text-primary" />
                                <span>Data-driven matching intelligence</span>
                            </li>
                        </ul>
                    </div>
                    <div className="relative p-8 rounded-2xl bg-card border border-border md:translate-x-8">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl" />
                        <div className="grid gap-6">
                            {[
                                { label: "Lost Productivity", value: "300+ hrs" },
                                { label: "Cultural Friction", value: "High Risk" },
                                { label: "Replacement Cost", value: "2.5x Salary" }
                            ].map((stat) => (
                                <div key={stat.label} className="flex items-center justify-between p-4 rounded-lg bg-secondary/30">
                                    <span className="text-muted-foreground">{stat.label}</span>
                                    <span className="text-red-400 font-mono font-medium">{stat.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* B2C: Dynamic Job Search Results */}
            <section id="job-search" className="py-12 md:py-16 container mx-auto px-4 bg-secondary/10 rounded-3xl my-6">
                <div className="text-center max-w-3xl mx-auto mb-12">
                    <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Find Your Next Challenge</h2>
                    <p className="text-muted-foreground text-lg">Access exclusive opportunities from our partner ecosystem.</p>
                </div>

                <div className="flex items-end justify-between mb-8">
                    <div>
                        <h3 className="text-2xl font-bold font-heading">Featured Roles</h3>
                    </div>
                    <Button variant="link" asChild className="hidden md:flex">
                        <Link to="/jobs">View All Openings <ArrowRight className="ml-2 w-4 h-4" /></Link>
                    </Button>
                </div>

                {isLoading ? (
                    <div className="grid md:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-64 rounded-xl bg-secondary animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {displayJobs.map((job) => (
                            <JobCard key={job.id} job={job} />
                        ))}
                        {displayJobs.length === 0 && (
                            <div className="col-span-full py-12 text-center text-muted-foreground bg-secondary/30 rounded-2xl">
                                <p>No featured jobs available right now.</p>
                                <Button variant="link" asChild>
                                    <Link to="/jobs">Browse all jobs</Link>
                                </Button>
                            </div>
                        )}
                    </div>
                )}

                <div className="mt-8 text-center md:hidden">
                    <Button variant="outline" asChild className="w-full">
                        <Link to="/jobs">View All Jobs <ArrowRight className="ml-2 w-4 h-4" /></Link>
                    </Button>
                </div>
            </section>

            {/* Categories */}
            <section className="py-12 bg-background">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-3xl mx-auto mb-12">
                        <h2 className="text-3xl font-heading font-medium mb-3">Browse by Category</h2>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {categories.slice(0, 10).map((cat) => (
                            <Link
                                key={cat.id}
                                to={`/jobs/search?category=${cat.slug}`}
                                className="group p-4 bg-secondary/20 hover:bg-secondary border border-transparent hover:border-primary/20 rounded-xl transition-all duration-300 flex flex-col items-center text-center gap-2"
                            >
                                <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center">
                                    <Briefcase className="w-5 h-5 text-primary" />
                                </div>
                                <span className="font-medium text-sm">{cat.name}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* B2B: The Process / Solution */}
            <section className="py-12 md:py-16 bg-card border-y border-border/50">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    <div className="mb-12 md:text-center max-w-3xl mx-auto">
                        <h2 className="text-3xl md:text-4xl font-heading font-medium mb-3">From Requirement to Retention.</h2>
                        <p className="text-lg text-muted-foreground">Our streamlined process secures your ideal candidate.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {[
                            { step: "01", title: "Discovery", desc: "We analyze team gaps & culture." },
                            { step: "02", title: "Sourcing", desc: "AI-matching + Expert networks." },
                            { step: "03", title: "Vetting", desc: "Technical & Behavioral screens." },
                            { step: "04", title: "Closing", desc: "Offer management & Onboarding." }
                        ].map((phase) => (
                            <div key={phase.step} className="p-5 rounded-xl bg-background border border-border relative">
                                <span className="absolute -top-3 -left-3 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-base">
                                    {phase.step}
                                </span>
                                <h3 className="text-lg font-heading font-medium mt-3 mb-1">{phase.title}</h3>
                                <p className="text-sm text-muted-foreground">{phase.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA: For Employers */}
            <section className="py-12 md:py-16 container mx-auto px-4">
                <div className="bg-primary text-primary-foreground rounded-3xl overflow-hidden relative">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=2070')] bg-cover bg-center opacity-10 mix-blend-overlay" />

                    <div className="p-8 md:p-12 text-center relative z-10 max-w-4xl mx-auto">
                        <h2 className="text-3xl md:text-5xl font-heading font-bold mb-5">Partner with A27 Today</h2>
                        <p className="text-lg text-white/80 mb-6 leading-relaxed">
                            Stop guessing. Start hiring with certainty. Join the leading companies building their teams with us.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <Button
                                size="lg"
                                variant="secondary"
                                className="h-12 px-8 text-primary font-bold text-base"
                                asChild={!maintenanceMode || isAdmin}
                                disabled={maintenanceMode && !isAdmin}
                            >
                                {maintenanceMode && !isAdmin ? (
                                    <span>Posting Paused</span>
                                ) : (
                                    <Link to="/auth/register?role=employer">
                                        Post a Job
                                    </Link>
                                )}
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                className="h-12 px-8 bg-transparent text-white border-white hover:bg-white hover:text-primary text-base"
                                asChild={!maintenanceMode || isAdmin}
                                disabled={maintenanceMode && !isAdmin}
                            >
                                {maintenanceMode && !isAdmin ? (
                                    <span>Maintenance</span>
                                ) : (
                                    <Link to="/contact">
                                        Speak to an Advisor
                                    </Link>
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

export default Recruitment;
