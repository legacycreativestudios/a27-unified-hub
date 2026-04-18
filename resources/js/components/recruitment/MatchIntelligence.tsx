import { 
    Gauge, 
    Sparkles, 
    MessageSquareQuote, 
    TrendingUp, 
    Calendar, 
    Briefcase, 
    MapPin, 
    Activity, 
    Check, 
    X 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface MatchIntelligenceProps {
    data: {
        score: number;
        reasoning?: string;
        confidence?: number;
        match_breakdown?: {
            skills?: any;
            education?: any;
            experience?: any;
            location?: any;
            job_type?: any;
            industry?: any;
            confidence_details?: {
                score: number;
                missing: string[];
            };
        };
    };
    title?: string;
    subtitle?: string;
    variant?: "default" | "executive";
    applicationData?: any;
}

export const MatchIntelligence = ({ 
    data, 
    title = "Candidate Evaluation", 
    subtitle = "Analysis of fit",
    variant = "default",
    applicationData = {} as any
}: MatchIntelligenceProps) => {
    if (!data.match_breakdown) return null;

    if (variant === "executive") {
        return (
            <div className="space-y-12">
                {/* Minimal Header Metrics */}
                <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-muted-foreground/50">Match score</p>
                        <p className="text-3xl font-semibold text-foreground">{Math.round(data.score)}%</p>
                    </div>
                    <div className="h-8 w-px bg-muted/10 hidden md:block" />
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-muted-foreground/50">Salary expectation</p>
                        <p className="text-xl font-semibold text-foreground">{applicationData?.salary || "Market"}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-muted-foreground/50">Start date</p>
                        <p className="text-xl font-semibold text-foreground">{applicationData?.startDate || "Immediate"}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-muted-foreground/50">Industry</p>
                        <p className="text-xl font-semibold text-foreground">{applicationData?.sector || "General"}</p>
                    </div>
                    <div className="h-8 w-px bg-muted/10 hidden md:block" />
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-primary/60">Data confidence</p>
                        <p className="text-xl font-semibold text-foreground">{Math.round(data.confidence || 0)}%</p>
                    </div>
                </div>

                {/* Confidence Interpretation Row */}
                {(Math.round(data.confidence || 0)) < 100 && (
                    <div className="py-2 border-y border-muted/5">
                        <p className="text-[11px] leading-relaxed text-muted-foreground/60 antialiased">
                            <span className="font-bold text-amber-500/80 mr-1.5">Note:</span>
                            {(data.match_breakdown?.confidence_details?.missing?.length ?? 0) > 0 ? (
                                <>
                                    The candidate's {data.match_breakdown?.confidence_details?.missing?.map((key: string, i: number, arr: any[]) => {
                                        const labels: Record<string, string> = {
                                            bio: "personal statement",
                                            skills: "technical skills",
                                            experience: "work history",
                                            education: "academic background"
                                        };
                                        return <span key={key} className="font-bold text-foreground/70">{labels[key] || key}{i === arr.length - 1 ? '' : (i === arr.length - 2 ? ' and ' : ', ')}</span>
                                    })} are missing from their profile.
                                </>
                            ) : (
                                <>This analysis is based on a <span className="font-bold text-foreground/70">partial profile</span> as some candidate details were not provided or could not be verified.</>
                            )}
                            {" "}This means the match score above might be lower or less accurate than a full assessment. We highly recommend <span className="underline decoration-muted-foreground/30 underline-offset-4">manually reviewing their uploaded resume</span> to verify their full background.
                        </p>
                    </div>
                )}

                {/* System Analysis Verdict - Minimalist Quote */}
                <div className="space-y-4 max-w-4xl pt-2">
                    <div className="space-y-4">
                        <h4 className="text-xs font-bold text-primary/60">Our assessment</h4>
                        <p className="text-xl md:text-3xl font-light leading-snug text-foreground antialiased tracking-tight max-w-3xl">
                            "{data.reasoning || "Compiling system analysis..."}"
                        </p>
                    </div>
                </div>

                {/* Detailed Alignment List (Zero-Box Data) */}
                <div className="space-y-4 pt-4">
                    <h3 className="text-xs font-bold text-muted-foreground/40 border-b border-muted/5 pb-4">
                        Deep dive
                    </h3>
                    <div className="flex flex-col">
                        {[
                            {
                                label: 'Required Skills',
                                data: data.match_breakdown.skills,
                                details: (
                                    <div className="flex-1 min-w-0 space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            {data.match_breakdown.skills?.must_have?.matched?.length > 0 && (
                                                <div className="space-y-2">
                                                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-600/60">Matched Must-Haves</p>
                                                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                                                        {data.match_breakdown.skills.must_have.matched.map((s: string, i: number) => (
                                                            <span key={i} className="text-[11px] font-bold text-foreground/80 flex items-center gap-1.5 lowercase">
                                                                <div className="h-1 w-1 bg-emerald-500 rounded-full" /> {s}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {data.match_breakdown.skills?.must_have?.missing?.length > 0 && (
                                                <div className="space-y-2">
                                                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-rose-600/60">Missing Critical</p>
                                                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                                                        {data.match_breakdown.skills.must_have.missing.map((s: string, i: number) => (
                                                            <span key={i} className="text-[11px] font-bold text-rose-600/70 flex items-center gap-1.5 lowercase">
                                                                <div className="h-1 w-1 bg-rose-500 rounded-full" /> {s}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        
                                        {(data.match_breakdown.skills?.nice_to_have?.matched?.length > 0 || data.match_breakdown.skills?.nice_to_have?.missing?.length > 0) && (
                                            <div className="pt-4 border-t border-muted/5 grid grid-cols-1 md:grid-cols-2 gap-8">
                                                {data.match_breakdown.skills.nice_to_have.matched?.length > 0 && (
                                                    <div className="space-y-2">
                                                        <p className="text-xs font-bold text-primary/60">Preferred matched</p>
                                                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                                                            {data.match_breakdown.skills.nice_to_have.matched.map((s: string, i: number) => (
                                                                <span key={i} className="text-[10px] font-bold text-foreground/50 flex items-center gap-1.5 lowercase">
                                                                    <div className="h-0.5 w-0.5 bg-muted-foreground/30 rounded-full" /> {s}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                                {data.match_breakdown.skills.nice_to_have.missing?.length > 0 && (
                                                    <div className="space-y-2">
                                                         <p className="text-xs font-bold text-muted-foreground/50">Preferred gaps</p>
                                                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                                                            {data.match_breakdown.skills.nice_to_have.missing.map((s: string, i: number) => (
                                                                <span key={i} className="text-[10px] font-bold text-muted-foreground/40 flex items-center gap-1.5 lowercase italic">
                                                                    {s}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )
                            },
                             {
                                label: 'Education', 
                                data: data.match_breakdown.education,
                                details: data.match_breakdown.education && (
                                    <div className="flex flex-col gap-4">
                                        <div className="flex gap-12">
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-bold text-muted-foreground/60 mb-1">Job requirement</p>
                                                <p className="text-xs font-bold text-foreground/60">{data.match_breakdown.education.required}</p>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-bold text-muted-foreground/60 mb-1">Candidate info</p>
                                                <p className="text-xs font-bold text-foreground">{data.match_breakdown.education.provided}</p>
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium text-foreground/80 leading-relaxed border-l-2 border-primary/10 pl-4 py-1">
                                            {data.match_breakdown.education.summary || data.match_breakdown.education.message}
                                        </p>
                                    </div>
                                )
                            },
                            {
                                label: 'Experience Alignment',
                                data: data.match_breakdown.experience,
                                details: data.match_breakdown.experience && (
                                    <div className="flex flex-col gap-4">
                                        <div className="flex gap-12">
                                            <div className="min-w-0">
                                                <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40 mb-1">Min. Level</p>
                                                <p className="text-xs font-bold text-foreground/60">{data.match_breakdown.experience.required}</p>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40 mb-1">Provided</p>
                                                <p className="text-xs font-bold text-foreground">{data.match_breakdown.experience.provided}</p>
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium text-foreground/80 leading-relaxed border-l-2 border-primary/10 pl-4 py-1">
                                            {data.match_breakdown.experience.summary || data.match_breakdown.experience.message}
                                        </p>
                                    </div>
                                )
                            },
                             {
                                label: 'Location and logistics', 
                                data: data.match_breakdown.location,
                                details: data.match_breakdown.location && (
                                    <div className="flex flex-col gap-4">
                                        <div className="flex gap-12">
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-bold text-muted-foreground/60 mb-1">Job requirement</p>
                                                <p className="text-xs font-bold text-foreground/60">{data.match_breakdown.location.required}</p>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-bold text-muted-foreground/60 mb-1">Candidate info</p>
                                                <p className="text-xs font-bold text-foreground">{data.match_breakdown.location.provided}</p>
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium text-foreground/80 leading-relaxed border-l-2 border-primary/10 pl-4 py-1">
                                            {data.match_breakdown.location.summary}
                                        </p>
                                    </div>
                                )
                            },
                            { 
                                label: 'Preferences', 
                                data: data.match_breakdown.job_type,
                                details: data.match_breakdown.job_type && (
                                    <div className="flex flex-col gap-4">
                                        <div className="flex gap-12">
                                            <div className="min-w-0">
                                                <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40 mb-1">Required</p>
                                                <p className="text-xs font-bold text-foreground/60">{data.match_breakdown.job_type.required}</p>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40 mb-1">Preferred</p>
                                                <p className="text-xs font-bold text-foreground">{data.match_breakdown.job_type.provided}</p>
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium text-foreground/80 leading-relaxed border-l-2 border-primary/10 pl-4 py-1">
                                            {data.match_breakdown.job_type.summary}
                                        </p>
                                    </div>
                                )
                            },
                             { 
                                label: 'Industry fit', 
                                data: data.match_breakdown.industry,
                                details: data.match_breakdown.industry && (
                                    <div className="flex flex-col gap-4">
                                        <div className="flex gap-12">
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-bold text-muted-foreground/60 mb-1">Required industry</p>
                                                <p className="text-xs font-bold text-foreground/60">{data.match_breakdown.industry.required}</p>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-bold text-muted-foreground/60 mb-1">Candidate background</p>
                                                <p className="text-xs font-bold text-foreground">{data.match_breakdown.industry.provided}</p>
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium text-foreground/80 leading-relaxed border-l-2 border-primary/10 pl-4 py-1">
                                            {data.match_breakdown.industry.summary}
                                        </p>
                                    </div>
                                )
                            }
                        ].map((item, idx) => {
                            if (!item.data) return null;
                            return (
                                <div key={idx} className="py-5 border-b border-muted/5 last:border-0 group">
                                    <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-12">
                                        <div className="md:w-48 shrink-0">
                                            <h4 className="text-xs font-bold text-muted-foreground/50">{item.label}</h4>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            {item.details ? item.details : (
                                                <p className="text-sm font-medium text-foreground/80 leading-relaxed border-l-2 border-primary/10 pl-4 py-1">
                                                    {item.data.summary || item.data.message}
                                                </p>
                                            )}
                                        </div>
                                        <div className="md:w-32 flex justify-start md:justify-end items-center gap-3">
                                             <div className={cn(
                                                "h-1.5 w-1.5 rounded-full",
                                                item.data.status === 'match' ? "bg-emerald-500" :
                                                    (item.data.status === 'gap' ? "bg-amber-500" : "bg-slate-400/40")
                                             )} />
                                             <span className="text-xs font-bold text-muted-foreground/60">
                                                {item.data.status === 'match' ? 'Pass' : (item.data.status === 'gap' ? 'Gap' : 'N/A')}
                                             </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        <div className="pt-8 flex justify-center">
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="ghost" className="text-xs font-bold text-muted-foreground/40 hover:text-primary transition-colors">
                                        View how we calculate these scores
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-2xl bg-slate-950 text-white border-slate-800 rounded-[2.5rem] p-0 overflow-hidden">
                                    <div className="p-8 space-y-8">
                                        <div className="space-y-2">
                                            <h3 className="text-2xl font-black uppercase tracking-tight font-heading flex items-center gap-3">
                                                <Sparkles className="text-primary" />
                                                Vetting Intelligence Logic
                                            </h3>
                                            <p className="text-slate-400 font-medium">How we verify and rank this candidate.</p>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-8">
                                            <div className="space-y-6">
                                                <div className="bg-primary/10 p-4 rounded-3xl border border-primary/20">
                                                    <h4 className="text-sm font-black uppercase tracking-widest text-primary mb-4">Match Strength (100%)</h4>
                                                    <ul className="space-y-3">
                                                        <li className="flex items-center justify-between text-xs font-bold">
                                                            <span>Sector Context</span>
                                                            <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">20%</span>
                                                        </li>
                                                        <li className="flex items-center justify-between text-xs font-bold">
                                                            <span>Education</span>
                                                            <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">25%</span>
                                                        </li>
                                                        <li className="flex items-center justify-between text-xs font-bold">
                                                            <span>Skills Match</span>
                                                            <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">25%</span>
                                                        </li>
                                                        <li className="flex items-center justify-between text-xs font-bold">
                                                            <span>Experience</span>
                                                            <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">20%</span>
                                                        </li>
                                                        <li className="flex items-center justify-between text-xs font-bold text-slate-400">
                                                            <span>Utility (Logistics)</span>
                                                            <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">10%</span>
                                                        </li>
                                                    </ul>
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                <div className="bg-emerald-500/10 p-4 rounded-3xl border border-emerald-500/20">
                                                    <h4 className="text-sm font-black uppercase tracking-widest text-emerald-500 mb-4">System Confidence</h4>
                                                    <ul className="space-y-3">
                                                        <li className="flex items-center justify-between text-xs font-bold">
                                                            <span>Profile Bio</span>
                                                            <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                        </li>
                                                        <li className="flex items-center justify-between text-xs font-bold">
                                                            <span>Skills Listed</span>
                                                            <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                        </li>
                                                        <li className="flex items-center justify-between text-xs font-bold">
                                                            <span>Work History</span>
                                                            <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                        </li>
                                                        <li className="flex items-center justify-between text-xs font-bold">
                                                            <span>Education</span>
                                                            <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                        </li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                    <h3 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground font-heading flex items-center gap-2">
                        <Gauge size={14} className="text-primary" />
                        {title}
                    </h3>
                    <p className="text-lg md:text-2xl font-black uppercase tracking-tight">{subtitle}</p>
                </div>
                <div className="flex items-center gap-4 bg-primary/5 p-2 rounded-2xl border border-primary/10">
                    <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Overall Strength</p>
                        <p className="text-xl md:text-2xl font-black text-primary">{data.score}%</p>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                        <Sparkles size={20} />
                    </div>
                </div>
            </div>

            {/* Reasoning Hero */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-primary/[0.03] border-l-4 border-l-primary p-6 rounded-r-3xl relative overflow-hidden group"
            >
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <MessageSquareQuote size={120} />
                </div>
                <div className="relative z-10 flex gap-6 items-start">
                    <div className="bg-primary/10 p-3 rounded-2xl text-primary shrink-0">
                        <Sparkles size={24} />
                    </div>
                    <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary">Match Reasoning</p>
                        <p className="text-lg font-bold leading-relaxed text-foreground/80 italic">
                            "{data.reasoning || "Analyzing candidate data points to determine role compatibility..."}"
                        </p>
                    </div>
                </div>
            </motion.div>

            <div className="flex flex-col gap-4">
                <AnimatePresence>
                    {[
                        {
                            label: 'Skills Alignment',
                            data: data.match_breakdown.skills,
                            icon: TrendingUp,
                            details: (
                                <div className="flex-1 space-y-3">
                                    {data.match_breakdown.skills?.must_have?.matched?.length > 0 && (
                                        <div className="space-y-1.5">
                                            <p className="text-[9px] font-black uppercase tracking-widest text-emerald-600">Matched Must-Haves</p>
                                            <div className="flex flex-wrap gap-1">
                                                {data.match_breakdown.skills.must_have.matched.slice(0, 8).map((s: string, i: number) => (
                                                    <span key={i} className="text-[9px] font-bold bg-emerald-500/10 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-500/10 flex items-center gap-1">
                                                        <Check size={8} /> {s}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {data.match_breakdown.skills?.must_have?.missing?.length > 0 && (
                                        <div className="space-y-1.5">
                                            <p className="text-[9px] font-black uppercase tracking-widest text-rose-600">Missing Critical</p>
                                            <div className="flex flex-wrap gap-1">
                                                {data.match_breakdown.skills.must_have.missing.slice(0, 8).map((s: string, i: number) => (
                                                    <span key={i} className="text-[9px] font-bold bg-rose-500/10 text-rose-700 px-1.5 py-0.5 rounded border border-rose-500/10 flex items-center gap-1">
                                                        <X size={8} /> {s}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        },
                        {
                            label: 'Educational Depth',
                            data: data.match_breakdown.education,
                            icon: Calendar,
                            details: data.match_breakdown.education && (
                                <div className="space-y-2">
                                    <div className="flex gap-2 sm:gap-4">
                                        <div className="flex-1 p-2 sm:p-3 bg-background rounded-2xl border border-border/40 min-w-0">
                                            <p className="text-[7px] sm:text-[8px] font-black uppercase tracking-widest text-muted-foreground mb-1 truncate">Required</p>
                                            <p className="text-[10px] sm:text-[11px] font-black truncate" title={data.match_breakdown.education.required}>{data.match_breakdown.education.required}</p>
                                        </div>
                                        <div className={cn(
                                            "flex-1 p-2 sm:p-3 rounded-2xl border min-w-0",
                                            data.match_breakdown.education.status === 'match'
                                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-900 dark:text-emerald-100"
                                                : (data.match_breakdown.education.status === 'gap'
                                                    ? "bg-amber-500/10 border-amber-500/20 text-amber-900 dark:text-amber-100"
                                                    : "bg-muted/30 border-border/40 text-muted-foreground")
                                        )}>
                                            <p className={cn(
                                                "text-[7px] sm:text-[8px] font-black uppercase tracking-widest mb-1 truncate opacity-70",
                                                data.match_breakdown.education.status === 'match' ? "text-emerald-700 dark:text-emerald-400" :
                                                    (data.match_breakdown.education.status === 'gap' ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground")
                                            )}>Provided</p>
                                            <p className="text-[10px] sm:text-[11px] font-black truncate" title={data.match_breakdown.education.provided}>{data.match_breakdown.education.provided}</p>
                                        </div>
                                    </div>
                                    <p className={cn("text-[10px] font-medium leading-relaxed",
                                        data.match_breakdown.education.status === 'match' ? "text-emerald-600/80" :
                                            (data.match_breakdown.education.status === 'gap' ? "text-amber-600/80" : "text-muted-foreground/80")
                                    )}>
                                        {data.match_breakdown.education.summary || data.match_breakdown.education.message}
                                    </p>
                                </div>
                            )
                        },
                        {
                            label: 'Experience Tenure',
                            data: data.match_breakdown.experience,
                            icon: Briefcase,
                            details: data.match_breakdown.experience && (
                                <div className="space-y-2">
                                    <div className="flex gap-2 sm:gap-4">
                                        <div className="flex-1 p-2 sm:p-3 bg-background rounded-2xl border border-border/40 min-w-0">
                                            <p className="text-[7px] sm:text-[8px] font-black uppercase tracking-widest text-muted-foreground mb-1 truncate">Min. Level</p>
                                            <p className="text-[10px] sm:text-[11px] font-black truncate" title={data.match_breakdown.experience.required}>{data.match_breakdown.experience.required}</p>
                                        </div>
                                        <div className={cn(
                                            "flex-1 p-2 sm:p-3 rounded-2xl border min-w-0",
                                            data.match_breakdown.experience.status === 'match'
                                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-900 dark:text-emerald-100"
                                                : (data.match_breakdown.experience.status === 'gap'
                                                    ? "bg-amber-500/10 border-amber-500/20 text-amber-900 dark:text-amber-100"
                                                    : "bg-muted/30 border-border/40 text-muted-foreground")
                                        )}>
                                            <p className={cn(
                                                "text-[7px] sm:text-[8px] font-black uppercase tracking-widest mb-1 truncate opacity-70",
                                                data.match_breakdown.experience.status === 'match' ? "text-emerald-700 dark:text-emerald-400" :
                                                    (data.match_breakdown.experience.status === 'gap' ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground")
                                            )}>Candidate</p>
                                            <p className="text-[10px] sm:text-[11px] font-black truncate" title={data.match_breakdown.experience.provided}>{data.match_breakdown.experience.provided}</p>
                                        </div>
                                    </div>
                                    <p className={cn("text-[10px] font-medium leading-relaxed",
                                        data.match_breakdown.experience.status === 'match' ? "text-emerald-600/80" :
                                            (data.match_breakdown.experience.status === 'gap' ? "text-amber-600/80" : "text-muted-foreground/80")
                                    )}>
                                        {data.match_breakdown.experience.summary || data.match_breakdown.experience.message}
                                    </p>
                                </div>
                            )
                        },
                        { label: 'Logistic Match', data: data.match_breakdown.location, icon: MapPin },
                        { label: 'Work Preferences', data: data.match_breakdown.job_type, icon: Activity },
                        { label: 'Sector Context', data: data.match_breakdown.industry, icon: Briefcase }
                    ].map((item, idx, arr) => {
                        if (!item.data) return null;
                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="py-8 first:pt-0 relative group"
                            >
                                <div className="flex flex-col md:flex-row md:items-start gap-3 md:gap-6">
                                    {/* Header Row on Mobile / Left Col on Desktop */}
                                    <div className="flex items-center justify-between w-full md:w-auto md:shrink-0 md:min-w-[200px] gap-2 pt-1">
                                        <div className="flex items-center gap-3 md:gap-4">
                                            <div className="bg-primary/5 p-2 md:p-2.5 rounded-2xl text-primary group-hover:scale-110 transition-transform shrink-0">
                                                <item.icon size={16} className="md:w-5 md:h-5" />
                                            </div>

                                            {/* Label on Mobile */}
                                            <div className="md:hidden">
                                                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">{item.label}</h4>
                                            </div>

                                            {/* Label on Desktop */}
                                            <div className="hidden md:block">
                                                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">{item.label}</h4>
                                                <Badge variant="outline" className={cn(
                                                    "text-[8px] font-black tracking-widest uppercase border-0 px-2 rounded-full",
                                                    item.data.status === 'match' ? "bg-emerald-500/10 text-emerald-600" :
                                                        (item.data.status === 'gap' ? "bg-amber-500/10 text-amber-600" : "bg-muted/30 text-muted-foreground")
                                                )}>
                                                    {item.data.status === 'match' ? 'Verified Match' : (item.data.status === 'gap' ? 'Gap Detected' : 'Not Specified')}
                                                </Badge>
                                            </div>
                                        </div>

                                        {/* Status Badge on Mobile (Right aligned) */}
                                        <div className="md:hidden">
                                            <Badge variant="outline" className={cn(
                                                "text-[8px] font-black tracking-widest uppercase border-0 px-2 rounded-full",
                                                item.data.status === 'match' ? "bg-emerald-500/10 text-emerald-600" :
                                                    (item.data.status === 'gap' ? "bg-amber-500/10 text-amber-600" : "bg-muted/30 text-muted-foreground")
                                            )}>
                                                {item.data.status === 'match' ? 'Verified' : (item.data.status === 'gap' ? 'Gap Detected' : 'N/A')}
                                            </Badge>
                                        </div>
                                    </div>

                                    {/* Content Section - Full Width on Mobile */}
                                    <div className="flex-1 min-w-0 w-full md:w-auto pl-2 md:pl-0">
                                        {item.details ? (
                                            item.details
                                        ) : (
                                            <p className="text-[11px] md:text-[12px] font-bold leading-relaxed mb-2 md:mb-3 text-foreground/90">
                                                {item.data.summary || item.data.message}
                                            </p>
                                        )}
                                    </div>

                                    {!item.details && (
                                        <div className="w-16 md:w-32 pt-1 hidden sm:block">
                                            <div className="bg-muted/30 rounded-full h-1.5 overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: item.data.percent ? `${item.data.percent}%` : (item.data.status === 'match' || item.data.status === 'skipped' ? '100%' : '40%') }}
                                                    transition={{ duration: 1, delay: idx * 0.1 + 0.3 }}
                                                    className={cn("h-full",
                                                        item.data.status === 'match' ? "bg-emerald-500" :
                                                            (item.data.status === 'gap' ? "bg-amber-500" : "bg-muted-foreground/30")
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                                {idx < arr.length - 1 && <div className="absolute bottom-0 left-0 right-0 h-px bg-border/40" />}
                            </motion.div>
                        );
                    })}
                </AnimatePresence>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    className="p-8 rounded-[2rem] bg-slate-900 text-white flex flex-col items-center md:flex-row justify-between gap-8 relative overflow-hidden group shadow-xl"
                >
                    <div className="absolute bottom-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                        <Sparkles size={100} />
                    </div>
                    <div className="relative z-10 flex-1 space-y-4">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">System Confidence</p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-black">{data.confidence || 0}%</span>
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Data Completeness</span>
                            </div>
                        </div>
                        <p className="text-xs font-medium text-slate-400 leading-relaxed max-w-xl">
                            This score indicates the reliability of our analysis based on the candidate's profile completeness. A higher score means we have more data points to verify their match.
                        </p>
                    </div>
                    <div className="relative z-10 w-full md:w-auto">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline" className="w-full md:w-auto rounded-2xl bg-white/5 border-white/10 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest h-10 px-8 transition-all hover:scale-105 active:scale-95">
                                    View Scoring Logic
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-2xl bg-slate-950 text-white border-slate-800 rounded-[2.5rem] p-0 overflow-hidden">
                                <div className="p-8 space-y-8">
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-black uppercase tracking-tight font-heading flex items-center gap-3">
                                            <Sparkles className="text-primary" />
                                            Vetting Intelligence Logic
                                        </h3>
                                        <p className="text-slate-400 font-medium">How we verify and rank this candidate.</p>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-8">
                                        <div className="space-y-6">
                                            <div className="bg-primary/10 p-4 rounded-3xl border border-primary/20">
                                                <h4 className="text-sm font-black uppercase tracking-widest text-primary mb-4">Match Strength (100%)</h4>
                                                <ul className="space-y-3">
                                                    <li className="flex items-center justify-between text-xs font-bold">
                                                        <span>Sector Context</span>
                                                        <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">20%</span>
                                                    </li>
                                                    <li className="flex items-center justify-between text-xs font-bold">
                                                        <span>Education</span>
                                                        <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">25%</span>
                                                    </li>
                                                    <li className="flex items-center justify-between text-xs font-bold">
                                                        <span>Skills Match</span>
                                                        <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">25%</span>
                                                    </li>
                                                    <li className="flex items-center justify-between text-xs font-bold">
                                                        <span>Experience</span>
                                                        <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">20%</span>
                                                    </li>
                                                    <li className="flex items-center justify-between text-xs font-bold text-slate-400">
                                                        <span>Utility (Logistics)</span>
                                                        <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">10%</span>
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="bg-emerald-500/10 p-4 rounded-3xl border border-emerald-500/20">
                                                <h4 className="text-sm font-black uppercase tracking-widest text-emerald-500 mb-4">System Confidence</h4>
                                                <ul className="space-y-3">
                                                    <li className="flex items-center justify-between text-xs font-bold">
                                                        <span>Profile Bio</span>
                                                        <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                    </li>
                                                    <li className="flex items-center justify-between text-xs font-bold">
                                                        <span>Skills Listed</span>
                                                        <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                    </li>
                                                    <li className="flex items-center justify-between text-xs font-bold">
                                                        <span>Work History</span>
                                                        <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                    </li>
                                                    <li className="flex items-center justify-between text-xs font-bold">
                                                        <span>Education</span>
                                                        <span className="px-2 py-1 rounded-md bg-white/5 border border-white/5">+25%</span>
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>

                                    <Button variant="outline" className="w-full rounded-2xl bg-white/5 border-white/10 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest h-12" onClick={(e) => (e.target as HTMLElement).closest('button')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))}>
                                        Close Analysis
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
