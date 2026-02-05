import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, Circle, Building2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";

interface OnboardingBannerProps {
    onDismiss?: () => void;
    dismissable?: boolean;
}

const OnboardingBanner = ({ onDismiss, dismissable = true }: OnboardingBannerProps) => {
    const { user, showOnboardingPrompt, onboardingProgress, isCompany } = useAuth();
    const [isDismissed, setIsDismissed] = useState(false);

    if (!showOnboardingPrompt || isDismissed || !user) {
        return null;
    }

    const handleDismiss = () => {
        setIsDismissed(true);
        onDismiss?.();
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-background border border-border rounded-lg p-3 mb-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer group relative overflow-hidden"
            >
                {/* Decorative Progress Background */}
                <div
                    className="absolute bottom-0 left-0 h-0.5 bg-primary/50 transition-all duration-1000"
                    style={{ width: `${onboardingProgress}%` }}
                />

                <Link to="/dashboard/profile" className="flex items-center gap-3">
                    {/* Icon */}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        {isCompany ? (
                            <Building2 className="w-4 h-4 text-primary" />
                        ) : (
                            <User className="w-4 h-4 text-primary" />
                        )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="flex items-center gap-2">
                            <h3 className="font-medium text-sm text-foreground">
                                Complete your profile
                            </h3>
                            <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                                {onboardingProgress}%
                            </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate">
                            Add contact details for full access.
                        </p>
                    </div>

                    {/* CTA */}
                    <div className="flex-shrink-0 text-muted-foreground group-hover:text-primary transition-colors hover:translate-x-0.5">
                        <ChevronRight size={16} />
                    </div>
                </Link>

                {dismissable && (
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDismiss();
                        }}
                        className="absolute top-2 right-2 text-muted-foreground/50 hover:text-foreground p-1"
                    >
                        <X size={12} />
                    </button>
                )}
            </motion.div>
        </AnimatePresence>
    );
};

export default OnboardingBanner;
