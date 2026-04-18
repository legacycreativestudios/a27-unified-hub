import { 
    Sparkles, 
    TrendingUp, 
    Briefcase, 
    ShieldCheck,
    Wallet,
    Info,
    Clock,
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
import { Separator } from "@/components/ui/separator";

interface MatchIntelligenceProps {
    data: {
        score: number;
        reasoning?: string | { narrative: string; tiered?: string };
        confidence?: number;
        match_breakdown?: {
            skills?: any;
            education?: any;
            experience?: any;
            location?: any;
            job_type?: any;
            industry?: any;
            budget?: any;
            availability?: any;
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

const renderConfidenceVerdict = (score: number, missing: string[]) => {
    const labels: Record<string, string> = {
        bio: "professional summary",
        skills: "technical expertise",
        experience: "work history",
        education: "academic background"
    };

    let verdict = "";
    if (score >= 100) {
        verdict = "This candidate has a verified, comprehensive profile. The match intelligence provided is based on a full data set, ensuring maximum reliability for your hiring decision.";
    } else if (score >= 80) {
        verdict = "Reliability is high, though minor profile sections are missing. While the core assessment is stable, we recommend a secondary manual review to verify specific background nuances.";
    } else if (score >= 60) {
        verdict = `Assessment is based on partial data. Critical gaps identified in ${missing.map(m => labels[m] || m).join(', ')} may have suppressed the match score. Manual CV verification is essential.`;
    } else {
        verdict = "Extremely sparse profile data detected. This report provides a baseline analysis only; current metrics carry significant uncertainty. Please refer primarily to the uploaded CV for vetting.";
    }

    return (
        <div className="pt-12 mt-12 border-t border-slate-100/50">
            <div className="flex flex-col gap-4 max-w-3xl">
                <div className="flex items-center gap-3">
                    <ShieldCheck className={cn(
                        "h-4 w-4",
                        score >= 80 ? "text-emerald-500" : (score >= 60 ? "text-amber-500" : "text-rose-500")
                    )} />
                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">Reliability Assessment</p>
                </div>
                <div className={cn(
                    "pl-6 border-l-2",
                    score >= 80 ? "border-emerald-500/20" : (score >= 60 ? "border-amber-500/20" : "border-rose-500/20")
                )}>
                    <p className="text-sm font-bold text-slate-700 leading-relaxed antialiased">
                        {verdict}
                    </p>
                </div>
            </div>
        </div>
    );
};

export const MatchIntelligence = ({ 
    data, 
    title = "Candidate Evaluation", 
    subtitle = "Analysis of fit",
    variant = "default",
    applicationData = {} as any
}: MatchIntelligenceProps) => {
    // 1. Missing Data / Pending State
    if (!data.match_breakdown) {
        return (
            <div className="space-y-6">
                 <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                            <Sparkles size={14} className="text-slate-300" /> {title}
                        </h3>
                        <p className="text-[10px] font-bold text-muted-foreground/50">Vetting Intelligence is currently unavailable.</p>
                    </div>
                 </div>

                 <div className="py-8 px-2 border-y border-slate-100/50 flex flex-col md:flex-row items-center gap-8">
                    <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 shrink-0">
                        <Info size={18} />
                    </div>
                    <div className="flex-1 space-y-1 text-center md:text-left">
                        <h4 className="text-sm font-bold text-slate-700">Resume Data Required</h4>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium">
                            The AI vetting engine requires a completed Resume profile or an uploaded CV to generate match scores and intelligence insights. 
                            <span className="md:block text-slate-400">Please verify the candidate's background manually or request a CV update.</span>
                        </p>
                    </div>
                    <div className="shrink-0 flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-300 leading-none mb-1.5">Intelligence</p>
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2 border-l border-slate-100">On Hold</h4>
                        </div>
                        <div className="h-9 w-9 rounded-lg border border-slate-100 flex items-center justify-center text-slate-200">
                             <TrendingUp size={16} />
                        </div>
                    </div>
                 </div>
            </div>
        );
    }

    const getConfidenceStatus = (score: number) => {
        if (score >= 100) return { label: "Fully Analyzed", color: "text-emerald-600", bg: "bg-emerald-50/50" };
        if (score >= 80) return { label: "High Confidence", color: "text-emerald-600", bg: "bg-emerald-50/50" };
        if (score >= 60) return { label: "Partial Profile", color: "text-amber-600", bg: "bg-amber-50/50" };
        return { label: "Sparse Data", color: "text-rose-500", bg: "bg-rose-50/50" };
    };

    const confStatus = getConfidenceStatus(Math.round(data.confidence || 0));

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
                        <p className="text-xs font-bold text-primary/60 flex items-center gap-2">
                            Confidence <span className={cn("text-[8px] px-1.5 py-0.5 rounded-full font-black uppercase tracking-widest leading-none", confStatus.bg, confStatus.color)}>{confStatus.label}</span>
                        </p>
                        <p className="text-xl font-semibold text-foreground">{Math.round(data.confidence || 0)}%</p>
                    </div>
                </div>

                {/* Confidence Interpretation Row */}
                {(Math.round(data.confidence || 0)) < 100 && (
                    <div className="py-4 border-y border-muted/5">
                        <p className="text-[11px] leading-relaxed text-muted-foreground/60 antialiased font-medium">
                            <span className="font-bold text-amber-500/80 mr-1.5 underline decoration-amber-500/20 underline-offset-4">Integrity Note:</span>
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
                                    })} are missing.
                                </>
                            ) : (
                                <>This analysis utilizes a <span className="font-bold text-foreground/70">partial profile</span>.</>
                            )}
                            {" "}AI scores are most accurate with full data. We recommend <span className="underline decoration-muted-foreground/30 underline-offset-4 font-bold">manually reviewing the CV</span> for a complete assessment.
                        </p>
                    </div>
                )}

                {/* System Analysis Verdict - Minimalist Quote */}
                <div className="space-y-4 max-w-4xl pt-2">
                    <div className="space-y-4">
                        <h4 className="text-xs font-bold text-primary/60">Our assessment</h4>
                        <p className="text-xl md:text-3xl font-light leading-snug text-foreground antialiased tracking-tight max-w-3xl">
                            "{typeof data.reasoning === 'object' ? data.reasoning.narrative : (data.reasoning || "Compiling system analysis...")}"
                        </p>
                    </div>
                    {typeof data.reasoning === 'object' && data.reasoning.tiered && (
                        <div className="pt-4 border-t border-muted/5">
                            <h4 className="text-[10px] font-bold text-primary/40 uppercase tracking-widest mb-3">Intelligence Breakdown</h4>
                            <div className="text-xs font-medium text-muted-foreground/70 leading-relaxed whitespace-pre-wrap pl-4 border-l border-primary/10">
                                {data.reasoning.tiered}
                            </div>
                        </div>
                    )}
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
                                        <div className="flex items-center justify-between md:w-48 shrink-0">
                                            <h4 className="text-xs font-bold text-muted-foreground/50">{item.label}</h4>
                                            {/* Status Badge (Mobile only) */}
                                            <div className="md:hidden flex items-center gap-2">
                                                 <div className={cn(
                                                    "h-1 w-1 rounded-full",
                                                    item.data.status === 'match' ? "bg-emerald-500" :
                                                        (item.data.status === 'gap' ? "bg-amber-500" : "bg-slate-400/40")
                                                 )} />
                                                 <span className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest">
                                                    {item.data.status === 'match' ? 'Pass' : (item.data.status === 'gap' ? 'Gap' : 'N/A')}
                                                 </span>
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            {item.details ? item.details : (
                                                <p className="text-sm font-medium text-foreground/80 leading-relaxed border-l-2 border-primary/10 pl-4 py-1">
                                                    {item.data.summary || item.data.message}
                                                </p>
                                            )}
                                        </div>
                                        <div className="hidden md:flex md:w-32 justify-end items-center gap-3">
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
                    </div>
                </div>
                {renderConfidenceVerdict(Math.round(data.confidence || 0), data.match_breakdown?.confidence_details?.missing || [])}
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex flex-col gap-1">
                    <h3 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                        <Sparkles size={14} className="text-slate-300" /> {title}
                    </h3>
                    <p className="hidden sm:block text-[10px] font-bold text-muted-foreground/50">{subtitle}</p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-6 sm:gap-8 border-t sm:border-t-0 border-slate-50/50 pt-5 sm:pt-0">
                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-slate-400 leading-none mb-1.5">Confidence</p>
                            <h4 className={cn("text-xl sm:text-2xl font-bold leading-none", confStatus.color)}>
                                {Math.round(data.confidence || 0)}%
                            </h4>
                            <p className={cn("text-[8px] font-black uppercase tracking-tighter mt-1.5", confStatus.color)}>{confStatus.label}</p>
                        </div>
                        <div className={cn(
                            "h-10 w-10 sm:h-12 sm:w-12 border flex items-center justify-center rounded-xl",
                            (data.confidence || 0) >= 80 ? "border-emerald-100 bg-emerald-50/10 text-emerald-600" :
                            (data.confidence || 0) >= 60 ? "border-amber-100 bg-amber-50/10 text-amber-600" : "border-rose-100 bg-rose-50/10 text-rose-500"
                        )}>
                            <ShieldCheck size={18} />
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-slate-400 leading-none mb-1.5">Overall Fit</p>
                            <h4 className={cn(
                                "text-2xl sm:text-3xl font-black leading-none",
                                (data.score || 0) >= 80 ? "text-emerald-600" :
                                (data.score || 0) >= 60 ? "text-amber-600" : "text-rose-500"
                            )}>
                                {Math.round(data.score || 0)}%
                            </h4>
                        </div>
                        <div className={cn(
                            "h-10 w-10 sm:h-12 sm:w-12 border flex items-center justify-center rounded-xl",
                            (data.score || 0) >= 80 ? "border-emerald-100 bg-emerald-50/10 text-emerald-600" :
                            (data.score || 0) >= 60 ? "border-amber-100 bg-amber-50/10 text-amber-600" : "border-rose-100 bg-rose-50/10 text-rose-500"
                        )}>
                            <TrendingUp size={20} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Confidence Interpretation Row (Decarded) */}
            {(Math.round(data.confidence || 0)) < 100 && (
                <div className="py-4 border-y border-slate-100/50">
                    <p className="text-[11px] leading-relaxed text-slate-500 antialiased font-medium px-2">
                        <span className="font-bold text-amber-600 mr-1.5 inline-flex items-center gap-1.5 underline decoration-amber-500/20 underline-offset-4">
                            <Info size={12} /> Data Integrity:
                        </span>
                        {(data.match_breakdown?.confidence_details?.missing?.length ?? 0) > 0 ? (
                            <>
                                The candidate's {data.match_breakdown?.confidence_details?.missing?.map((key: string, i: number, arr: any[]) => {
                                    const labels: Record<string, string> = {
                                        bio: "professional summary",
                                        skills: "technical skills",
                                        experience: "work history",
                                        education: "academic background"
                                    };
                                    return <span key={key} className="font-bold text-slate-700">{labels[key] || key}{i === arr.length - 1 ? '' : (i === arr.length - 2 ? ' and ' : ', ')}</span>
                                })} are missing.
                            </>
                        ) : (
                            <>This match analysis is based on a <span className="font-bold text-slate-700">partial profile</span>.</>
                        )}
                        {" "}This may affect AI accuracy. We strongly recommend <span className="underline decoration-slate-300 underline-offset-4 font-bold">manual CV review</span> to verify their full background.
                    </p>
                </div>
            )}

            <div className="space-y-10 py-2">
                {/* Row 1: The Summary (Full Width) */}
                <div className="space-y-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">The AI's Summary</p>
                    <div className="text-base leading-relaxed text-slate-600 whitespace-pre-wrap font-medium border-l-[3px] border-slate-200 pl-6 italic max-w-4xl">
                        {typeof data.reasoning === 'object' ? data.reasoning.narrative : (data.reasoning || "Compiling system analysis...")}
                    </div>
                </div>

                {/* Row 2: Intelligence Report (Minimalist indents) */}
                <div className="space-y-12 pt-10 border-t border-slate-100">
                    {typeof data.reasoning === 'object' && data.reasoning.tiered && (
                        <div className="space-y-4">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Strength & Gap Analysis</p>
                            <div className="text-sm leading-relaxed text-slate-500 whitespace-pre-wrap font-medium pl-6">
                                {data.reasoning.tiered}
                            </div>
                        </div>
                    )}

                    <div className="space-y-6">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Skill & Quality Checklist</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 pl-6">
                            {[
                                { label: 'Industry Fit', val: (data.match_breakdown.industry?.passed) ? 100 : 40, icon: ShieldCheck, status: data.match_breakdown.industry?.status },
                                { label: 'Core Skills', val: data.match_breakdown.skills?.percent || 0, icon: Sparkles, status: data.match_breakdown.skills?.status },
                                { label: 'Work Level Fit', val: data.match_breakdown.experience?.passed ? 100 : 40, icon: Briefcase, status: data.match_breakdown.experience?.status },
                                { label: 'Salary Alignment', val: data.match_breakdown.budget?.passed ? 100 : (data.match_breakdown.budget?.status === 'warning' ? 70 : 30), icon: Wallet, status: data.match_breakdown.budget?.status },
                                { label: 'Education Check', val: data.match_breakdown.education?.passed ? 100 : 40, icon: Info, status: data.match_breakdown.education?.status },
                                { label: 'Ideal Start Date', val: data.match_breakdown.availability?.passed ? 100 : 60, icon: Clock, status: data.match_breakdown.availability?.status }
                            ].map((item, idx) => (
                                <div key={idx} className="space-y-2">
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-2 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-slate-400 shrink-0">
                                            <item.icon size={12} className={cn(
                                                item.status === 'match' ? "text-emerald-500/70" : 
                                                item.status === 'gap' ? "text-rose-500/70" : 
                                                item.status === 'warning' ? "text-amber-500/70" : "text-slate-300"
                                            )} />
                                            {item.label}
                                        </div>
                                        <Badge className={cn("text-[8px] font-black uppercase h-4 px-1.5 sm:px-2 border-0 shadow-none leading-none", 
                                            item.status === 'match' ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-50" : 
                                            item.status === 'gap' ? "bg-rose-50 text-rose-600 hover:bg-rose-50" : 
                                            item.status === 'warning' ? "bg-amber-50 text-amber-700 hover:bg-amber-50" : "bg-slate-50 text-slate-400 hover:bg-slate-50")}>
                                            {item.status === 'match' ? "Match" : 
                                                item.status === 'gap' ? "Gap" : 
                                                item.status === 'warning' ? "Warning" : "N/A"}
                                        </Badge>
                                    </div>
                                    <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div 
                                            className={cn("h-full transition-all duration-1000", 
                                                item.status === 'match' ? "bg-emerald-500/40" : 
                                                item.status === 'gap' ? "bg-rose-500/40" : 
                                                item.status === 'warning' ? "bg-amber-500/40" : "bg-slate-200")}
                                            style={{ width: `${item.val}%` }} 
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                {renderConfidenceVerdict(Math.round(data.confidence || 0), data.match_breakdown?.confidence_details?.missing || [])}
            </div>

            <div className="pt-8 flex justify-center border-t border-slate-50">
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

                            <Button variant="outline" className="w-full rounded-2xl bg-white/5 border-white/10 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest h-12" onClick={(e) => (e.target as HTMLElement).closest('button')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))}>
                                Close Analysis
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
};
