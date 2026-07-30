import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Loader2, Printer, LayoutTemplate, X } from "lucide-react";
import { Link } from "react-router-dom";
import ModernTemplate from "@/components/resume-templates/ModernTemplate";
import MinimalTemplate from "@/components/resume-templates/MinimalTemplate";

const ResumePreview = () => {
    const { user } = useAuth();
    const [resume, setResume] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [template, setTemplate] = useState<'modern' | 'minimal'>('modern');

    // Auto-scaling logic for mobile
    const [scale, setScale] = useState(1);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchResume = async () => {
            try {
                // Check for local draft first (Live Preview)
                const localDraft = localStorage.getItem('resume_preview_draft');
                if (localDraft) {
                    try {
                        const parsedDraft = JSON.parse(localDraft);
                        setResume(parsedDraft);
                        setLoading(false);
                        return; // Skip API fetch if draft exists
                    } catch (e) {
                        console.error("Failed to parse draft", e);
                    }
                }

                // Fallback to API Fetch
                const response = await axios.get('/resumes?is_primary=1');
                if (response.data && response.data.length > 0) {
                    setResume(response.data[0]);
                } else {
                    const allRes = await axios.get('/resumes');
                    if (allRes.data && allRes.data.length > 0) {
                        setResume(allRes.data[0]);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch resume", error);
            } finally {
                setLoading(false);
            }
        };

        fetchResume();
    }, []);

    useEffect(() => {
        const handleResize = () => {
            if (containerRef.current) {
                const parentWidth = containerRef.current.clientWidth;
                // Standard A4 width in pixels (210mm * 96dpi / 25.4) ~= 794px
                const checkWidth = 794;

                // Only scale down, never up
                // Subtract 48px for padding (extra safety margin)
                const newScale = parentWidth < checkWidth
                    ? (parentWidth - 48) / checkWidth
                    : 1;

                setScale(Math.max(0.3, newScale));
            }
        };

        handleResize(); // Initial calculation
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handlePrint = async () => {
        try {
            const response = await axios.get(`/recruitment/pdf/cv?template=${template}`, {
                responseType: 'blob',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                }
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'Resume.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Failed to download PDF:', error);
            // Fallback or show toast
        }
    };

    if (loading) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-muted/20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!resume) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center gap-4 bg-muted/20">
                <p>No resume found.</p>
                <Button asChild>
                    <Link to="/dashboard/profile?tab=resume">Create Resume</Link>
                </Button>
            </div>
        );
    }

    const resumeData = {
        ...resume,
        user: {
            ...user,
            phone: (user as any)?.profile?.phone || (user as any)?.phone,
            avatar: (user as any)?.profile?.avatar || (user as any)?.avatar,
            // Ensure we keep name and email from the base user object
            name: user?.name,
            email: user?.email,
        },
        location: (user as any)?.profile?.city || (user as any)?.profile?.state || (user as any)?.profile?.location // Fallback locations
    };

    const sidebarHeader = (
        <div className="space-y-4">
            <button
                className="flex items-center gap-2 text-slate-800 hover:text-red-600 hover:bg-red-50 px-3 py-2 -ml-3 rounded-md transition-colors font-semibold"
                onClick={() => window.close()}
            >
                <X className="h-4 w-4" />
                Close Preview
            </button>
            <h1 className="text-2xl font-bold text-slate-900">Preview & Download</h1>
            <p className="text-slate-600 text-sm">
                Select a template and download your CV as a PDF.
            </p>
        </div>
    );

    const sidebarControls = (
        <div className="space-y-8">
            <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2 text-slate-900">
                    <LayoutTemplate className="h-4 w-4" />
                    Select Template
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
                    <div
                        className={`cursor-pointer border-2 rounded-lg p-3 hover:border-gold transition-colors ${template === 'modern' ? 'border-gold bg-gold/5' : 'border-slate-200 bg-white'}`}
                        onClick={() => setTemplate('modern')}
                    >
                        <div className="h-20 bg-slate-900 w-full mb-2 rounded flex border border-slate-100">
                            <div className="w-1/3 h-full bg-slate-800 border-r border-slate-700"></div>
                        </div>
                        <span className={`font-medium text-sm ${template === 'modern' ? 'text-slate-900' : 'text-slate-600'}`}>Modern Dark</span>
                    </div>
                    <div
                        className={`cursor-pointer border-2 rounded-lg p-3 hover:border-gold transition-colors ${template === 'minimal' ? 'border-gold bg-gold/5' : 'border-slate-200 bg-white'}`}
                        onClick={() => setTemplate('minimal')}
                    >
                        <div className="h-20 bg-white border w-full mb-2 rounded flex flex-col p-1 gap-1 border-slate-100">
                            <div className="w-full h-2 bg-slate-200 mb-1"></div>
                            <div className="w-3/4 h-1 bg-slate-100"></div>
                            <div className="w-full h-1 bg-slate-100"></div>
                        </div>
                        <span className={`font-medium text-sm ${template === 'minimal' ? 'text-slate-900' : 'text-slate-600'}`}>Clean Minimal</span>
                    </div>
                </div>
            </div>

            <Button size="lg" className="w-full font-bold" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Download PDF
            </Button>

            <div className="bg-yellow-50 text-yellow-800 text-xs p-4 rounded border border-yellow-200">
                <strong>Tip:</strong> In the print dialog, ensure "Background graphics" is checked for the best result.
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row print:bg-white print:block" >
            {/* Desktop Sidebar (Hidden on Mobile) */}
            <div className="hidden md:block w-80 bg-white border-r p-6 space-y-8 print:hidden flex-shrink-0 h-screen sticky top-0 overflow-y-auto">
                {sidebarHeader}
                {sidebarControls}
            </div>

            {/* Mobile Header (Hidden on Desktop) */}
            <div className="md:hidden bg-white p-6 border-b print:hidden">
                {sidebarHeader}
            </div>

            {/* Preview Area */}
            <div className="flex-1 bg-white p-4 md:p-8 overflow-y-auto overflow-x-hidden print:p-0 print:overflow-visible text-center md:text-left" ref={containerRef}>
                <div
                    className="inline-block bg-white print:shadow-none print:w-full print:max-w-none print:min-h-0 print:transform-none origin-top-left"
                    style={{
                        width: '210mm',
                        minHeight: '297mm',
                        transform: `scale(${scale})`,
                        marginBottom: `-${(1 - scale) * 297}mm`
                    }}
                >
                    {template === 'modern' ? (
                        <ModernTemplate data={resumeData} />
                    ) : (
                        <MinimalTemplate data={resumeData} />
                    )}
                </div>
            </div>

            {/* Mobile Controls (Hidden on Desktop) */}
            <div className="md:hidden bg-white p-6 border-t print:hidden">
                {sidebarControls}
            </div>
        </div>
    );
};

export default ResumePreview;
