import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Loader2, Briefcase, GraduationCap, Award, CheckCircle2, AlertCircle, Info, Sparkles, Wallet, Clock } from "lucide-react";
import MinimalTemplate from "@/components/resume-templates/MinimalTemplate";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

const ApplicationReportPrint = () => {
    const { id } = useParams();
    const [application, setApplication] = useState<any>(null);
    const [matchBreakdown, setMatchBreakdown] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get(`/applications/${id}`);
                const appData = response.data.application;
                
                // Set document title BEFORE ending loading
                const candidateName = appData?.applicant?.name || "Candidate";
                const safeName = candidateName.replace(/[^a-z0-9]/gi, '_');
                document.title = `Evaluation_${safeName}`;

                setApplication(appData);
                setMatchBreakdown(response.data.match_breakdown);
                setLoading(false);
                
                // Extra delay to ensure browser registers title change for the Print Dialog
                setTimeout(() => {
                    window.print();
                }, 1200);
            } catch (error) {
                console.error("Failed to fetch application data", error);
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    if (loading) {
        return (
            <div className="h-screen w-full flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-2 font-medium">Preparing comprehensive report...</span>
            </div>
        );
    }

    if (!application) return <div>Application not found.</div>;

    const applicant = application.applicant;
    const job = application.job;
    const reasoning = matchBreakdown?.reasoning || null;
    const narrative = typeof reasoning === 'object' ? (reasoning?.narrative || 'Analysis not available.') : (reasoning || 'Analysis not available.');
    const tiered = typeof reasoning === 'object' ? reasoning?.tiered : null;

    const getConfidenceStatus = (score: number) => {
        if (score >= 100) return { label: "Fully Analyzed", color: "text-emerald-600", bg: "bg-emerald-50", missing: [] };
        if (score >= 80) return { label: "High Confidence", color: "text-emerald-600", bg: "bg-emerald-50", missing: [] };
        if (score >= 60) return { label: "Partial Profile", color: "text-amber-600", bg: "bg-amber-50", missing: matchBreakdown?.confidence_details?.missing || [] };
        return { label: "Sparse Data", color: "text-rose-500", bg: "bg-rose-50", missing: matchBreakdown?.confidence_details?.missing || [] };
    };

    const confStatus = getConfidenceStatus(Math.round(application.confidence || 0));

    return (
        <div className="bg-white min-h-screen text-slate-900 print:p-0">
            {/* PAGE 1: Evaluation Intelligence */}
            <div className="print-page w-[210mm] mx-auto bg-white p-[15mm] relative overflow-hidden" style={{ minHeight: '297mm' }}>
                {/* Header */}
                <div className="flex justify-between items-start border-b-4 border-slate-900 pb-6 mb-8">
                    <div>
                        <h1 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Evaluation Report</h1>
                        <p className="text-slate-600 font-bold uppercase tracking-widest text-[10px] mt-1">A27 Unified Hub • Recruitment Intelligence System</p>
                    </div>
                    <div className="text-right">
                        <div className="text-[10px] font-black uppercase text-slate-400">Generated On</div>
                        <div className="text-sm font-bold text-slate-900">{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
                    </div>
                </div>

                {/* Candidate Overview Card */}
                <div className="bg-slate-50 border-2 border-slate-900 p-6 rounded-none mb-8 flex justify-between items-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-2 h-full bg-slate-900"></div>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h2 className="text-2xl font-black text-slate-900">{applicant?.name}</h2>
                            <Badge className="bg-slate-900 text-white rounded-none font-black px-2 py-0">#{application.id}</Badge>
                        </div>
                        <p className="text-sm text-slate-600 font-bold flex items-center gap-2">
                             Applying for: <span className="text-slate-900">{job?.title}</span>
                        </p>
                    </div>
                    <div className="flex gap-8">
                         <div className="text-center">
                            <div className="text-[10px] font-black uppercase text-slate-500 mb-1">Overall Fit</div>
                            <div className="text-3xl font-black text-slate-900">{application.match_score || 0}%</div>
                        </div>
                        <div className="text-center">
                            <div className="text-[10px] font-black uppercase text-slate-500 mb-1">Confidence</div>
                            <div className="text-3xl font-black text-slate-900">{application.confidence || 0}%</div>
                        </div>
                    </div>
                </div>

                {/* AI Executive Summary */}
                <div className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="h-5 w-5 text-slate-900" />
                        <h3 className="text-lg font-black uppercase tracking-tight">Executive AI Summary</h3>
                    </div>
                    
                    {/* Data Integrity / Confidence Note */}
                    <div className={`p-4 mb-4 border-l-4 ${confStatus.bg} ${confStatus.color.replace('text', 'border')} flex flex-col gap-1`}>
                        <div className="flex items-center gap-2">
                            <Info className={`h-4 w-4 ${confStatus.color}`} />
                            <span className={`text-[10px] font-black uppercase tracking-widest ${confStatus.color}`}>{confStatus.label} Assessment</span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed font-medium">
                            {application.confidence < 100 ? (
                                <>
                                    Intelligence is based on a partial data set. 
                                    {confStatus.missing.length > 0 && (
                                        <span> Missing: {confStatus.missing.join(', ')}. </span>
                                    )}
                                    We recommend a more detailed manual CV review to verify background nuances.
                                </>
                            ) : (
                                "Assessment is based on a comprehensive profile. High accuracy for hiring decisions."
                            )}
                        </p>
                    </div>

                    <div className="bg-slate-50 p-6 border border-slate-200">
                        <p className="text-sm text-slate-800 leading-relaxed font-bold italic">
                            "{narrative}"
                        </p>
                        {tiered && (
                            <div className="mt-4 pt-4 border-t border-slate-200 text-xs text-slate-600 leading-relaxed whitespace-pre-wrap font-medium">
                                {tiered}
                            </div>
                        )}
                    </div>
                </div>

                {/* Alignment Scores */}
                <div className="grid grid-cols-2 gap-8 mb-8">
                    <div className="space-y-4">
                         <div className="flex items-center gap-2 mb-2 border-b border-slate-200 pb-2">
                            <GraduationCap className="h-4 w-4 text-slate-900" />
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900">Education Check</h4>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between items-end">
                                <span className="text-[10px] font-black uppercase text-slate-500">Degree Alignment</span>
                                <span className="text-xs font-black text-slate-900">{matchBreakdown?.education?.score}/{matchBreakdown?.education?.max}</span>
                            </div>
                            <div className="h-1.5 bg-slate-100 w-full overflow-hidden">
                                <div className="h-full bg-slate-900" style={{ width: `${(matchBreakdown?.education?.score / matchBreakdown?.education?.max) * 100}%` }}></div>
                            </div>
                            <p className="text-[11px] text-slate-600 font-bold leading-relaxed">{matchBreakdown?.education?.summary}</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-2 border-b border-slate-200 pb-2">
                            <Briefcase className="h-4 w-4 text-slate-900" />
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900">Experience Alignment</h4>
                        </div>
                         <div className="space-y-3">
                            <div className="flex justify-between items-end">
                                <span className="text-[10px] font-black uppercase text-slate-500">History Fit</span>
                                <span className="text-xs font-black text-slate-900">{matchBreakdown?.experience?.score}/{matchBreakdown?.experience?.max}</span>
                            </div>
                            <div className="h-1.5 bg-slate-100 w-full overflow-hidden">
                                <div className="h-full bg-slate-900" style={{ width: `${(matchBreakdown?.experience?.score / matchBreakdown?.experience?.max) * 100}%` }}></div>
                            </div>
                            <p className="text-[11px] text-slate-600 font-bold leading-relaxed">{matchBreakdown?.experience?.summary}</p>
                        </div>
                    </div>
                </div>

                {/* Logistics Snapshot */}
                <div className="mt-auto">
                    <div className="flex items-center gap-2 mb-4">
                        <Award className="h-5 w-5 text-slate-900" />
                        <h3 className="text-lg font-black uppercase tracking-tight">Vetting Snapshot</h3>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="border border-slate-200 p-4">
                            <div className="text-[10px] font-black uppercase text-slate-500 mb-1">Expected Salary</div>
                            <div className="text-md font-bold text-slate-900">₦{Number(application.expected_salary || 0).toLocaleString()}</div>
                        </div>
                        <div className="border border-slate-200 p-4">
                            <div className="text-[10px] font-black uppercase text-slate-500 mb-1">Available From</div>
                            <div className="text-md font-bold text-slate-900">{application.available_from || 'Immediate'}</div>
                        </div>
                        <div className="border border-slate-200 p-4">
                            <div className="text-[10px] font-black uppercase text-slate-500 mb-1">Status</div>
                            <div className="text-md font-bold text-slate-900 uppercase tracking-tighter">{application.status}</div>
                        </div>
                    </div>
                </div>

                {/* Page Number */}
                <div className="absolute bottom-10 left-0 w-full text-center text-[10px] font-black uppercase tracking-widest text-slate-300">
                    Page 1 • Evaluation Intelligence
                </div>
            </div>

            {/* PAGE BREAK */}
            <div className="print:break-after-page page-break" style={{ pageBreakAfter: 'always' }}></div>

            {/* PAGE 2: Skills & Screening Intelligence */}
            <div className="print-page w-[210mm] mx-auto bg-white p-[15mm] relative overflow-hidden" style={{ minHeight: '297mm' }}>
                <h2 className="text-xl font-black uppercase border-b-2 border-slate-900 pb-2 mb-8">Deep Dive Analysis</h2>

                {/* Detailed Skills Alignment */}
                <div className="mb-10">
                    <div className="flex items-center gap-2 mb-6">
                        <Award className="h-5 w-5 text-slate-900" />
                        <h3 className="text-lg font-black uppercase tracking-tight">Skill & Quality Checklist</h3>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                         {/* Must Have Matches */}
                         {matchBreakdown?.skills?.must_have?.matched?.length > 0 && (
                            <div className="space-y-3">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">Matched Must-Haves</p>
                                <div className="flex flex-wrap gap-2">
                                    {matchBreakdown.skills.must_have.matched.map((s: string, i: number) => (
                                        <Badge key={i} variant="outline" className="text-xs font-bold px-3 py-1 bg-emerald-50 text-emerald-700 border-emerald-100 flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 bg-emerald-500 rounded-full" /> {s}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Critical Gaps */}
                        {matchBreakdown?.skills?.must_have?.missing?.length > 0 && (
                            <div className="space-y-3">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-600">Critical Gaps (Missing)</p>
                                <div className="flex flex-wrap gap-2">
                                    {matchBreakdown.skills.must_have.missing.map((s: string, i: number) => (
                                        <Badge key={i} variant="outline" className="text-xs font-bold px-3 py-1 bg-rose-50 text-rose-700 border-rose-100 flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 bg-rose-500 rounded-full" /> {s}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Preferences / Nice to Haves */}
                        {(matchBreakdown?.skills?.nice_to_have?.matched?.length > 0 || matchBreakdown?.skills?.nice_to_have?.missing?.length > 0) && (
                            <div className="grid grid-cols-2 gap-8 pt-4 border-t border-slate-100">
                                {matchBreakdown.skills.nice_to_have.matched?.length > 0 && (
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Preferred Matches</p>
                                        <div className="flex flex-wrap gap-2">
                                            {matchBreakdown.skills.nice_to_have.matched.map((s: string, i: number) => (
                                                <span key={i} className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                                                    • {s}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {matchBreakdown.skills.nice_to_have.missing?.length > 0 && (
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Preferred Gaps</p>
                                        <div className="flex flex-wrap gap-2">
                                            {matchBreakdown.skills.nice_to_have.missing.map((s: string, i: number) => (
                                                <span key={i} className="text-[11px] font-bold text-slate-400 italic">
                                                    {s}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Vetting Answers */}
                <div className="mb-10">
                    <div className="flex items-center gap-2 mb-6">
                        <CheckCircle2 className="h-5 w-5 text-slate-900" />
                        <h3 className="text-lg font-black uppercase tracking-tight">Screening Logistics</h3>
                    </div>
                    <div className="space-y-6">
                        {application.screening_answers?.map((ans: any, idx: number) => (
                            <div key={idx} className="space-y-1">
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-tight">{ans.question}</p>
                                <p className="text-xs font-bold text-slate-800 leading-relaxed pl-4 border-l-2 border-slate-100 italic">
                                    "{ans.answer}"
                                </p>
                            </div>
                        )) || <p className="text-xs text-slate-400 italic">No vetting questions answered.</p>}
                    </div>
                </div>

                {/* Interview & Offer Details (Conditional) */}
                {(application.interview || (application.status === 'offered' || application.status === 'hired')) && (
                    <div className="mt-10 pt-10 border-t border-slate-200 grid grid-cols-2 gap-10">
                        {application.interview && (
                            <div>
                                <div className="flex items-center gap-2 mb-4">
                                    <Clock className="h-4 w-4 text-slate-900" />
                                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-900">Interview Snapshot</h4>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold p-2 bg-slate-50">
                                        <span className="text-slate-500">Scheduled At</span>
                                        <span>{format(new Date(application.interview.scheduled_at), 'MMM d, p')}</span>
                                    </div>
                                    <div className="flex justify-between text-xs font-bold p-2">
                                        <span className="text-slate-500">Format</span>
                                        <span className="uppercase tracking-tighter">{application.interview.type}</span>
                                    </div>
                                    {application.interview.feedback?.rating && (
                                        <div className="flex justify-between text-xs font-bold p-2 bg-emerald-50 text-emerald-700">
                                            <span>Scorecard Rating</span>
                                            <span>{application.interview.feedback.rating}/5</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {(application.offered_salary || application.status === 'hired') && (
                            <div>
                                <div className="flex items-center gap-2 mb-4">
                                    <Wallet className="h-4 w-4 text-slate-900" />
                                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-900">Offer Terms</h4>
                                </div>
                                <div className="space-y-2">
                                    <div className="p-3 bg-slate-900 text-white flex flex-col gap-1">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Monthly Salary Offer</span>
                                        <span className="text-lg font-black tracking-tight">₦{Number(application.offered_salary).toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between text-[11px] font-bold p-2 border border-slate-100">
                                        <span className="text-slate-500 uppercase">Service Commission</span>
                                        <span>₦{Number(application.commission_amount || 0).toLocaleString()}</span>
                                    </div>
                                    <div className="text-[10px] font-black uppercase text-center mt-2 text-slate-400">
                                        {application.accepted_at ? `Signed on ${format(new Date(application.accepted_at), 'MMM d, yyyy')}` : 'Awaiting Final Signature'}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Page Number */}
                <div className="absolute bottom-10 left-0 w-full text-center text-[10px] font-black uppercase tracking-widest text-slate-300">
                    Page 2 • Vetting & Logistics Intelligence
                </div>
            </div>

            {/* PAGE BREAK */}
            <div className="print:break-after-page page-break" style={{ pageBreakAfter: 'always' }}></div>

            {/* PAGE 3+: Full Candidate CV */}
            <div className="print-page w-[210mm] mx-auto bg-white p-[15mm] relative overflow-hidden" style={{ minHeight: '297mm' }}>
                <div className="mb-6">
                    <h2 className="text-xl font-black uppercase border-b-2 border-slate-900 pb-2 mb-6">Candidate Comprehensive Profile</h2>
                </div>
                
                {application.resume || application.resume_snapshot ? (
                     <div className="transform scale-[0.98] origin-top">
                        <MinimalTemplate data={{
                             ...(application.resume || application.resume_snapshot),
                            user: {
                                name: applicant?.name,
                                email: applicant?.email,
                                phone: applicant?.phone || application.resume_snapshot?.phone,
                                avatar: application.resume_snapshot?.avatar || applicant?.avatar
                            }
                        }} />
                     </div>
                ) : (
                    <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed border-slate-200 text-slate-400">
                        <AlertCircle className="h-12 w-12 mb-4 opacity-20" />
                        <p className="font-bold text-sm">Detailed profile data not provided by candidate.</p>
                    </div>
                )}

                 {/* Page Number */}
                 <div className="absolute bottom-10 left-0 w-full text-center text-[10px] font-black uppercase tracking-widest text-slate-300">
                    Page 3 • Full Candidate Background
                </div>
            </div>

            <style>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 0;
                    }
                    body {
                        background: white;
                        -webkit-print-color-adjust: exact;
                    }
                    .print-page {
                        box-shadow: none !important;
                        margin: 0 !important;
                        border: none !important;
                        page-break-after: always;
                    }
                    .page-break {
                        display: block;
                        height: 0;
                        page-break-after: always;
                    }
                }
                .print-page {
                    box-shadow: 0 0 40px rgba(0,0,0,0.1);
                    margin-bottom: 2rem;
                }
            `}</style>
        </div>
    );
};

export default ApplicationReportPrint;
