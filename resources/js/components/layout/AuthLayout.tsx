import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: React.ReactNode;
    showNav?: boolean;
    sideContent?: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle, sideContent }) => {
    return (
        <div className="min-h-screen w-full flex flex-col relative overflow-hidden bg-background text-foreground font-body select-none transition-colors duration-500">
            {/* Silk-Mesh Background Layer */}
            <div className="absolute inset-0 w-full h-full z-0 pointer-events-none opacity-40 dark:opacity-20">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.1)_0,rgba(255,255,255,0)_50%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(at_0%_0%,rgba(255,162,1,0.05)_0,transparent_50%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(at_100%_0%,rgba(115,0,62,0.05)_0,transparent_50%)]" />
                <div className="absolute inset-0 backdrop-blur-[100px]" />
            </div>

            {/* Top Navigation / Home Button */}
            <div className="absolute top-8 left-8 md:top-12 md:left-12 z-30">
                <Link
                    to="/"
                    className="flex items-center gap-2 px-4 py-2 rounded-full dark:bg-white/5 bg-black/5 hover:dark:bg-white/10 hover:bg-black/10 transition-all border dark:border-white/5 border-black/5 dark:text-white/40 text-black/40 hover:dark:text-white hover:text-black group"
                >
                    <Home size={16} className="group-hover:-translate-y-0.5 transition-transform" />
                    <span className="text-[11px] font-bold leading-none">Home</span>
                </Link>
            </div>

            <main className="flex-1 relative z-20 flex flex-col items-center justify-start px-6 pt-24 lg:pt-16 pb-12 overflow-x-hidden">
                <div className={cn(
                    "w-full transition-all duration-700 ease-in-out",
                    sideContent ? "max-w-5xl" : "max-w-xl"
                )}>
                    <div className={cn(
                        "grid gap-8 lg:gap-16 items-start",
                        sideContent ? "lg:grid-cols-2" : "grid-cols-1"
                    )}>
                        {/* Informational Showcase Panel (Bottom on Mobile, Left on Desktop) */}
                        {sideContent && (
                            <motion.div
                                initial={{ opacity: 0, x: -30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8, delay: 0.4 }}
                                className="w-full lg:pt-16 min-w-0 order-2 lg:order-1 hidden lg:block"
                            >
                                {sideContent}
                            </motion.div>
                        )}

                        {/* Form Panel (Top on Mobile, Right on Desktop) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="w-full flex flex-col min-w-0 order-1 lg:order-2"
                        >
                            {/* Header Content - Minimalist & Focused */}
                            <div className="mb-8 text-center lg:text-left">
                                <span className="text-[11px] font-bold dark:text-white/20 text-black/20 mb-2 block">
                                    Recruitment Portal Access
                                </span>
                                <h1 className="text-3xl md:text-4xl font-heading font-medium tracking-tight dark:text-white text-black mb-4">
                                    {title}<span className="dark:text-gold text-plum-500">.</span>
                                </h1>
                                {subtitle && (
                                    <div className="flex items-center justify-center lg:justify-start gap-2 text-sm dark:text-white/40 text-black/40 font-medium font-body">
                                        {subtitle}
                                    </div>
                                )}
                            </div>

                            <div className="w-full">
                                {children}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AuthLayout;
