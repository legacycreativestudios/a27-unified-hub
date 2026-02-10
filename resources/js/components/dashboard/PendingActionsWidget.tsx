import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
    Briefcase, Sparkles, Home, Palette, Video, AlertCircle, ChevronRight, CheckCircle,
    CreditCard, UserPlus, AlertTriangle
} from "lucide-react";

interface PendingAction {
    id: string;
    module: 'recruitment' | 'cleaning' | 'real_estate' | 'design';
    type: string;
    title: string;
    description: string;
    action_label: string;
    link: string;
    priority: 'high' | 'medium' | 'low';
    icon: string;
    color: string;
}

interface PendingActionsWidgetProps {
    actions: PendingAction[];
}

const PendingActionsWidget = ({ actions }: PendingActionsWidgetProps) => {
    if (actions.length === 0) return null;

    const getIcon = (iconName: string) => {
        switch (iconName) {
            case 'briefcase': return Briefcase;
            case 'sparkles': return Sparkles;
            case 'home': return Home;
            case 'palette': return Palette;
            case 'video': return Video;
            case 'check-circle': return CheckCircle;
            case 'credit-card': return CreditCard;
            case 'user-plus': return UserPlus;
            case 'alert-triangle': return AlertTriangle;
            default: return AlertCircle;
        }
    };

    const getColor = (colorName: string) => {
        switch (colorName) {
            case 'blue': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            case 'cyan': return 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20';
            case 'emerald': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
            case 'purple': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
            case 'amber': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
            case 'red': return 'bg-red-500/10 text-red-500 border-red-500/20';
            case 'indigo': return 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20';
            default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
        }
    };

    return (
        <div className="mb-8">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                </span>
                Pending Actions ({actions.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {actions.map((action, index) => {
                    const Icon = getIcon(action.icon);
                    const colorClass = getColor(action.color);

                    return (
                        <motion.div
                            key={action.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className={`p-4 rounded-xl border ${colorClass} backdrop-blur-sm relative group overflow-hidden`}
                        >
                            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Icon size={64} />
                            </div>

                            <div className="relative z-10 flex flex-col h-full">
                                <div className="flex items-start justify-between mb-2">
                                    <div className="p-2 rounded-lg bg-background/50 backdrop-blur-md">
                                        <Icon size={20} />
                                    </div>
                                    {action.priority === 'high' && (
                                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-red-500/10 text-red-500">
                                            Priority
                                        </span>
                                    )}
                                </div>

                                <h4 className="font-bold text-lg leading-tight mb-1">{action.title}</h4>
                                <p className="text-sm opacity-80 mb-4 line-clamp-2">{action.description}</p>

                                <div className="mt-auto">
                                    <Link
                                        to={action.link}
                                        className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                                    >
                                        {action.action_label} <ChevronRight size={14} />
                                    </Link>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

export default PendingActionsWidget;
