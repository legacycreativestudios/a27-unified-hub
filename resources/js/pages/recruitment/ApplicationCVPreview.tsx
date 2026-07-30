import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Loader2, Printer, LayoutTemplate, X, AlertCircle } from "lucide-react";
import MinimalTemplate from "@/components/resume-templates/MinimalTemplate";
import { useJobs, JobApplication } from "@/hooks/useJobs";
import { useAuth } from "@/contexts/AuthContext";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { MapPin, Mail, Phone, ExternalLink } from "lucide-react";
import axios from "axios";

const ApplicationCVPreview = () => {
    const { id } = useParams();
    const { user: currentUser } = useAuth();
    const isEmployer = currentUser?.account_type === 'company';
    const { getApplication } = useJobs();
    const [application, setApplication] = useState<JobApplication | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [template, setTemplate] = useState<'minimal'>('minimal');

    // Auto-scaling logic for mobile
    const [scale, setScale] = useState(1);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let isMounted = true;
        const fetchApplication = async () => {
            if (!id) return;
            
            setLoading(true);
            try {
                const data = await getApplication(Number(id));
                if (isMounted) {
                    if (data && data.application) {
                        const app = data.application;
                        if (!app.resume && !app.resume_snapshot) {
                            setError("This candidate did not provide a digital resume (no builder data found).");
                        }
                        setApplication(app);
                    } else {
                        setError("Application not found or you don't have permission to view it.");
                    }
                }
            } catch (err: any) {
                if (isMounted) {
                    console.error("Failed to fetch application resume", err);
                    setError(err.response?.data?.message || "Failed to load resume details.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchApplication();

        return () => {
            isMounted = false;
        };
    }, [id, getApplication]);

    useEffect(() => {
        const handleResize = () => {
            if (containerRef.current) {
                const parentWidth = containerRef.current.clientWidth;
                const checkWidth = 794; // Standard A4 width

                const newScale = parentWidth < checkWidth
                    ? (parentWidth - 48) / checkWidth
                    : 1;

                setScale(Math.max(0.3, newScale));
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [loading]);

    const handlePrint = async () => {
        try {
            const response = await axios.get(`/recruitment/pdf/applications/${id}/export`, {
                responseType: 'blob',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                }
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Application_${id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Failed to download PDF:', err);
        }
    };

    if (loading) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-muted/20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (error || !application) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center p-6 bg-muted/20">
                <Alert variant="destructive" className="max-w-md">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error || "Could not load resume."}</AlertDescription>
                </Alert>
                <Button variant="outline" className="mt-4" onClick={() => window.close()}>
                    Close Window
                </Button>
            </div>
        );
    }

    // Use snapshot if available, otherwise live resume
    const resumeSource = application.resume_snapshot || application.resume;

    if (!resumeSource) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center p-6 bg-muted/20">
                <p className="text-muted-foreground mb-4">No digital resume content found for this application.</p>
                <Button variant="outline" onClick={() => window.close()}>
                    Close Window
                </Button>
            </div>
        );
    }

    const resumeData = {
        ...resumeSource,
        user: {
            ...application.applicant,
            phone: application.applicant?.profile?.phone,
            name: application.applicant?.name,
            email: application.applicant?.email,
            avatar: application.applicant?.avatar,
        },
        location: application.applicant?.profile?.city || application.applicant?.profile?.state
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
            <h1 className="text-2xl font-bold text-slate-900">Candidate CV</h1>
            <p className="text-slate-600 text-sm">
                Previewing CV for <strong>{application.applicant?.name}</strong>.
            </p>
        </div>
    );

    const sidebarControls = (
        <div className="space-y-8">
            {isEmployer && (
                <div className="bg-slate-50 border rounded-xl p-4 space-y-4">
                    <h3 className="font-semibold text-slate-900 border-b pb-2 flex items-center gap-2">
                        Contact Information
                    </h3>
                    <div className="space-y-3 text-sm">
                        <div className="flex items-center gap-2 text-slate-600">
                            <Mail className="h-4 w-4 text-primary" />
                            <a href={`mailto:${application.applicant?.email}`} className="hover:underline truncate">
                                {application.applicant?.email}
                            </a>
                        </div>
                        {application.applicant?.profile?.phone && (
                            <div className="flex items-center gap-2 text-slate-600">
                                <Phone className="h-4 w-4 text-primary" />
                                <a href={`tel:${application.applicant.profile.phone}`} className="hover:underline">
                                    {application.applicant.profile.phone}
                                </a>
                            </div>
                        )}
                        {(application.applicant?.profile?.city || application.applicant?.profile?.state) && (
                            <div className="flex items-center gap-2 text-slate-600">
                                <MapPin className="h-4 w-4 text-primary" />
                                <span>
                                    {[application.applicant.profile.city, application.applicant.profile.state].filter(Boolean).join(', ')}
                                </span>
                            </div>
                        )}
                    </div>
                    <Separator />
                    <Button variant="outline" size="sm" className="w-full text-xs" asChild>
                        <Link to={`/dashboard/recruitment/employer/applications/${application.id}`}>
                            <ExternalLink className="mr-2 h-3 w-3" /> View Application
                        </Link>
                    </Button>
                </div>
            )}

            <Button size="lg" className="w-full font-bold" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Print / Save PDF
            </Button>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row print:bg-white print:block" >
            {/* Desktop Sidebar */}
            <div className="hidden md:block w-80 bg-white border-r p-6 space-y-8 print:hidden flex-shrink-0 h-screen sticky top-0 overflow-y-auto">
                {sidebarHeader}
                {sidebarControls}
            </div>

            {/* Mobile Header */}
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
                    <MinimalTemplate data={resumeData} />
                </div>
            </div>

            {/* Mobile Controls */}
            <div className="md:hidden bg-white p-6 border-t print:hidden">
                {sidebarControls}
            </div>
        </div>
    );
};

export default ApplicationCVPreview;
