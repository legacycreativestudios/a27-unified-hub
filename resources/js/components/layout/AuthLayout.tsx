import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: React.ReactNode;
    showNav?: boolean;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
    const { getSetting } = useSettings('design');

    const bgImage = useMemo(() => {
        const authConfigStr = getSetting('auth_config');
        const defaultImage = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=2070";

        if (!authConfigStr) return defaultImage;

        try {
            const config = JSON.parse(authConfigStr);
            return config.bgImage || defaultImage;
        } catch (e) {
            return defaultImage;
        }
    }, [getSetting]);

    return (
        <div className="min-h-screen w-full flex flex-col relative overflow-hidden bg-background text-foreground font-body select-none transition-colors duration-500">
            {/* Immersive Background Image */}
            <div className="absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none">
                <img
                    src={bgImage}
                    alt="Background"
                    className="w-full h-full object-cover object-center scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/5 to-black/95 z-10 transition-colors duration-500" />
            </div>

            {/* Top Navigation / Home Button */}
            <div className="absolute top-8 left-8 md:top-12 md:left-12 z-30">
                <Link
                    to="/"
                    className="flex items-center gap-2 px-4 py-2 rounded-full dark:bg-white/10 bg-black/5 hover:dark:bg-white/20 hover:bg-black/10 backdrop-blur-md border dark:border-white/10 border-black/5 dark:text-white/70 text-black/60 hover:dark:text-white hover:text-black transition-all group"
                >
                    <Home size={16} className="group-hover:-translate-y-0.5 transition-transform" />
                    <span className="text-xs font-bold uppercase tracking-wider">Home</span>
                </Link>
            </div>

            <main className="flex-1 relative z-20 flex flex-col items-center justify-center px-6 py-12">
                <div className="w-full max-w-xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="auth-form-container w-full dark:bg-[#1A1A1E]/80 bg-white/90 backdrop-blur-xl p-8 md:p-12 rounded-[2.5rem] border dark:border-white/5 border-black/5 shadow-2xl"
                    >
                        {/* Header Content moved inside the shape */}
                        <div className="mb-10 text-center md:text-left">
                            <span className="text-[10px] md:text-xs font-bold tracking-[0.2em] dark:text-white/40 text-black/40 uppercase mb-3 block">
                                Start for free
                            </span>
                            <h1 className="text-2xl md:text-3xl lg:text-4xl font-heading font-bold tracking-tight dark:text-white text-black mb-4 group/title cursor-default">
                                {title}<span className="dark:text-gold text-plum-500 group-hover/title:text-gold transition-colors">.</span>
                            </h1>
                            {subtitle && (
                                <div className="flex items-center justify-center md:justify-start gap-2 text-sm md:text-base dark:text-white/50 text-black/50">
                                    {subtitle}
                                </div>
                            )}
                        </div>

                        {children}
                    </motion.div>
                </div>
            </main>
        </div>
    );
};

export default AuthLayout;
