import { motion } from "framer-motion";
import {
    Check,
    X,
    MoreHorizontal,
    Briefcase,
    Home,
    Sparkles,
    Paintbrush
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ModerationItem } from "@/types/staff";

interface ModerationQueueProps {
    items: ModerationItem[];
    onApprove: (id: string | number) => void;
    onReject: (id: string | number) => void;
}

const formatType = (type: string) => {
    switch (type) {
        case "job": return { icon: Briefcase, label: "Job Listing", color: "bg-amber-500/10 text-amber-500" };
        case "property": return { icon: Home, label: "Property", color: "bg-blue-500/10 text-blue-500" };
        case "cleaning": return { icon: Sparkles, label: "Cleaning", color: "bg-emerald-500/10 text-emerald-500" };
        case "design": return { icon: Paintbrush, label: "Design", color: "bg-purple-500/10 text-purple-500" };
        default: return { icon: Briefcase, label: type, color: "bg-gray-500/10 text-gray-500" };
    }
};

const ModerationQueue = ({ items, onApprove, onReject }: ModerationQueueProps) => {
    if (items.length === 0) {
        return (
            <div className="text-center p-12 bg-card border border-border rounded-2xl">
                <div className="inline-flex p-4 rounded-full bg-secondary mb-4">
                    <Check className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-2">All Caught Up!</h3>
                <p className="text-muted-foreground">The moderation queue is empty.</p>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
        >
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-xl font-bold">Moderation Queue</h2>
                <Badge variant="outline">{items.length} Pending</Badge>
            </div>

            <div className="space-y-4">
                {items.map((item, index) => {
                    const typeInfo = formatType(item.type);

                    return (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-card border border-border rounded-xl p-4 flex flex-col md:flex-row gap-4 group hover:border-primary/30 transition-colors"
                        >
                            {/* Type Icon */}
                            <div className={`flex-shrink-0 w-12 h-12 rounded-lg ${typeInfo.color} flex items-center justify-center`}>
                                <typeInfo.icon size={20} />
                            </div>

                            {/* Main Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <Badge variant="secondary" className="text-xs font-normal">
                                                {typeInfo.label}
                                            </Badge>
                                            <span className="text-xs text-muted-foreground">
                                                {item.submittedAt}
                                            </span>
                                        </div>
                                        <h3 className="font-bold text-lg truncate">{item.title}</h3>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                            <span>by {item.submittedBy.company || item.submittedBy.name}</span>
                                            {item.submittedBy.email && (
                                                <>
                                                    <span>•</span>
                                                    <span>{item.submittedBy.email}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Custom Details based on Type */}
                                <div className="mt-3 flex flex-wrap gap-2 text-sm">
                                    {Object.entries(item.details).map(([key, value]) => (
                                        <div key={key} className="px-2 py-1 bg-secondary rounded text-xs font-medium capitalize">
                                            <span className="text-muted-foreground mr-1">{key}:</span>
                                            {String(value)}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 md:self-center pt-4 md:pt-0 border-t md:border-t-0 border-border mt-2 md:mt-0">
                                <Button
                                    size="sm"
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white w-full md:w-auto"
                                    onClick={() => onApprove(item.id)}
                                >
                                    <Check size={16} className="mr-1" /> Approve
                                </Button>
                                <Button
                                    size="sm"
                                    variant="destructive"
                                    className="w-full md:w-auto"
                                    onClick={() => onReject(item.id)}
                                >
                                    <X size={16} className="mr-1" /> Reject
                                </Button>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon">
                                            <MoreHorizontal size={16} />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem>View Details</DropdownMenuItem>
                                        <DropdownMenuItem>Request Changes</DropdownMenuItem>
                                        <DropdownMenuItem className="text-destructive">
                                            Flag User
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </motion.div>
    );
};

export default ModerationQueue;
