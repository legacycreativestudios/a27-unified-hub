import { 
    Sparkles, 
    TrendingUp, 
    Briefcase, 
    ShieldCheck,
    Wallet,
    Info,
    Clock,
    CheckCircle2,
    AlertCircle,
    Compass,
    AlertTriangle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";


interface TieredSection {
    title: string;
    items: string[];
    type: 'strengths' | 'gaps' | 'fit' | 'unknown';
}

const parseTieredText = (text: string): TieredSection[] => {
    if (!text) return [];

    const sectionRegex = /\*\*\[([A-Z\s]+)\]\*\*/g;
    const sections: TieredSection[] = [];
    
    let match;
    const indices: { title: string; index: number }[] = [];
    
    while ((match = sectionRegex.exec(text)) !== null) {
        indices.push({
            title: match[1].trim(),
            index: match.index
        });
    }

    if (indices.length === 0) {
        return [{ title: 'Evaluation', items: [text], type: 'unknown' }];
    }

    for (let i = 0; i < indices.length; i++) {
        const current = indices[i];
        const next = indices[i + 1];
        
        const headerLength = current.title.length + 8;
        const start = current.index + headerLength;
        const end = next ? next.index : text.length;
        
        let sectionText = text.substring(start, end).trim();
        sectionText = sectionText.replace(/^[-\s:]+/, '');
        
        const items = sectionText
            .split(/\s+-\s+/)
            .map(item => item.trim())
            .filter(item => item.length > 0);

        let type: 'strengths' | 'gaps' | 'fit' | 'unknown' = 'unknown';
        const titleLower = current.title.toLowerCase();
        if (titleLower.includes('strength')) {
            type = 'strengths';
        } else if (titleLower.includes('gap')) {
            type = 'gaps';
        } else if (titleLower.includes('fit') || titleLower.includes('location')) {
            type = 'fit';
        }

        sections.push({
            title: current.title,
            items,
            type
        });
    }

    return sections;
};

const TieredEvaluation = ({ text }: { text: string }) => {
    const sections = parseTieredText(text);

    if (sections.length === 0) return null;

    return (
        <div className="space-y-5 mt-3 max-w-4xl">
            {sections.map((section, idx) => {
                const isStrengths = section.type === 'strengths';
                const isGaps = section.type === 'gaps';
                const isFit = section.type === 'fit';

                return (
                    <div key={idx} className="space-y-1.5">
                        <div className="flex items-center gap-2">
                            <div className={cn(
                                "shrink-0",
                                isStrengths && "text-emerald-500",
                                isGaps && "text-rose-500",
                                isFit && "text-blue-500",
                                !isStrengths && !isGaps && !isFit && "text-muted-foreground"
                            )}>
                                {isStrengths && <CheckCircle2 size={15} />}
                                {isGaps && <AlertCircle size={15} />}
                                {isFit && <Compass size={15} />}
                                {!isStrengths && !isGaps && !isFit && <Info size={15} />}
                            </div>
                            <h4 className={cn(
                                "text-[11px] font-bold tracking-wider uppercase",
                                isStrengths && "text-emerald-500 dark:text-emerald-400",
                                isGaps && "text-rose-500 dark:text-rose-400",
                                isFit && "text-blue-500 dark:text-blue-400",
                                !isStrengths && !isGaps && !isFit && "text-foreground"
                            )}>
                                {section.title}
                            </h4>
                        </div>
                        <ul className="space-y-1.5 pl-6">
                            {section.items.map((item, itemIdx) => {
                                const colonIndex = item.indexOf(':');
                                let label = '';
                                let detail = item;
                                if (colonIndex !== -1 && colonIndex < 35) {
                                    label = item.substring(0, colonIndex + 1);
                                    detail = item.substring(colonIndex + 1).trim();
                                }

                                return (
                                    <li key={itemIdx} className="flex items-start gap-2 text-xs text-foreground/80 leading-relaxed">
                                        <span className={cn(
                                            "mt-1.5 h-1 w-1 rounded-full shrink-0",
                                            isStrengths && "bg-emerald-500",
                                            isGaps && "bg-rose-500",
                                            isFit && "bg-blue-500",
                                            !isStrengths && !isGaps && !isFit && "bg-muted-foreground"
                                        )} />
                                        <span>
                                            {label && <strong className="font-semibold text-foreground/90 mr-1">{label}</strong>}
                                            {detail}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                );
            })}
        </div>
    );
};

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
            <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                        <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                            <Sparkles size={16} className="text-amber-500" /> {title}
                        </h3>
                        <p className="text-xs text-muted-foreground">Vetting details are currently not available for this applicant.</p>
                    </div>
                 </div>

                 <div className="p-4 rounded-xl border border-amber-200/60 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/10 flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all">
                    <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center text-amber-600 shrink-0 shadow-sm">
                        <Info size={20} />
                    </div>
                    <div className="flex-1 space-y-1">
                        <h4 className="text-sm font-semibold text-amber-900 dark:text-amber-300">Resume Data Required</h4>
                        <p className="text-xs text-amber-800/80 dark:text-amber-400/80 leading-relaxed font-normal">
                            The AI vetting engine requires a completed Resume profile or an uploaded CV to generate match scores and insights. 
                            Please verify the candidate's background manually or request a CV update.
                        </p>
                    </div>
                    <div className="shrink-0 flex items-center gap-3 self-end sm:self-center border-t sm:border-t-0 border-amber-200/30 pt-3 sm:pt-0 w-full sm:w-auto">
                        <Badge variant="outline" className="text-[10px] font-medium px-2.5 py-0.5 border-amber-200 text-amber-700 bg-amber-50 dark:border-amber-900/40 dark:text-amber-400 dark:bg-amber-950/20 rounded-full">
                            Vetting On Hold
                        </Badge>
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
        <div className="space-y-8">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-4 border-b border-border/60">
                <div className="flex flex-col gap-0.5">
                    <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
                        <Sparkles size={18} className="text-blue-600 dark:text-blue-400" /> {title}
                    </h3>
                    <p className="text-xs text-muted-foreground">{subtitle}</p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-6 sm:gap-8 pt-4 sm:pt-0 border-t sm:border-t-0 border-border/40">
                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-[11px] font-medium uppercase text-muted-foreground tracking-wider leading-none mb-1">Confidence</p>
                            <h4 className={cn("text-xl font-bold leading-none", confStatus.color)}>
                                {Math.round(data.confidence || 0)}%
                            </h4>
                            <p className={cn("text-[9px] font-medium capitalize mt-1", confStatus.color)}>{confStatus.label}</p>
                        </div>
                        <div className={cn(
                            "h-10 w-10 border flex items-center justify-center rounded-full shadow-sm",
                            (data.confidence || 0) >= 80 ? "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-900/40 dark:bg-emerald-950/20" :
                            (data.confidence || 0) >= 60 ? "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-900/40 dark:bg-amber-950/20" : "border-rose-200 bg-rose-50 text-rose-500 dark:border-rose-900/40 dark:bg-rose-950/20"
                        )}>
                            <ShieldCheck size={18} />
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-[11px] font-medium uppercase text-muted-foreground tracking-wider leading-none mb-1">Overall Fit</p>
                            <h4 className={cn(
                                "text-2xl font-bold leading-none",
                                (data.score || 0) >= 80 ? "text-emerald-600 dark:text-emerald-400" :
                                (data.score || 0) >= 60 ? "text-amber-600 dark:text-amber-400" : "text-rose-500 dark:text-rose-400"
                            )}>
                                {Math.round(data.score || 0)}%
                            </h4>
                        </div>
                        <div className={cn(
                            "h-10 w-10 border flex items-center justify-center rounded-full shadow-sm",
                            (data.score || 0) >= 80 ? "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-900/40 dark:bg-emerald-950/20" :
                            (data.score || 0) >= 60 ? "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-900/40 dark:bg-amber-950/20" : "border-rose-200 bg-rose-50 text-rose-500 dark:border-rose-900/40 dark:bg-rose-950/20"
                        )}>
                            <TrendingUp size={18} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Confidence Interpretation Row */}
            {(Math.round(data.confidence || 0)) < 100 && (
                <div className="p-3.5 rounded-xl border border-amber-200/60 dark:border-amber-900/40 bg-amber-50/20 dark:bg-amber-950/10">
                    <p className="text-xs leading-relaxed text-muted-foreground font-normal flex items-start gap-2">
                        <Info size={16} className="text-amber-600 shrink-0 mt-0.5" />
                        <span>
                            <span className="font-semibold text-amber-800 dark:text-amber-400 mr-1.5">Profile Gaps Identified:</span>
                            {(data.match_breakdown?.confidence_details?.missing?.length ?? 0) > 0 ? (
                                <>
                                    Candidate's {data.match_breakdown?.confidence_details?.missing?.map((key: string, i: number, arr: any[]) => {
                                        const labels: Record<string, string> = {
                                            bio: "professional summary",
                                            skills: "technical skills",
                                            experience: "work history",
                                            education: "academic background"
                                        };
                                        return <span key={key} className="font-semibold text-foreground/80">{labels[key] || key}{i === arr.length - 1 ? '' : (i === arr.length - 2 ? ' and ' : ', ')}</span>
                                    })} are missing.
                                </>
                            ) : (
                                <>This match analysis is based on a partial profile.</>
                            )}
                            {" "}We strongly suggest reviewing the attached CV to verify their full background.
                        </span>
                    </p>
                </div>
            )}

            <div className="space-y-8 py-2">
                {/* Row 1: The Summary (Full Width) */}
                <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">AI Evaluation Summary</p>
                    <div className="text-sm leading-relaxed text-foreground/80 whitespace-pre-wrap font-normal border-l-2 border-blue-200 dark:border-blue-900/50 pl-4 italic max-w-4xl">
                        {typeof data.reasoning === 'object' ? data.reasoning.narrative : (data.reasoning || "Compiling system analysis...")}
                    </div>
                </div>

                {/* Row 2: Intelligence Report */}
                <div className="space-y-8 pt-6 border-t border-border/60">
                    {typeof data.reasoning === 'object' && data.reasoning.tiered && (
                        <div className="space-y-2">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Strengths & Gaps Details</p>
                            <div className="pl-4">
                                <TieredEvaluation text={data.reasoning.tiered} />
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Alignment Checklist</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5 pl-4">
                            {[
                                { label: 'Industry Fit', val: (data.match_breakdown.industry?.passed) ? 100 : 40, icon: ShieldCheck, status: data.match_breakdown.industry?.status },
                                { label: 'Core Skills', val: data.match_breakdown.skills?.percent || 0, icon: Sparkles, status: data.match_breakdown.skills?.status },
                                { label: 'Work Level Fit', val: data.match_breakdown.experience?.passed ? 100 : 40, icon: Briefcase, status: data.match_breakdown.experience?.status },
                                { label: 'Salary Alignment', val: data.match_breakdown.budget?.passed ? 100 : (data.match_breakdown.budget?.status === 'warning' ? 70 : 30), icon: Wallet, status: data.match_breakdown.budget?.status },
                                { label: 'Education Check', val: data.match_breakdown.education?.passed ? 100 : 40, icon: Info, status: data.match_breakdown.education?.status },
                                { label: 'Ideal Start Date', val: data.match_breakdown.availability?.passed ? 100 : 60, icon: Clock, status: data.match_breakdown.availability?.status }
                            ].map((item, idx) => (
                                <div key={idx} className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                            <item.icon size={14} className={cn(
                                                item.status === 'match' ? "text-emerald-500" : 
                                                item.status === 'gap' ? "text-rose-500" : 
                                                item.status === 'warning' ? "text-amber-500" : "text-muted-foreground/60"
                                            )} />
                                            {item.label}
                                        </div>
                                        <Badge className={cn("text-[10px] font-medium h-5 px-2 rounded-full border-0 shadow-none capitalize", 
                                            item.status === 'match' ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400" : 
                                            item.status === 'gap' ? "bg-rose-50 text-rose-700 hover:bg-rose-50 dark:bg-rose-950/20 dark:text-rose-400" : 
                                            item.status === 'warning' ? "bg-amber-50 text-amber-700 hover:bg-amber-50 dark:bg-amber-950/20 dark:text-amber-400" : "bg-slate-50 text-slate-600 hover:bg-slate-50 dark:bg-slate-900/20 dark:text-slate-400")}>
                                            {item.status === 'match' ? "match" : 
                                                item.status === 'gap' ? "gap" : 
                                                item.status === 'warning' ? "warning" : "N/A"}
                                        </Badge>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div 
                                            className={cn("h-full transition-all duration-1000", 
                                                item.status === 'match' ? "bg-emerald-500" : 
                                                item.status === 'gap' ? "bg-rose-500" : 
                                                item.status === 'warning' ? "bg-amber-500" : "bg-muted-foreground/20")}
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

            <div className="pt-6 flex justify-center border-t border-border/60">
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="text-xs font-medium text-muted-foreground hover:text-foreground">
                            How are these scores calculated?
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-2xl bg-card border border-border rounded-2xl p-0 overflow-hidden">
                        <div className="p-6 space-y-6">
                            <div className="space-y-1">
                                <h3 className="text-lg font-semibold flex items-center gap-2 text-foreground">
                                    <Sparkles className="text-blue-600 dark:text-blue-400" />
                                    Vetting Intelligence Calculation
                                </h3>
                                <p className="text-xs text-muted-foreground">How we verify and rank candidate backgrounds.</p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div className="bg-accent/40 dark:bg-slate-900/40 p-4 rounded-xl border border-border/50">
                                        <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">Match Strength (100%)</h4>
                                        <ul className="space-y-2.5">
                                            <li className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                                                <span>Sector Context</span>
                                                <span className="font-semibold text-foreground">20%</span>
                                            </li>
                                            <li className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                                                <span>Education</span>
                                                <span className="font-semibold text-foreground">25%</span>
                                            </li>
                                            <li className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                                                <span>Skills Match</span>
                                                <span className="font-semibold text-foreground">25%</span>
                                            </li>
                                            <li className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                                                <span>Experience</span>
                                                <span className="font-semibold text-foreground">20%</span>
                                            </li>
                                            <li className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                                                <span>Logistics & Fit</span>
                                                <span className="font-semibold text-foreground">10%</span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="bg-accent/40 dark:bg-slate-900/40 p-4 rounded-xl border border-border/50">
                                        <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">System Confidence</h4>
                                        <ul className="space-y-2.5">
                                            <li className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                                                <span>Profile Bio</span>
                                                <span className="font-semibold text-foreground">+25%</span>
                                            </li>
                                            <li className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                                                <span>Skills Listed</span>
                                                <span className="font-semibold text-foreground">+25%</span>
                                            </li>
                                            <li className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                                                <span>Work History</span>
                                                <span className="font-semibold text-foreground">+25%</span>
                                            </li>
                                            <li className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                                                <span>Education</span>
                                                <span className="font-semibold text-foreground">+25%</span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <DialogTrigger asChild>
                                    <Button variant="outline" className="rounded-full font-medium h-9">
                                        Close
                                    </Button>
                                </DialogTrigger>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
};
