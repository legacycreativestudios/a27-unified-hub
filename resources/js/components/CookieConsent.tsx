import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const CookieConsent = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem("cookie_consent_accepted");
        if (!consent) {
            const timer = setTimeout(() => {
                setIsVisible(true);
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem("cookie_consent_accepted", "true");
        setIsVisible(false);
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="fixed bottom-6 left-6 right-6 md:left-auto md:right-8 md:max-w-md z-[100]"
                >
                    <div className={cn(
                        "relative overflow-hidden p-5 rounded-[2rem] border backdrop-blur-xl shadow-2xl transition-all duration-300",
                        "dark:bg-[#1A1A1E]/90 bg-white/95",
                        "dark:border-white/10 border-black/5"
                    )}>
                        {/* Background Accent */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 dark:bg-gold/10 bg-plum/5 rounded-full blur-3xl" />

                        <div className="relative flex flex-col items-center text-center gap-3">
                            <div className="w-9 h-9 rounded-xl dark:bg-gold/10 bg-plum/10 flex items-center justify-center shrink-0">
                                <Cookie className="dark:text-gold text-plum" size={18} />
                            </div>

                            <div className="space-y-2">
                                <div className="space-y-1">
                                    <h3 className="text-sm font-bold tracking-tight dark:text-white text-black">
                                        We use cookies<span className="dark:text-gold text-plum">.</span>
                                    </h3>
                                    <p className="text-[11px] leading-relaxed dark:text-white/50 text-black/60 max-w-[280px]">
                                        We only use essential cookies to ensure security and manage your session.
                                    </p>
                                </div>

                                <div className="flex items-center justify-center gap-4 pt-1">
                                    <Button
                                        onClick={handleAccept}
                                        className="h-8 px-5 rounded-lg dark:bg-gold bg-plum hover:bg-gold text-white font-bold text-[10px] uppercase tracking-widest transition-all shadow-lg dark:shadow-gold/20 shadow-plum/10 border-none group"
                                    >
                                        Got it
                                    </Button>
                                    <Link
                                        to="/cookies"
                                        className="text-[9px] font-bold uppercase tracking-widest dark:text-white/30 text-black/40 hover:dark:text-gold hover:text-plum transition-colors"
                                    >
                                        Learn More
                                    </Link>
                                </div>
                            </div>

                            <button
                                onClick={() => setIsVisible(false)}
                                className="absolute -top-1 -right-1 p-1 dark:text-white/20 text-black/20 hover:dark:text-white hover:text-black transition-colors"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default CookieConsent;
