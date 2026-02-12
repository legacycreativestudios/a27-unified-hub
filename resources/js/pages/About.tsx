import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Users, Building, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import { useSEO } from "@/hooks/useSEO";

const About = () => {
    useSEO({
        title: 'About Us',
        description: 'Learn about A27 Global Services — the architect of your lifestyle. One partner for recruitment, real estate, cleaning, and interior design with total clarity.',
        canonicalPath: '/about',
    });

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
            <Navbar />

            {/* Hero Section */}
            <section className="relative pt-32 pb-12 md:pt-40 md:pb-16 px-4 md:px-16 overflow-hidden bg-background">
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-background/40" />
                    {/* Keeping existing background patterns but wrapping them correctly */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
                    <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
                </div>

                <div className="container mx-auto max-w-5xl relative z-10 text-center space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-secondary text-primary mb-3 border border-border/50">
                            Our Story
                        </span>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-foreground tracking-tight mb-4">
                            The Architect of Your <span className="text-plum">Lifestyle</span>.
                        </h1>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6 leading-relaxed">
                            We built A27 because excellence shouldn't be fragmented. One partner. Total clarity.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* The Origin: Born From Frustration */}
            <section className="py-24 border-y border-border/50 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 md:px-8 grid lg:grid-cols-2 gap-16 items-center">
                    <div className="order-2 lg:order-1 relative">
                        <div className="aspect-square rounded-2xl overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                            <img
                                src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80"
                                alt="Modern Architecture"
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-primary/10 rounded-full blur-3xl -z-10" />
                    </div>

                    <div className="order-1 lg:order-2 space-y-8">
                        <div>
                            <h2 className="text-3xl md:text-5xl font-heading font-medium mb-6">Born from <span className="text-plum">Frustration.</span></h2>
                            <h3 className="text-xl md:text-2xl text-foreground/80 font-light mb-6">Chaos in the High-End.</h3>
                        </div>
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
                    </div>
                </div>
            </section>

            {/* The Methodology: Kinetic Ecosystem */}
            <section className="py-32 bg-secondary/20">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-20">
                        <span className="text-sm font-medium tracking-widest uppercase">The Methodology</span>
                        <h2 className="mt-4 text-3xl md:text-5xl font-heading font-medium">The Kinetic Ecosystem</h2>
                        <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                            A house is just a building until it is clean. It is just a space until it is staffed. Our services are not random; they are the three pillars of a functioning high-end life.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 relative">
                        {/* Connecting Line (Desktop) */}
                        <div className="hidden md:block absolute top-12 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-gold/30 to-transparent z-0" />

                        {/* Pillar 1 */}
                        <div className="relative z-10 bg-background border border-border p-8 rounded-2xl text-center group hover:border-gold/50 transition-colors">
                            <div className="w-16 h-16 mx-auto bg-background border-4 border-secondary rounded-full flex items-center justify-center mb-6 text-plum group-hover:scale-110 transition-transform">
                                <Building className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-heading font-medium mb-3">Acquisition</h3>
                            <p className="text-muted-foreground">
                                <span className="font-medium">Real Estate.</span> You buy the asset. We ensure it's the right investment, secured with discretion.
                            </p>
                        </div>

                        {/* Pillar 2 */}
                        <div className="relative z-10 bg-background border border-border p-8 rounded-2xl text-center group hover:border-gold/50 transition-colors">
                            <div className="w-16 h-16 mx-auto bg-background border-4 border-secondary rounded-full flex items-center justify-center mb-6 text-plum group-hover:scale-110 transition-transform">
                                <Sparkles className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-heading font-medium mb-3">Maintenance</h3>
                            <p className="text-muted-foreground">
                                <span className="font-medium">Cleaning & Design.</span> You protect the asset. We maintain showroom standards daily.
                            </p>
                        </div>

                        {/* Pillar 3 */}
                        <div className="relative z-10 bg-background border border-border p-8 rounded-2xl text-center group hover:border-gold/50 transition-colors">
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

            {/* The A27 Standard (Values) */}
            <section className="py-24">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    <div className="grid lg:grid-cols-2 gap-16">
                        <div className="space-y-8">
                            <h2 className="text-3xl md:text-5xl font-heading font-medium">The A27 Standard.</h2>
                            <p className="text-lg text-muted-foreground leading-relaxed">
                                We don't just bridge gaps; we eliminate them. Our culture is built on three non-negotiable values.
                            </p>

                            <div className="space-y-6">
                                {[
                                    {
                                        title: "Precision",
                                        desc: "We measure success in millimeters and milliseconds. Details aren't just details; they are the product."
                                    },
                                    {
                                        title: "Discretion",
                                        desc: "Your privacy is our currency. We operate in the background so you can shine in the foreground."
                                    },
                                    {
                                        title: "Integration",
                                        desc: "We believe systems beat silos. Your home, business, and staff should work in harmony, not competition."
                                    }
                                ].map((value) => (
                                    <div key={value.title} className="flex gap-4 p-4 rounded-xl hover:bg-secondary/30 transition-colors">
                                        <CheckCircle2 className="w-6 h-6 text-plum flex-shrink-0 mt-1" />
                                        <div>
                                            <h3 className="text-lg font-medium text-foreground mb-2">{value.title}</h3>
                                            <p className="text-muted-foreground">{value.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="relative h-full min-h-[400px] rounded-2xl overflow-hidden">
                            <img
                                src="https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&q=80"
                                alt="Team Meeting"
                                className="absolute inset-0 w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                            <div className="absolute bottom-8 left-8 text-white">
                                <h3 className="text-2xl font-heading font-medium mb-2">Curators of Excellence</h3>
                                <p className="text-white/80 max-w-md">
                                    Our team consists of former family office managers, executive headhunters, and hospitality directors.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Manifesto CTA */}
            <section className="py-32 relative overflow-hidden bg-primary">
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80"
                        alt="Background"
                        className="w-full h-full object-cover opacity-20 mix-blend-overlay"
                    />
                </div>
                <div className="absolute inset-0 bg-black/5 z-0" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent opacity-30 z-0" />

                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <h2 className="text-4xl md:text-6xl font-heading font-bold text-white mb-8 leading-tight">
                        The Last Call You<br /> Need to Make.
                    </h2>
                    <p className="text-xl md:text-2xl text-white/90 font-medium mb-10 max-w-2xl mx-auto">
                        Stop managing your managers. Let A27 build the infrastructure of your life.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Button size="lg" className="h-16 px-12 text-lg bg-black text-white hover:bg-black/80 border-0" asChild>
                            <Link to="/register">
                                Join the Ecosystem
                                <ArrowRight className="ml-2 w-6 h-6" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default About;
