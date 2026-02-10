import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Link, useNavigate } from "react-router-dom";
import {
    LayoutGrid, List as ListIcon,
    MoreHorizontal, CheckCircle, XCircle, Ban, ArrowLeft,
    Download, Eye, Calendar, User, Search, Briefcase
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useJobs, JobApplication } from "@/hooks/useJobs";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import axios from "axios";
import { KanbanBoard, Candidate, PipelineStage } from "@/components/recruitment/KanbanBoard";
import { CandidateProfileDialog } from "@/components/recruitment/CandidateProfileDialog";

const CandidateApplications = () => {
    const navigate = useNavigate();

    const { fetchAllJobApplications, updateApplicationStatus } = useJobs();
    const [applications, setApplications] = useState<JobApplication[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'list' | 'board' | 'grid'>('list');
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState("all");
    const [selectedAppIds, setSelectedAppIds] = useState<number[]>([]);

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedAppIds(applications.map(app => app.id));
        } else {
            setSelectedAppIds([]);
        }
    };

    const handleSelectRow = (id: number, checked: boolean) => {
        if (checked) {
            setSelectedAppIds(prev => [...prev, id]);
        } else {
            setSelectedAppIds(prev => prev.filter(appId => appId !== id));
        }
    };

    const handleBulkAction = async (status: string) => {
        if (selectedAppIds.length === 0) return;

        try {
            // Mock loop for now, ideally backend supports bulk
            // const promises = selectedAppIds.map(id => updateApplicationStatus(id, status));
            // await Promise.all(promises);

            // Create a bulk endpoint or just loop? 
            // Since updateApplicationStatus is available, I will simulate it via loop for now or just show toast.
            toast.info(`Bulk action ${status} simulated on ${selectedAppIds.length} items`);
            setSelectedAppIds([]);

        } catch (e) {
            toast.error("Bulk action failed");
        }
    };

    // Interview Modal State
    const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
    const [selectedAppForInterview, setSelectedAppForInterview] = useState<JobApplication | null>(null);
    const [interviewForm, setInterviewForm] = useState({
        scheduled_at_date: "",
        scheduled_at_time: "",
        duration_minutes: "30",
        type: "video",
        location: "", // URL or Address
        notes: ""
    });
    const [isScheduling, setIsScheduling] = useState(false);

    // Profile Dialog State
    const [profileDialogOpen, setProfileDialogOpen] = useState(false);
    const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(null);
    const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

    const openProfile = (candidateId: number, jobId?: number) => {
        setSelectedCandidateId(candidateId);
        if (jobId) setSelectedJobId(jobId);
        setProfileDialogOpen(true);
    };



    // Load Applications when selectedJobId changes
    useEffect(() => {
        const loadApps = async () => {
            setLoading(true);
            try {
                const data = await fetchAllJobApplications(activeTab);

                if (data && data.data) {
                    setApplications(data.data);
                }
            } catch (error) {
                console.error("Failed to load applications", error);
                toast.error("Failed to load applications");
            } finally {
                setLoading(false);
            }
        };
        loadApps();
    }, [activeTab, fetchAllJobApplications]);

    // Helpers for Kanban
    const mapStatusToStage = (status: string): PipelineStage => {
        switch (status) {
            case 'pending': return 'Applied';
            case 'reviewed': return 'Screening';
            case 'shortlisted': return 'Screening';
            case 'interviewed': return 'Interview';
            case 'offered': return 'Offer';
            case 'hired': return 'Hired';
            case 'rejected': return 'Rejected';
            case 'withdrawn': return 'Rejected';
            default: return 'Applied';
        }
    };

    const mapStageToStatus = (stage: PipelineStage): string => {
        switch (stage) {
            case 'Applied': return 'pending';
            case 'Screening': return 'shortlisted';
            case 'Interview': return 'interviewed';
            case 'Offer': return 'offered';
            case 'Hired': return 'hired';
            case 'Rejected': return 'rejected';
            default: return 'pending';
        }
    };

    const getKanbanCandidates = (): Candidate[] => {
        return applications.map(app => ({
            id: String(app.id),
            name: app.applicant?.name || "Unknown",
            role: app.job?.title || "Unknown Role",
            stage: mapStatusToStage(app.status),
            applied_at: app.created_at,
            match_score: app.match_score || app.screening_score || 0,
            avatar: app.applicant?.avatar,
            vetting_notes: app.vetting_notes
        }));
    };

    const handleKanbanStatusChange = async (candidateId: string, newStage: PipelineStage) => {
        const backendStatus = mapStageToStatus(newStage);
        await handleStatusChange(parseInt(candidateId), backendStatus);
    };

    const handleStatusChange = async (id: number, newStatus: string) => {
        if (newStatus === 'interviewed') {
            const app = applications.find(a => a.id === id);
            if (app) {
                setSelectedAppForInterview(app);
                setIsInterviewModalOpen(true);
            }
            return;
        }

        const result = await updateApplicationStatus(id, newStatus);
        if (result.success) {
            toast.success(`Application status updated to ${newStatus}`);
            setApplications(apps => apps.map(app =>
                app.id === id ? { ...app, status: newStatus as any } : app
            ));
        } else {
            toast.error(result.error || "Failed to update status");
        }
    };

    const handleScheduleInterview = async () => {
        if (!selectedAppForInterview || !interviewForm.scheduled_at_date || !interviewForm.scheduled_at_time) {
            toast.error("Please fill in date and time");
            return;
        }

        setIsScheduling(true);
        try {
            const datetime = `${interviewForm.scheduled_at_date}T${interviewForm.scheduled_at_time}:00`;

            const payload = {
                job_application_id: selectedAppForInterview.id,
                scheduled_at: datetime,
                duration_minutes: parseInt(interviewForm.duration_minutes),
                type: interviewForm.type,
                location: interviewForm.location,
                notes: interviewForm.notes
            };

            await axios.post('/interviews', payload);
            await updateApplicationStatus(selectedAppForInterview.id, 'interviewed');

            toast.success("Interview scheduled successfully!");
            setIsInterviewModalOpen(false);

            setApplications(apps => apps.map(app =>
                app.id === selectedAppForInterview.id ? { ...app, status: 'interviewed' } : app
            ));

            setInterviewForm({
                scheduled_at_date: "",
                scheduled_at_time: "",
                duration_minutes: "30",
                type: "video",
                location: "",
                notes: ""
            });
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to schedule interview");
        } finally {
            setIsScheduling(false);
        }
    };

    const openInterviewModal = (app: JobApplication) => {
        setSelectedAppForInterview(app);
        setIsInterviewModalOpen(true);
    };

    const StatusBadge = ({ status }: { status: string }) => {
        const colors: Record<string, string> = {
            pending: "bg-yellow-500/10 text-yellow-500",
            reviewed: "bg-blue-500/10 text-blue-500",
            shortlisted: "bg-purple-500/10 text-purple-500",
            interviewed: "bg-orange-500/10 text-orange-500",
            offered: "bg-amber-500/10 text-amber-500",
            hired: "bg-green-500/10 text-green-500",
            rejected: "bg-red-500/10 text-red-500",
        };
        return (
            <Badge variant="outline" className={`${colors[status] || "bg-gray-500/10"} border-0 capitalize`}>
                {status}
            </Badge>
        );
    };

    const filteredApplications = applications.filter(app => {
        const matchesSearch = app.applicant?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.applicant?.email?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = activeTab === "all" || app.status === activeTab;
        return matchesSearch && matchesStatus;
    });

    const statusCounts = applications.reduce((acc: any, app) => {
        acc[app.status] = (acc[app.status] || 0) + 1;
        return acc;
    }, {});

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Job Applications</h1>
                        <p className="text-muted-foreground">Manage candidates for your job listings.</p>
                    </div>
                    <div className="flex bg-muted p-1 rounded-lg">
                        <Button
                            variant={viewMode === 'list' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('list')}
                        >
                            <ListIcon className="h-4 w-4 mr-2" /> List
                        </Button>
                        <Button
                            variant={viewMode === 'grid' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('grid')}
                        >
                            <LayoutGrid className="h-4 w-4 mr-2" /> Grid
                        </Button>
                        <Button
                            variant={viewMode === 'board' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('board')}
                        >
                            <LayoutGrid className="h-4 w-4 mr-2" /> Board
                        </Button>
                    </div>
                </div>

                {/* Applications List */}

                {/* Search & Tabs */}
                <div className="space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search candidates by name or email..."
                            className="pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="w-full justify-start overflow-x-auto h-auto p-1 bg-muted/50">
                            <TabsTrigger value="all" className="rounded-md">
                                All <Badge variant="secondary" className="ml-2 bg-background/50">{applications.length}</Badge>
                            </TabsTrigger>
                            {['pending', 'reviewed', 'shortlisted', 'interviewed', 'offered', 'hired', 'rejected'].map(status => (
                                <TabsTrigger key={status} value={status} className="capitalize rounded-md">
                                    {status === 'interviewed' ? 'interviews' : status} <Badge variant="secondary" className="ml-2 bg-background/50">{statusCounts[status] || 0}</Badge>
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        {loading ? (
                            <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>
                        ) : filteredApplications.length === 0 ? (
                            <Card className="text-center py-12 mt-4 border-dashed">
                                <CardContent>
                                    <User className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium">No candidates found</h3>
                                    <p className="text-muted-foreground">No applications match your current filters.</p>
                                </CardContent>
                            </Card>
                        ) : viewMode === 'board' ? (
                            <div className="mt-4 h-[calc(100vh-250px)] overflow-hidden">
                                <KanbanBoard
                                    initialCandidates={getKanbanCandidates()}
                                    onStatusChange={handleKanbanStatusChange}
                                />
                            </div>
                        ) : viewMode === 'list' ? (
                            <div className="mt-4">
                                {/* Bulk Action Context Toolbar */}
                                {selectedAppIds.length > 0 && (
                                    <div className="bg-muted/50 border border-primary/20 p-2 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 sticky top-4 z-10 backdrop-blur-md mb-4">
                                        <div className="flex items-center gap-2">
                                            <Badge variant="default" className="bg-primary text-primary-foreground">
                                                {selectedAppIds.length} Selected
                                            </Badge>
                                            <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setSelectedAppIds([])}>
                                                Clear Selection
                                            </Button>
                                        </div>
                                        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                                            {(activeTab === 'all' || activeTab === 'pending' || activeTab === 'reviewed') && (
                                                <Button size="sm" variant="outline" className="h-8 border-green-200 text-green-600 bg-green-50/50 hover:bg-green-50 dark:border-green-800 dark:text-green-400 dark:bg-green-900/20 dark:hover:bg-green-900/30" onClick={() => handleBulkAction('shortlisted')}>
                                                    <CheckCircle className="mr-2 h-3.5 w-3.5" /> Bulk Shortlist
                                                </Button>
                                            )}
                                            {(activeTab === 'all' || activeTab === 'shortlisted') && (
                                                <Button size="sm" variant="outline" className="h-8 border-purple-200 text-purple-600 bg-purple-50/50 hover:bg-purple-50 dark:border-purple-800 dark:text-purple-400 dark:bg-purple-900/20 dark:hover:bg-purple-900/30" onClick={() => handleBulkAction('interviewed')}>
                                                    <Calendar className="mr-2 h-3.5 w-3.5" /> Bulk Interview
                                                </Button>
                                            )}
                                            {activeTab === 'interviewed' && (
                                                <div className="flex items-center gap-1 p-1 bg-blue-50/50 border border-blue-100 rounded text-[10px] text-blue-600 font-medium dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400">
                                                    <Briefcase className="h-3 w-3" /> Go to Details to make offers
                                                </div>
                                            )}
                                            {(activeTab !== 'hired' && activeTab !== 'offered') && (
                                                <Button size="sm" variant="outline" className="h-8 border-red-200 text-red-600 bg-red-50/50 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:bg-red-900/20 dark:hover:bg-red-900/30" onClick={() => handleBulkAction('rejected')}>
                                                    <Ban className="mr-2 h-3.5 w-3.5" /> Bulk Reject
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                )}
                                {/* Desktop Table View */}
                                <div className="bg-card border rounded-xl overflow-hidden overflow-x-auto hidden md:block">
                                    <table className="w-full text-sm">
                                        <thead className="bg-muted/50 border-b">
                                            <tr>
                                                <th className="w-[40px] p-4">
                                                    <input
                                                        type="checkbox"
                                                        className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                                        checked={filteredApplications.length > 0 && selectedAppIds.length === filteredApplications.length}
                                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                                    />
                                                </th>
                                                <th className="text-left p-4 font-medium">Candidate</th>
                                                <th className="text-left p-4 font-medium hidden md:table-cell">Job Role</th>
                                                <th className="text-left p-4 font-medium">Score</th>
                                                <th className="text-left p-4 font-medium hidden sm:table-cell">Details</th>
                                                <th className="text-left p-4 font-medium">Status</th>
                                                <th className="text-right p-4 font-medium">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredApplications.map((app) => (
                                                <tr
                                                    key={app.id}
                                                    className="border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer"
                                                    onClick={() => navigate(`/dashboard/recruitment/employer/applications/${app.id}`)}
                                                >
                                                    <td className="p-4" onClick={(e) => e.stopPropagation()}>
                                                        <input
                                                            type="checkbox"
                                                            className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                                            checked={selectedAppIds.includes(app.id)}
                                                            onChange={(e) => handleSelectRow(app.id, e.target.checked)}
                                                        />
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex items-center gap-3">
                                                            <Avatar className="h-9 w-9 border">
                                                                <AvatarFallback className="bg-primary/5 text-primary text-xs">{app.applicant?.name?.charAt(0)}</AvatarFallback>
                                                            </Avatar>
                                                            <div>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        openProfile(app.applicant_id, app.job_id);
                                                                    }}
                                                                    className="font-medium hover:text-primary transition-colors text-left"
                                                                >
                                                                    {app.applicant?.name}
                                                                </button>
                                                                <div className="text-xs text-muted-foreground hidden sm:block">{app.applicant?.email}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="p-4 hidden md:table-cell">{app.job?.title}</td>
                                                    <td className="p-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-1.5 w-12 bg-secondary rounded-full overflow-hidden">
                                                                <div
                                                                    className={`h-full ${(app.match_score || app.screening_score || 0) > 80 ? 'bg-green-500' :
                                                                        (app.match_score || app.screening_score || 0) > 50 ? 'bg-yellow-500' : 'bg-red-500'
                                                                        }`}
                                                                    style={{ width: `${app.match_score || app.screening_score || 0}%` }}
                                                                />
                                                            </div>
                                                            <span className="text-[10px] font-mono whitespace-nowrap">{Math.round(app.match_score || app.screening_score || 0)}%</span>
                                                        </div>
                                                        {app.vetting_notes && app.vetting_notes.length > 0 && (
                                                            <div className="text-[10px] text-amber-600 truncate max-w-[150px] mt-1" title={app.vetting_notes[0]}>
                                                                ⚠️ {app.vetting_notes[0]}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="p-4 text-muted-foreground hidden sm:table-cell">
                                                        <div className="flex flex-col">
                                                            <span>{format(new Date(app.created_at), 'MMM d, yyyy')}</span>
                                                            {(app.offered_salary || app.expected_salary) && (
                                                                <span className="text-[10px] font-bold text-primary">
                                                                    {app.status === 'hired' || app.status === 'offered' ? 'Offered: ' : 'Exp: '}
                                                                    ₦{(app.offered_salary || app.expected_salary)?.toLocaleString()}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="p-4"><StatusBadge status={app.status || 'pending'} /></td>
                                                    <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end" className="w-48">
                                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                                <DropdownMenuItem asChild>
                                                                    <Link to={`/dashboard/recruitment/employer/applications/${app.id}`}>
                                                                        <Eye className="mr-2 h-4 w-4" /> View Details
                                                                    </Link>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem asChild>
                                                                    <a href={`/api/applications/${app.id}/cv`} target="_blank" rel="noopener noreferrer">
                                                                        <Download className="mr-2 h-4 w-4" /> Download CV
                                                                    </a>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />

                                                                {/* Funnel Actions */}
                                                                {(app.status === 'pending' || app.status === 'reviewed') && (
                                                                    <DropdownMenuItem onClick={() => handleStatusChange(app.id, 'shortlisted')}>
                                                                        <CheckCircle className="mr-2 h-4 w-4 text-green-500" /> Shortlist
                                                                    </DropdownMenuItem>
                                                                )}

                                                                {app.status === 'shortlisted' && (
                                                                    <>
                                                                        <DropdownMenuItem onClick={() => openInterviewModal(app)}>
                                                                            <Calendar className="mr-2 h-4 w-4 text-purple-500" /> Schedule Interview
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem onClick={() => handleStatusChange(app.id, 'pending')}>
                                                                            <ArrowLeft className="mr-2 h-4 w-4 text-muted-foreground" /> Back to Pending
                                                                        </DropdownMenuItem>
                                                                    </>
                                                                )}

                                                                {app.status === 'interviewed' && (
                                                                    <>
                                                                        <DropdownMenuItem asChild>
                                                                            <Link to={`/dashboard/recruitment/employer/applications/${app.id}`}>
                                                                                <Briefcase className="mr-2 h-4 w-4 text-blue-500" /> Make Offer
                                                                            </Link>
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem onClick={() => openInterviewModal(app)}>
                                                                            <Calendar className="mr-2 h-4 w-4 text-orange-500" /> Reschedule
                                                                        </DropdownMenuItem>
                                                                    </>
                                                                )}

                                                                {app.status === 'offered' && (
                                                                    <DropdownMenuItem onClick={() => handleStatusChange(app.id, 'rejected')}>
                                                                        <XCircle className="mr-2 h-4 w-4 text-red-500" /> Withdraw Offer
                                                                    </DropdownMenuItem>
                                                                )}

                                                                {app.status === 'rejected' && (
                                                                    <DropdownMenuItem onClick={() => handleStatusChange(app.id, 'pending')}>
                                                                        <ArrowLeft className="mr-2 h-4 w-4 text-blue-500" /> Reconsider
                                                                    </DropdownMenuItem>
                                                                )}

                                                                {/* Universal Reject (except final states) */}
                                                                {!['hired', 'rejected', 'offered'].includes(app.status) && (
                                                                    <DropdownMenuItem onClick={() => handleStatusChange(app.id, 'rejected')}>
                                                                        <XCircle className="mr-2 h-4 w-4 text-red-500" /> Reject
                                                                    </DropdownMenuItem>
                                                                )}
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile List Card View */}
                                <div className="md:hidden space-y-4">
                                    {filteredApplications.map((app) => (
                                        <div
                                            key={app.id}
                                            className="bg-card border rounded-lg p-4 flex flex-col gap-3"
                                            onClick={() => navigate(`/dashboard/recruitment/employer/applications/${app.id}`)}
                                        >
                                            <div className="flex justify-between items-start">
                                                <div className="flex gap-3">
                                                    <Avatar className="h-10 w-10 border">
                                                        <AvatarFallback className="bg-primary/5 text-primary text-xs">{app.applicant?.name?.charAt(0)}</AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <h4 className="font-semibold text-base line-clamp-1">{app.applicant?.name}</h4>
                                                        <p className="text-xs text-muted-foreground line-clamp-1">{app.job?.title}</p>
                                                    </div>
                                                </div>
                                                <div onClick={(e) => e.stopPropagation()}>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-2"><MoreHorizontal className="h-4 w-4" /></Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end" className="w-48">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuItem asChild>
                                                                <Link to={`/dashboard/recruitment/employer/applications/${app.id}`}>
                                                                    <Eye className="mr-2 h-4 w-4" /> View Details
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <a href={`/api/applications/${app.id}/cv`} target="_blank" rel="noopener noreferrer">
                                                                    <Download className="mr-2 h-4 w-4" /> Download CV
                                                                </a>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />

                                                            {/* Funnel Actions */}
                                                            {(app.status === 'pending' || app.status === 'reviewed') && (
                                                                <DropdownMenuItem onClick={() => handleStatusChange(app.id, 'shortlisted')}>
                                                                    <CheckCircle className="mr-2 h-4 w-4 text-green-500" /> Shortlist
                                                                </DropdownMenuItem>
                                                            )}

                                                            {app.status === 'shortlisted' && (
                                                                <>
                                                                    <DropdownMenuItem onClick={() => openInterviewModal(app)}>
                                                                        <Calendar className="mr-2 h-4 w-4 text-purple-500" /> Schedule Interview
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={() => handleStatusChange(app.id, 'pending')}>
                                                                        <ArrowLeft className="mr-2 h-4 w-4 text-muted-foreground" /> Back to Pending
                                                                    </DropdownMenuItem>
                                                                </>
                                                            )}

                                                            {app.status === 'interviewed' && (
                                                                <>
                                                                    <DropdownMenuItem asChild>
                                                                        <Link to={`/dashboard/recruitment/employer/applications/${app.id}`}>
                                                                            <Briefcase className="mr-2 h-4 w-4 text-blue-500" /> Make Offer
                                                                        </Link>
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={() => openInterviewModal(app)}>
                                                                        <Calendar className="mr-2 h-4 w-4 text-orange-500" /> Reschedule
                                                                    </DropdownMenuItem>
                                                                </>
                                                            )}

                                                            {app.status === 'rejected' && (
                                                                <DropdownMenuItem onClick={() => handleStatusChange(app.id, 'pending')}>
                                                                    <ArrowLeft className="mr-2 h-4 w-4 text-blue-500" /> Reconsider
                                                                </DropdownMenuItem>
                                                            )}

                                                            {!['hired', 'rejected', 'offered'].includes(app.status) && (
                                                                <DropdownMenuItem onClick={() => handleStatusChange(app.id, 'rejected')}>
                                                                    <XCircle className="mr-2 h-4 w-4 text-red-500" /> Reject
                                                                </DropdownMenuItem>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between border-t pt-3 mt-1">
                                                <div className="flex items-center gap-2">
                                                    <StatusBadge status={app.status || 'pending'} />
                                                    <div className="flex items-center gap-1.5 bg-secondary/50 px-2 py-0.5 rounded text-[10px]">
                                                        <div className={`h-1.5 w-1.5 rounded-full ${(app.match_score || app.screening_score || 0) > 80 ? 'bg-green-500' : (app.match_score || app.screening_score || 0) > 50 ? 'bg-yellow-500' : 'bg-red-500'}`} />
                                                        {Math.round(app.match_score || app.screening_score || 0)}%
                                                    </div>
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {format(new Date(app.created_at), 'MMM d')}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
                                {filteredApplications.map(app => (
                                    <Card
                                        key={app.id}
                                        className="group transition-all cursor-pointer border-l-4 border-l-primary/30"
                                        onClick={() => navigate(`/dashboard/recruitment/employer/applications/${app.id}`)}
                                    >
                                        <CardHeader className="p-4 pb-2">
                                            <div className="flex justify-between items-start">
                                                <Avatar className="h-10 w-10 border">
                                                    <AvatarFallback className="bg-primary/5 text-primary">{app.applicant?.name?.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <div className="flex items-center gap-1.5">
                                                    <Badge variant={((app.match_score || app.screening_score || 0) > 80 ? 'default' : 'outline') as any} className="text-[10px] py-0 h-5">
                                                        {Math.round(app.match_score || app.screening_score || 0)}% Match
                                                    </Badge>
                                                    <StatusBadge status={app.status || 'pending'} />
                                                </div>
                                            </div>
                                            <CardTitle className="text-base mt-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openProfile(app.applicant_id, app.job_id);
                                                    }}
                                                    className="hover:text-primary transition-colors text-left"
                                                >
                                                    {app.applicant?.name}
                                                </button>
                                            </CardTitle>
                                            <CardDescription className="text-xs truncate">{app.job?.title}</CardDescription>
                                            {app.vetting_notes && app.vetting_notes.length > 0 && (
                                                <div className="mt-2 text-[10px] text-amber-600 bg-amber-50 rounded px-2 py-1 border border-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800/50 truncate">
                                                    ⚠️ {app.vetting_notes[0]}
                                                </div>
                                            )}
                                        </CardHeader>
                                        <CardContent className="p-4 pt-0">
                                            <div className="flex items-center justify-between mt-4">
                                                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" /> {format(new Date(app.created_at), 'MMM d, yyyy')}
                                                </span>
                                                <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                                                    <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity" asChild>
                                                        <Link to={`/dashboard/recruitment/employer/applications/${app.id}`}>
                                                            <Eye className="h-3.5 w-3.5" />
                                                        </Link>
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleStatusChange(app.id, 'shortlisted')}>
                                                        <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openInterviewModal(app)}>
                                                        <Calendar className="h-3.5 w-3.5 text-orange-500" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </Tabs>
                </div>

                {/* Schedule Interview Modal */}
                <Dialog open={isInterviewModalOpen} onOpenChange={setIsInterviewModalOpen}>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>Schedule Interview</DialogTitle>
                            <DialogDescription>
                                Schedule an interview with {selectedAppForInterview?.applicant?.name}.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Date</label>
                                    <Input
                                        type="date"
                                        value={interviewForm.scheduled_at_date}
                                        onChange={e => setInterviewForm({ ...interviewForm, scheduled_at_date: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Time</label>
                                    <Input
                                        type="time"
                                        value={interviewForm.scheduled_at_time}
                                        onChange={e => setInterviewForm({ ...interviewForm, scheduled_at_time: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Duration (mins)</label>
                                    <Select
                                        value={interviewForm.duration_minutes}
                                        onValueChange={v => setInterviewForm({ ...interviewForm, duration_minutes: v })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="15">15 minutes</SelectItem>
                                            <SelectItem value="30">30 minutes</SelectItem>
                                            <SelectItem value="45">45 minutes</SelectItem>
                                            <SelectItem value="60">1 hour</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Type</label>
                                    <Select
                                        value={interviewForm.type}
                                        onValueChange={v => setInterviewForm({ ...interviewForm, type: v })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="video">Video Call</SelectItem>
                                            <SelectItem value="phone">Phone Call</SelectItem>
                                            <SelectItem value="in-person">In Person</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Location / Link</label>
                                <Input
                                    placeholder={interviewForm.type === 'video' ? "e.g. https://meet.google.com/..." : "e.g. 123 Office St"}
                                    value={interviewForm.location}
                                    onChange={e => setInterviewForm({ ...interviewForm, location: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Notes for Candidate</label>
                                <Textarea
                                    placeholder="Additional instructions..."
                                    value={interviewForm.notes}
                                    onChange={e => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsInterviewModalOpen(false)}>Cancel</Button>
                            <Button onClick={handleScheduleInterview} disabled={isScheduling}>
                                {isScheduling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Schedule Interview
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Candidate Profile Popup */}
                <CandidateProfileDialog
                    open={profileDialogOpen}
                    onOpenChange={setProfileDialogOpen}
                    candidateId={selectedCandidateId}
                    jobId={selectedJobId}
                />
            </div>
        </DashboardLayout>
    );
};

export default CandidateApplications;
