import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Loader2, Briefcase, User, GraduationCap, Award, CheckCircle2, AlertCircle, Info } from "lucide-react";
import ModernTemplate from "@/components/resume-templates/ModernTemplate";
import MinimalTemplate from "@/components/resume-templates/MinimalTemplate";
import { Badge } from "@/components/ui/badge";

const ApplicationReportPrint = () => {
    const { id } = useParams();
    const [application, setApplication] = useState<any>(null);
    const [matchBreakdown, setMatchBreakdown] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get(`/applications/${id}`);
                // Set document title BEFORE ending loading
                const candidateName = response.data.application?.applicant?.name || "Candidate";
                const safeName = candidateName.replace(/[^a-z0-9]/gi, '_');
                document.title = `Evaluation_${safeName}`;

                setApplication(response.data.application);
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
                <span className="ml-2 font-medium">Preparing report for print...</span>
            </div>
        );
    }

    if (!application) return <div>Application not found.</div>;

    const applicant = application.applicant;
    const job = application.job;
    const reasoning = matchBreakdown?.reasoning || null;
    const narrative = typeof reasoning === 'object' ? (reasoning?.narrative || 'Analysis not available.') : (reasoning || 'Analysis not available.');

    return (
        <div className="bg-white min-h-screen text-slate-900 print:p-0">
            {/* PAGE 1: Evaluation Intelligence */}
            <div className="print-page w-[210mm] mx-auto bg-white p-[15mm] relative overflow-hidden" style={{ minHeight: '297mm' }}>
                {/* Header */}
                <div className="flex justify-between items-start border-b-4 border-slate-900 pb-6 mb-8">
                    <div>
                        <h1 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Evaluation Report</h1>
                        <p className="text-slate-600 font-bold uppercase tracking-widest text-xs mt-1">A27 Unified Hub • Recruitment Intelligence</p>
                    </div>
                    <div className="text-right">
                        <div className="text-xs font-black uppercase text-slate-400">Generated On</div>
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
                        <p className="text-slate-600 font-bold flex items-center gap-2">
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
                        <CheckCircle2 className="h-5 w-5 text-slate-900" />
                        <h3 className="text-lg font-black uppercase tracking-tight">Executive AI Summary</h3>
                    </div>
                    
                    {/* Confidence Note */}
                    <div className="bg-blue-50 border-l-4 border-blue-600 p-3 mb-4 rounded-r-md">
                        <div className="flex items-start gap-2">
                            <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                            <p className="text-xs text-blue-900 leading-relaxed font-medium">
                                <strong>Data Confidence Note:</strong> This summary is based on the information provided in the candidate's profile. 
                                A higher confidence score means the candidate provided more detail (Bio, Experience, etc.), resulting in a more accurate AI assessment.
                            </p>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-6 border border-slate-200">
                        <p className="text-sm text-slate-800 leading-relaxed font-medium italic">
                            "{narrative}"
                        </p>
                    </div>
                </div>

                {/* Alignment Scorecard */}
                <div className="grid grid-cols-2 gap-8 mb-8">
                    <div>
                        <div className="flex items-center gap-2 mb-4 border-b border-slate-200 pb-2">
                            <GraduationCap className="h-4 w-4 text-slate-900" />
                            <h4 className="text-xs font-black uppercase tracking-widest text-slate-900">Educational Match</h4>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <span className="text-[10px] font-black uppercase text-slate-500">Alignment Score</span>
                                <span className="text-sm font-black text-slate-900">{matchBreakdown?.education?.score}/{matchBreakdown?.education?.max}</span>
                            </div>
                            <div className="h-1 bg-slate-200 w-full">
                                <div className="h-full bg-slate-900" style={{ width: `${(matchBreakdown?.education?.score / matchBreakdown?.education?.max) * 100}%` }}></div>
                            </div>
                            <p className="text-xs text-slate-600 font-bold">{matchBreakdown?.education?.summary}</p>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center gap-2 mb-4 border-b border-slate-200 pb-2">
                            <Briefcase className="h-4 w-4 text-slate-900" />
                            <h4 className="text-xs font-black uppercase tracking-widest text-slate-900">Experience Match</h4>
                        </div>
                         <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <span className="text-[10px] font-black uppercase text-slate-500">Alignment Score</span>
                                <span className="text-sm font-black text-slate-900">{matchBreakdown?.experience?.score}/{matchBreakdown?.experience?.max}</span>
                            </div>
                            <div className="h-1 bg-slate-200 w-full">
                                <div className="h-full bg-slate-900" style={{ width: `${(matchBreakdown?.experience?.score / matchBreakdown?.experience?.max) * 100}%` }}></div>
                            </div>
                            <p className="text-xs text-slate-600 font-bold">{matchBreakdown?.experience?.summary}</p>
                        </div>
                    </div>
                </div>

                {/* Screening Response Snapshot */}
                <div className="mt-auto">
                    <div className="flex items-center gap-2 mb-4">
                        <Award className="h-5 w-5 text-slate-900" />
                        <h3 className="text-lg font-black uppercase tracking-tight">Screening Highlights</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="border border-slate-200 p-4">
                            <div className="text-[10px] font-black uppercase text-slate-500 mb-1">Expected Salary</div>
                            <div className="text-md font-bold text-slate-900">₦{Number(application.expected_salary || 0).toLocaleString()}</div>
                        </div>
                        <div className="border border-slate-200 p-4">
                            <div className="text-[10px] font-black uppercase text-slate-500 mb-1">Available From</div>
                            <div className="text-md font-bold text-slate-900">{application.available_from || 'Immediate'}</div>
                        </div>
                    </div>
                </div>

                {/* Page Number */}
                <div className="absolute bottom-10 left-0 w-full text-center text-[10px] font-black uppercase tracking-widest text-slate-300">
                    Page 1 of 2 • Evaluation Intelligence
                </div>
            </div>

            {/* PAGE BREAK (Force next content to new page in print) */}
            <div className="print:break-after-page page-break" style={{ pageBreakAfter: 'always' }}></div>

            {/* PAGE 2: Full Candidate CV */}
            <div className="print-page w-[210mm] mx-auto bg-white p-[15mm] relative overflow-hidden" style={{ minHeight: '297mm' }}>
                <div className="mb-6">
                    <h2 className="text-xl font-black uppercase border-b-2 border-slate-900 pb-2 mb-6">Candidate Digital CV</h2>
                </div>
                
                {application.resume ? (
                     <div className="transform scale-[0.95] origin-top">
                        <MinimalTemplate data={{
                             ...application.resume,
                            user: {
                                name: applicant?.name,
                                email: applicant?.email,
                                phone: applicant?.phone || application.resume_snapshot?.phone,
                                avatar: application.resume_snapshot?.avatar
                            }
                        }} />
                     </div>
                ) : (
                    <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed border-slate-200 text-slate-400">
                        <AlertCircle className="h-12 w-12 mb-4 opacity-20" />
                        <p className="font-bold text-sm">Detailed CV data not provided or attached.</p>
                    </div>
                )}

                 {/* Page Number */}
                 <div className="absolute bottom-10 left-0 w-full text-center text-[10px] font-black uppercase tracking-widest text-slate-300">
                    Page 2 of 2 • Full Candidate CV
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
