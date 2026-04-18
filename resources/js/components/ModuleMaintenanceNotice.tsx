import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Home, ArrowLeft, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

interface ModuleMaintenanceNoticeProps {
    module?: string;
    message?: string;
}

const ModuleMaintenanceNotice: React.FC<ModuleMaintenanceNoticeProps> = ({
    module = "This feature",
    message = "We are fine-tuning this module to enhance your experience. We'll be back shortly with something even better."
}) => {
    // Format module name for display (e.g. enable_recruitment -> Recruitment)
    const displayModule = module.replace('enable_', '').charAt(0).toUpperCase() + module.replace('enable_', '').slice(1);

    return (
        <div className="flex min-h-[80vh] items-center justify-center p-6 overflow-hidden relative">
            {/* Ambient Background Glows */}
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-[100px]" />
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px]" />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="max-w-md w-full text-center relative z-10"
            >
                <div className="mb-10 flex justify-center">
                    <motion.div
                        animate={{ 
                            rotate: [0, 10, -10, 0],
                            scale: [1, 1.05, 1]
                        }}
                        transition={{ 
                            duration: 5, 
                            repeat: Infinity, 
                            ease: "easeInOut" 
                        }}
                        className="relative"
                    >
                        <div className="h-24 w-24 rounded-3xl bg-gradient-to-tr from-primary/20 to-indigo-500/20 flex items-center justify-center border border-primary/20 backdrop-blur-sm">
                            <Settings2 className="w-12 h-12 text-primary" strokeWidth={1.5} />
                        </div>
                        <motion.div
                            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
                            transition={{ duration: 3, repeat: Infinity, delay: 1 }}
                            className="absolute -top-2 -right-2"
                        >
                            <Sparkles className="w-6 h-6 text-amber-400" />
                        </motion.div>
                    </motion.div>
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <span className="px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-[10px] font-bold tracking-widest uppercase mb-4 inline-block border border-border">
                        System Maintenance
                    </span>
                    <h1 className="text-3xl md:text-4xl font-black mb-4 tracking-tight">
                        {displayModule} <span className="text-primary italic">under maintenance</span>
                    </h1>
                    <p className="text-muted-foreground leading-relaxed mb-10 text-lg font-medium">
                        {message}
                    </p>
                </motion.div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button variant="lux" size="lg" className="rounded-full px-8 shadow-xl shadow-primary/20" asChild>
                        <Link to="/">
                            <Home className="mr-2 h-4 w-4" />
                            Back to Home
                        </Link>
                    </Button>

                    <Button variant="outline" size="lg" className="rounded-full px-8 border-primary/10 bg-background/50 backdrop-blur-sm hover:bg-secondary/50" onClick={() => window.history.back()}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Go Back
                    </Button>
                </div>

                <div className="mt-16 flex items-center justify-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-primary animate-pulse" />
                    <span className="text-[10px] font-mono text-muted-foreground/60 uppercase tracking-tighter">
                        Module Activation: Temporary Standby
                    </span>
                </div>
            </motion.div>
        </div>
    );
};

export default ModuleMaintenanceNotice;
