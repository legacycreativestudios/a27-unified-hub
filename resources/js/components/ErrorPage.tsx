import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Home, ArrowLeft, Search, ShieldAlert, Cpu } from 'lucide-react';

interface ErrorPageProps {
    status: number;
    title?: string;
    message?: string;
    illustration?: React.ReactNode;
}

const ErrorPage: React.FC<ErrorPageProps> = ({
    status,
    title,
    message,
    illustration
}) => {
    const getErrorDetails = () => {
        switch (status) {
            case 404:
                return {
                    defaultTitle: "Page Not Found",
                    defaultMessage: "The page you're looking for doesn't exist or has been moved.",
                    icon: <Search className="w-24 h-24 text-primary opacity-20" />,
                    bgColor: "bg-blue-500/10",
                    accentColor: "text-blue-500"
                };
            case 403:
                return {
                    defaultTitle: "Access Denied",
                    defaultMessage: "You don't have permission to access this resource.",
                    icon: <ShieldAlert className="w-24 h-24 text-destructive opacity-20" />,
                    bgColor: "bg-red-500/10",
                    accentColor: "text-red-500"
                };
            case 500:
                return {
                    defaultTitle: "Server Error",
                    defaultMessage: "Something went wrong on our end. We're working on it.",
                    icon: <Cpu className="w-24 h-24 text-amber-500 opacity-20" />,
                    bgColor: "bg-amber-500/10",
                    accentColor: "text-amber-500"
                };
            default:
                return {
                    defaultTitle: "Unexpected Error",
                    defaultMessage: "An unexpected error occurred. Please try again later.",
                    icon: <AlertTriangle className="w-24 h-24 text-muted-foreground opacity-20" />,
                    bgColor: "bg-muted",
                    accentColor: "text-foreground"
                };
        }
    };

    const { defaultTitle, defaultMessage, icon, bgColor, accentColor } = getErrorDetails();

    return (
        <div className="flex min-h-screen items-center justify-center p-6 bg-gradient-to-br from-background to-muted/50 overflow-hidden relative">
            {/* Dynamic Background Elements */}
            <div className={`absolute -top-24 -left-24 w-96 h-96 ${bgColor} rounded-full blur-3xl opacity-50`} />
            <div className={`absolute -bottom-24 -right-24 w-96 h-96 ${bgColor} rounded-full blur-3xl opacity-50`} />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="max-w-md w-full text-center relative z-10"
            >
                <div className="mb-8 flex justify-center relative">
                    <motion.div
                        initial={{ scale: 0.8, rotate: -10 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 20,
                            delay: 0.2
                        }}
                        className="relative"
                    >
                        {illustration || (
                            <div className="relative">
                                <span className={`text-9xl font-black opacity-10 ${accentColor} select-none`}>
                                    {status}
                                </span>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    {icon}
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                    {title || defaultTitle}
                </h1>

                <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
                    {message || defaultMessage}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => window.location.href = '/'}
                        className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all gap-2"
                    >
                        <Home className="w-4 h-4" />
                        Back to Home
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => window.history.back()}
                        className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-secondary text-secondary-foreground font-semibold border border-muted-foreground/10 hover:bg-secondary/80 transition-all gap-2"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Go Back
                    </motion.button>
                </div>

                <div className="mt-16 pt-8 border-t border-muted-foreground/10">
                    <p className="text-xs text-muted-foreground/60 flex items-center justify-center gap-1">
                        Error Code: <span className="font-mono px-1 py-0.5 bg-muted rounded">{status}</span>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default ErrorPage;
