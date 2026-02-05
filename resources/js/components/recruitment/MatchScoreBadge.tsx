import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, HelpCircle, Info } from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface MatchScoreBadgeProps {
    score: number;
    flags?: string[];
    showIcon?: boolean;
    className?: string;
}

export const MatchScoreBadge = ({ score, flags = [], showIcon = true, className }: MatchScoreBadgeProps) => {
    // Determine color and icon based on score
    let colorClass = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    let Icon = HelpCircle;

    if (score >= 75) {
        colorClass = "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200/50";
        Icon = CheckCircle2;
    } else if (score >= 50) {
        colorClass = "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-amber-200/50";
        Icon = AlertCircle;
    }

    const badge = (
        <Badge
            variant="outline"
            className={cn(
                "gap-1.5 font-semibold px-2 py-0.5 whitespace-nowrap cursor-help",
                colorClass,
                className
            )}
        >
            {showIcon && <Icon className="h-3 w-3" />}
            <span>{score}% Match</span>
        </Badge>
    );

    if (flags.length === 0) return badge;

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    {badge}
                </TooltipTrigger>
                <TooltipContent className="max-w-xs p-3">
                    <div className="space-y-2">
                        <h4 className="font-bold text-xs flex items-center gap-1.5">
                            <Info className="h-3 w-3" /> Compatibility Breakdown
                        </h4>
                        <ul className="text-[10px] space-y-1 list-disc pl-3">
                            {flags.map((flag, i) => (
                                <li key={i}>{flag}</li>
                            ))}
                        </ul>
                    </div>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};
