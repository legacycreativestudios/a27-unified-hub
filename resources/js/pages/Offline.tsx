import React from 'react';
import { motion } from 'framer-motion';
import { WifiOff, RefreshCw, AlertCircle } from 'lucide-react';

const Offline: React.FC = () => {
    const handleRetry = () => {
        window.location.reload();
    };

    return (
        <div className="flex min-h-screen items-center justify-center p-6 bg-gradient-to-br from-background to-muted/50 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-destructive/20 overflow-hidden">
                <motion.div
                    animate={{ x: ["-100%", "100%"] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="w-1/3 h-full bg-destructive shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                />
            </div>

            <div className="absolute top-1/4 -left-20 w-80 h-80 bg-destructive/5 rounded-full blur-3xl opacity-50" />
            <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-primary/5 rounded-full blur-3xl opacity-50" />

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="max-w-md w-full text-center relative z-10"
            >
                {/*
                 - [x] Auditing and Fixing Platform Settings
                     - [x] Audit frontend components and identify interactivity bugs
                     - [x] Audit backend controllers and identify key mismatches
                     - [x] Update `SettingsSeeder.php` with all required keys
                     - [x] Update frontend components with additive state logic
                     - [x] Fix `SettingController@update` bulk update logic
                     - [x] Implement backend feature gate middleware
                     - [x] Implement frontend `FeatureGate` and `FeatureOffline` page
                     - [x] Enforce `FeatureGate` globally across all App routes (Candidate, Employer, Staff, Admin)
                     - [x] Exempt Admin and Staff from feature gates for management access
                     - [x] Synchronize public settings API and cache invalidation
                     - [x] Integrity check: Ensure all settings reflect in the UI and act on the system
                 - [x] Verification
                */}
                <div className="mb-10 flex justify-center relative">
                    <motion.div
                        animate={{
                            y: [0, -10, 0],
                            rotate: [0, 5, -5, 0]
                        }}
                        transition={{
                            duration: 4,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        className="p-8 rounded-full bg-destructive/10 border border-destructive/20 relative"
                    >
                        <WifiOff className="w-16 h-16 text-destructive" />
                        <motion.div
                            animate={{ opacity: [0.2, 0.5, 0.2] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="absolute -top-2 -right-2"
                        >
                            <AlertCircle className="w-6 h-6 text-destructive" />
                        </motion.div>
                    </motion.div>
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                    You're Offline
                </h1>

                <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
                    It seems you've lost your connection. Check your internet settings or try refreshing the page.
                </p>

                <div className="space-y-4">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleRetry}
                        className="w-full inline-flex items-center justify-center px-8 py-4 rounded-2xl bg-primary text-primary-foreground font-bold shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all gap-3"
                    >
                        <RefreshCw className="w-5 h-5" />
                        Retry Connection
                    </motion.button>

                    <div className="p-4 rounded-2xl bg-muted/50 border border-muted-foreground/5 text-sm text-muted-foreground/80 flex items-start gap-3 text-left">
                        <div className="mt-1 p-1 bg-background rounded-md border text-[10px] font-bold">INFO</div>
                        <p>Your progress might be saved locally. We'll attempt to reconnect automatically when signal is restored.</p>
                    </div>
                </div>

                <div className="mt-16 flex justify-center gap-6">
                    <div className="text-center">
                        <div className="w-2 h-2 rounded-full bg-destructive mx-auto mb-2 animate-pulse" />
                        <span className="text-[10px] uppercase tracking-tighter text-muted-foreground font-bold">Signal Lost</span>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Offline;
