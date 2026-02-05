import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import {
    AlertCircle,
    Sparkles,
    Briefcase,
    Home,
    Wallet,
    CheckCircle2,
    X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Highlight {
    id: string;
    type: 'urgent' | 'suggestion' | 'promotion';
    title: string;
    message: string;
    cta_text?: string;
    cta_link?: string;
    icon?: string; // We'll map string to Icon component
    color?: string; // tw class like 'bg-red-500'
}

// Icon mapper
const IconMap: Record<string, any> = {
    alert: AlertCircle,
    sparkles: Sparkles,
    briefcase: Briefcase,
    home: Home,
    wallet: Wallet,
    check: CheckCircle2
};

// Color mapper (Safe-lists classes for Tailwind)
const ColorMap: Record<string, string> = {
    amber: 'bg-amber-600',
    rose: 'bg-rose-600',
    cyan: 'bg-cyan-600',
    emerald: 'bg-emerald-600',
    indigo: 'bg-indigo-600',
    blue: 'bg-blue-600',
    purple: 'bg-purple-600',
    primary: 'bg-primary'
};

const DynamicHighlights = () => {
    const [highlight, setHighlight] = useState<Highlight | null>(null);
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const fetchHighlight = async () => {
            try {
                const { data } = await axios.get('/dashboard/highlights');
                setHighlight(data);
            } catch (error) {
                console.error("Failed to load highlights", error);
                setIsVisible(false);
            }
        };

        fetchHighlight();
    }, []);

    if (!highlight || !isVisible) return null;

    const Icon = highlight.icon && IconMap[highlight.icon] ? IconMap[highlight.icon] : Sparkles;
    const bgClass = highlight.color && ColorMap[highlight.color] ? ColorMap[highlight.color] : ColorMap.primary;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className={`relative overflow-hidden rounded-xl p-6 text-white shadow-md transition-transform hover:scale-[1.01] hover:shadow-lg ${bgClass}`}
            >
                {/* Background Pattern */}
                <div className="absolute top-0 right-0 -mr-10 -mt-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
                <div className="absolute bottom-0 left-0 -ml-10 -mb-10 h-24 w-24 rounded-full bg-black/10 blur-xl" />

                {/* Clickable Overlay */}
                {highlight.cta_link && (
                    <Link
                        to={highlight.cta_link}
                        className="absolute inset-0 z-0"
                        aria-label={highlight.cta_text || "View details"}
                    />
                )}

                <div className="relative z-10 flex items-start gap-4 pointer-events-none">
                    <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm`}>
                        <Icon className="h-5 w-5 text-white" />
                    </div>

                    <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-lg leading-tight">{highlight.title}</h3>
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setIsVisible(false);
                                }}
                                className="pointer-events-auto text-white/70 hover:text-white transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <p className="text-white/90 text-sm leading-relaxed max-w-[90%]">
                            {highlight.message}
                        </p>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default DynamicHighlights;
