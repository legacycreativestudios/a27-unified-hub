import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";

import { useMaintenanceMode } from "@/hooks/useMaintenanceMode";
import { useAuth } from "@/contexts/AuthContext";
import { useSEO } from "@/hooks/useSEO";

const Ecommerce = () => {
    useSEO({
        title: 'E-Commerce - Coming Soon',
        description: 'A27 Global Services is curating a premium marketplace for fashion, art, and technology. Join the priority waitlist for exclusive early access.',
        canonicalPath: '/services/ecommerce',
        keywords: ['ecommerce', 'premium marketplace', 'fashion', 'art', 'technology', 'coming soon'],
    });
    const { maintenanceMode } = useMaintenanceMode();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            <section className="relative pt-32 pb-12 md:pt-40 md:pb-16 px-4 md:px-16 overflow-hidden bg-background">
                {/* Abstract Background */}
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary/20 via-background to-background" />
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-[100px] opacity-50 animate-pulse" />
                    <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-secondary/10 rounded-full blur-[80px]" />
                </div>

                <div className="container mx-auto max-w-5xl relative z-10 text-center space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center justify-center w-16 h-16 mx-auto bg-secondary/30 rounded-full mb-6 text-primary">
                            <ShoppingBag className="w-8 h-8" />
                        </div>
                        <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-secondary text-primary mb-3 border border-border/50">
                            Coming Q4 2026
                        </span>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-foreground tracking-tight mb-4">
                            The Future of <br /> <span className="text-primary/90">Commerce</span>.
                        </h1>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6 leading-relaxed">
                            A curated marketplace for the exceptional. We are curating a collection of premium goods for the discerning few.
                        </p>

                        <div className="flex flex-col items-center justify-center gap-4">
                            {maintenanceMode && !isAdmin && (
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border text-xs font-medium">
                                    <ShieldAlert size={14} className="text-primary" />
                                    System Maintenance: Waitlist temporarily paused
                                </div>
                            )}
                            <Button
                                size="lg"
                                className="h-14 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-lg rounded-full"
                                asChild={!maintenanceMode || isAdmin}
                                disabled={maintenanceMode && !isAdmin}
                            >
                                {maintenanceMode && !isAdmin ? (
                                    <span>Waitlist Paused</span>
                                ) : (
                                    <Link to="/contact">
                                        Join Priority Waitlist <ArrowRight className="ml-2 w-5 h-5" />
                                    </Link>
                                )}
                            </Button>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 1 }}
                        className="mt-16 pt-8 border-t border-border/10 grid grid-cols-3 gap-8 text-sm font-medium text-muted-foreground/60"
                    >
                        <span>Fashion</span>
                        <span>Art</span>
                        <span>Technology</span>
                    </motion.div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default Ecommerce;
