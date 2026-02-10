import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useConfirm } from "@/hooks/useConfirm";
import axios from "axios";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, Mail, MoreHorizontal, Briefcase } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { CheckCircle, Ban, Trash2, ChevronLeft, ChevronRight, XCircle, Calendar, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { CandidateProfileDialog } from "@/components/recruitment/CandidateProfileDialog";
import DataTablePagination from "@/components/dashboard/DataTablePagination";

interface Application {
    id: number;
    status: string;
    created_at: string;
    screening_score?: number;
    match_score?: number;
    vetting_score?: number;
    vetting_notes?: string[];
    applicant: {
        id: number;
        name: string;
        email: string;
        avatar?: string;
    };
    job: {
        id: number;
        title: string;
        employer: {
            id: number;
            name: string;
            company_name?: string;
            role?: string;
        };
    };
    is_owner?: boolean;
    expected_salary?: number;
    offered_salary?: number;
    commission_amount?: number;
    cv_file?: string;
}

const AdminJobApplications = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const jobId = searchParams.get('job');
    const { user } = useAuth();
    const { confirm, prompt } = useConfirm();
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [applications, setApplications] = useState<Application[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [ownedFilter, setOwnedFilter] = useState(false);
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(20);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [paginationData, setPaginationData] = useState({ total: 0, from: 0, to: 0 });
    const [selectedAppIds, setSelectedAppIds] = useState<number[]>([]);

    // Profile Popup State
    const [profileDialogOpen, setProfileDialogOpen] = useState(false);
    const [selectedApp, setSelectedApp] = useState<Application | null>(null);

    const filteredApplications = applications.filter(app =>
        app.applicant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.applicant.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            const ownableIds = filteredApplications
                .filter(app => app.job.employer.id === user?.id)
                .map(app => app.id);
            setSelectedAppIds(ownableIds);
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
        const confirmed = await confirm({
            title: `Bulk ${status === 'delete' ? 'Delete' : 'Update'}`,
            description: `Are you sure you want to ${status === 'delete' ? 'delete' : 'mark as ' + status} for these ${selectedAppIds.length} applications?`,
            confirmText: status === 'delete' ? "Delete Forever" : "Update Status",
            variant: status === 'delete' ? "destructive" : "default"
        });

        if (!confirmed) return;

        try {
            await axios.post('/applications/bulk', {
                application_ids: selectedAppIds,
                status
            });
            toast.success("Bulk action completed");
            setSelectedAppIds([]);
            setRefreshTrigger(prev => prev + 1);
        } catch (error) {
            toast.error("Bulk action failed");
        }
    };

    const handleStatusChange = async (id: number, newStatus: string) => {
        try {
            await axios.put(`/applications/${id}/status`, { status: newStatus });
            setApplications(prev => prev.map(app => app.id === id ? { ...app, status: newStatus } : app));
            toast.success(`Application marked as ${newStatus}`);
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    useEffect(() => {
        const fetchApplications = async () => {
            setIsLoading(true);
            try {
                const params = new URLSearchParams();
                if (ownedFilter) params.append('owned_by_me', 'true');
                if (statusFilter !== 'all') params.append('status', statusFilter);
                if (jobId) params.append('job_id', jobId);
                params.append('page', page.toString());
                params.append('per_page', perPage.toString());

                const { data } = await axios.get(`/admin/applications?${params.toString()}`);
                setApplications(data.data);
                setTotalPages(data.last_page);
                setPaginationData({
                    total: data.total,
                    from: data.from,
                    to: data.to
                });
            } catch (error) {
                console.error("Failed to fetch applications", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchApplications();
    }, [ownedFilter, page, statusFilter, perPage, jobId, refreshTrigger]);


    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'hired': return 'default'; // dark/success
            case 'offered': return 'secondary';
            case 'shortlisted': return 'secondary';
            case 'rejected': return 'destructive';
            case 'pending': return 'outline';
            default: return 'outline';
        }
    };

    return (
        <DashboardLayout>
            <div className="p-6 space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Job Applications</h1>
                        <p className="text-muted-foreground">Monitor and manage all job applications in the system.</p>
                    </div>
                </div>

                <Tabs defaultValue={ownedFilter ? "mine" : "all"} onValueChange={(v) => setOwnedFilter(v === "mine")} className="w-full">
                    <TabsList className="bg-muted/50 p-1">
                        <TabsTrigger value="all" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">All System Applications</TabsTrigger>
                        <TabsTrigger value="mine" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Company Job Applications</TabsTrigger>
                    </TabsList>
                </Tabs>


                {/* Bulk Action Context Toolbar */}
                {selectedAppIds.length > 0 && (
                    <div className="bg-muted/50 border border-primary/20 p-2 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 sticky top-4 z-10 backdrop-blur-md">
                        <div className="flex items-center gap-2">
                            <Badge variant="default" className="bg-primary text-primary-foreground">
                                {selectedAppIds.length} Selected
                            </Badge>
                            <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setSelectedAppIds([])}>
                                Clear Selection
                            </Button>
                        </div>
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                            <Button size="sm" variant="outline" className="h-8 border-green-200 text-green-600 bg-green-50/50 hover:bg-green-50 dark:border-green-800 dark:text-green-400 dark:bg-green-900/20 dark:hover:bg-green-900/30" onClick={() => handleBulkAction('shortlisted')}>
                                <CheckCircle className="mr-2 h-3.5 w-3.5" /> Bulk Shortlist
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 border-red-200 text-red-600 bg-red-50/50 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:bg-red-900/20 dark:hover:bg-red-900/30" onClick={() => handleBulkAction('rejected')}>
                                <Ban className="mr-2 h-3.5 w-3.5" /> Bulk Reject
                            </Button>
                            <Button size="sm" variant="destructive" className="h-8" onClick={() => handleBulkAction('delete')}>
                                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                            </Button>
                        </div>
                    </div>
                )}

                {/* Desktop Table */}
                <div className="bg-card border rounded-xl hidden md:block">
                    <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                        <div className="relative max-w-sm w-full">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search applicant or job..."
                                className="pl-9"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-4">
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 hidden md:block">Filter by Status</p>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-full md:w-[180px] h-10 rounded-lg bg-background border-muted-foreground/20 font-bold text-xs">
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="reviewed">Reviewed</SelectItem>
                                    <SelectItem value="shortlisted">Shortlisted</SelectItem>
                                    <SelectItem value="interviewed">Interviewed</SelectItem>
                                    <SelectItem value="offered">Offered</SelectItem>
                                    <SelectItem value="hired">Hired</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent border-none">
                                <TableHead className="w-[40px] py-3">
                                    <input
                                        type="checkbox"
                                        className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                        checked={applications.length > 0 && selectedAppIds.length === applications.length}
                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                    />
                                </TableHead>
                                <TableHead className="py-3 font-bold uppercase text-[10px] tracking-widest">Applicant</TableHead>
                                <TableHead className="py-3 font-bold uppercase text-[10px] tracking-widest">Job Title</TableHead>
                                <TableHead className="py-3 font-bold uppercase text-[10px] tracking-widest">Employer</TableHead>
                                <TableHead className="py-3 font-bold uppercase text-[10px] tracking-widest">Match Score</TableHead>
                                <TableHead className="py-3 font-bold uppercase text-[10px] tracking-widest">Status</TableHead>
                                <TableHead className="text-right py-3 font-bold uppercase text-[10px] tracking-widest">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                                        Loading applications...
                                    </TableCell>
                                </TableRow>
                            ) : filteredApplications.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                                        No applications found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredApplications.map((app) => (
                                    <TableRow
                                        key={app.id}
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => navigate(`/dashboard/admin/jobs/applications/${app.id}`)}
                                    >
                                        <TableCell onClick={(e) => e.stopPropagation()} className="py-3">
                                            <input
                                                type="checkbox"
                                                className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4 disabled:opacity-30"
                                                checked={selectedAppIds.includes(app.id)}
                                                disabled={!(app.is_owner || app.job.employer.id === user?.id || ((user?.role === 'admin' || user?.role === 'staff') && (app.job.employer.role === 'admin' || app.job.employer.role === 'staff')))}
                                                onChange={(e) => handleSelectRow(app.id, e.target.checked)}
                                            />
                                        </TableCell>
                                        <TableCell className="py-3">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={app.applicant.avatar} />
                                                    <AvatarFallback className="text-[10px]">{app.applicant.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <div
                                                        className="font-extrabold text-sm hover:text-primary transition-colors cursor-pointer tracking-tight"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedApp(app);
                                                            setProfileDialogOpen(true);
                                                        }}
                                                    >
                                                        {app.applicant.name}
                                                    </div>
                                                    <div className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium">
                                                        <Mail className="h-2.5 w-2.5" /> {app.applicant.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-3">
                                            <div className="flex items-center gap-2 text-xs font-bold tracking-tight">
                                                <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                                                {app.job.title}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-3">
                                            <div className="flex flex-col">
                                                <span className="font-extrabold text-xs tracking-tight">{app.job.employer.company_name || app.job.employer.name}</span>
                                                {(app.offered_salary || app.expected_salary) && (
                                                    <span className="text-[9px] font-black text-primary uppercase">
                                                        {app.status === 'hired' || app.status === 'offered' ? 'Offer: ' : 'Exp: '}
                                                        ₦{(app.offered_salary || app.expected_salary)?.toLocaleString()}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-3">
                                            <div className="flex flex-col items-start gap-1">
                                                <Badge variant="outline" className={cn(
                                                    "font-mono text-[10px] py-0",
                                                    (app.match_score || app.screening_score || 0) > 75 ? "text-green-600 bg-green-50 border-green-200" :
                                                        (app.match_score || app.screening_score || 0) > 50 ? "text-yellow-600 bg-yellow-50 border-yellow-200" : ""
                                                )}>
                                                    {Math.round(app.match_score || app.screening_score || 0)}%
                                                </Badge>
                                                {app.vetting_notes && app.vetting_notes.length > 0 && (
                                                    <span className="text-[9px] text-amber-600 flex items-center gap-1 font-bold">
                                                        ⚠️ {app.vetting_notes[0]}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-3">
                                            <Badge variant={getStatusVariant(app.status) as any} className="capitalize py-0 text-[10px] font-bold tracking-tight">
                                                {app.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right py-3" onClick={(e) => e.stopPropagation()}>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuItem onClick={() => {
                                                        setSelectedApp(app);
                                                        setProfileDialogOpen(true);
                                                    }}>
                                                        <Sparkles className="mr-2 h-4 w-4 text-amber-500" /> View Recruitment Audit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <a href={`/dashboard/admin/jobs/applications/${app.id}`}>
                                                            View Details
                                                        </a>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <a
                                                            href={app.cv_file
                                                                ? `/api/applications/${app.id}/cv?preview=true`
                                                                : `/dashboard/admin/jobs/applications/${app.id}/cv`
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            Preview CV
                                                        </a>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />

                                                    {/* Funnel Actions - Only if direct owner */}
                                                    {(app.is_owner || app.job.employer.id === user?.id) ? (
                                                        <>
                                                            {(app.status === 'pending' || app.status === 'reviewed') && (
                                                                <DropdownMenuItem onClick={() => handleStatusChange(app.id, 'shortlisted')}>
                                                                    <CheckCircle className="mr-2 h-4 w-4 text-green-500" /> Shortlist
                                                                </DropdownMenuItem>
                                                            )}

                                                            {app.status === 'shortlisted' && (
                                                                <>
                                                                    <DropdownMenuItem asChild>
                                                                        <Link to={`/dashboard/admin/jobs/applications/${app.id}`}>
                                                                            <Calendar className="mr-2 h-4 w-4 text-purple-500" /> Schedule Interview
                                                                        </Link>
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={() => handleStatusChange(app.id, 'pending')}>
                                                                        <ArrowLeft className="mr-2 h-4 w-4 text-muted-foreground" /> Back to Pending
                                                                    </DropdownMenuItem>
                                                                </>
                                                            )}

                                                            {app.status === 'interviewed' && (
                                                                <>
                                                                    <DropdownMenuItem asChild>
                                                                        <Link to={`/dashboard/admin/jobs/applications/${app.id}`}>
                                                                            <Briefcase className="mr-2 h-4 w-4 text-blue-500" /> Finalize Offer
                                                                        </Link>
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
                                                        </>
                                                    ) : (
                                                        <DropdownMenuItem disabled className="text-[10px] opacity-50">
                                                            Read-only (Managed by {app.job.employer.company_name || app.job.employer.name})
                                                        </DropdownMenuItem>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Desktop Pagination */}
                <div className="hidden md:block">
                    <DataTablePagination
                        data={paginationData}
                        currentPage={page}
                        totalPages={totalPages}
                        onPageChange={setPage}
                        onPerPageChange={(v) => { setPerPage(v); setPage(1); }}
                        perPage={perPage}
                    />
                </div>

                {/* Mobile View - Cards Layout */}
                <div className="md:hidden space-y-4 pb-24">
                    <div className="bg-card border rounded-xl p-4 shadow-sm">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search applicant or job..."
                                className="pl-9 h-11 bg-muted/20 border-none shadow-inner"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="text-center py-20 bg-card border rounded-xl animate-pulse">
                            <p className="text-muted-foreground font-extrabold text-sm uppercase tracking-widest">Loading Applications...</p>
                        </div>
                    ) : filteredApplications.length === 0 ? (
                        <div className="text-center py-20 bg-card border rounded-xl">
                            <Briefcase className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
                            <p className="text-muted-foreground font-bold italic">No applications found.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredApplications.map((app) => (
                                <div key={app.id} className="bg-card border rounded-2xl p-4 shadow-sm space-y-4 relative overflow-hidden group">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="relative">
                                                <Avatar className="h-12 w-12 border-2 border-background shadow-md">
                                                    <AvatarImage src={app.applicant.avatar} />
                                                    <AvatarFallback className="font-black text-xs bg-primary/10 text-primary">{app.applicant.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                <div className="absolute -top-1 -left-1 z-10" onClick={(e) => e.stopPropagation()}>
                                                    <input
                                                        type="checkbox"
                                                        className="rounded-full border-gray-300 text-primary focus:ring-primary h-5 w-5 bg-background shadow-lg cursor-pointer"
                                                        checked={selectedAppIds.includes(app.id)}
                                                        disabled={!(app.is_owner || app.job.employer.id === user?.id || ((user?.role === 'admin' || user?.role === 'staff') && (app.job.employer.role === 'admin' || user?.role === 'staff')))}
                                                        onChange={(e) => handleSelectRow(app.id, e.target.checked)}
                                                    />
                                                </div>
                                            </div>
                                            <div className="min-w-0">
                                                <div className="font-extrabold text-base tracking-tight truncate group-hover:text-primary transition-colors cursor-pointer" onClick={() => navigate(`/dashboard/admin/jobs/applications/${app.id}`)}>
                                                    {app.applicant.name}
                                                </div>
                                                <div className="text-[11px] text-muted-foreground font-semibold flex items-center gap-1">
                                                    <Briefcase className="h-3 w-3" /> {app.job.title}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <Badge variant={getStatusVariant(app.status) as any} className="capitalize rounded-full px-3 py-1 font-black text-[9px] tracking-widest shadow-sm">
                                                {app.status}
                                            </Badge>
                                            <Badge variant="outline" className={cn(
                                                "font-mono text-[10px] py-0.5 rounded-full border-none shadow-inner",
                                                (app.match_score || app.screening_score || 0) > 75 ? "text-green-600 bg-green-50/80" :
                                                    (app.match_score || app.screening_score || 0) > 50 ? "text-yellow-600 bg-yellow-50/80" : "bg-muted/50"
                                            )}>
                                                {Math.round(app.match_score || app.screening_score || 0)}% Match
                                            </Badge>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-dashed">
                                        <div className="bg-muted/20 rounded-xl p-3 border border-border/40">
                                            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 block mb-1">Employer</span>
                                            <span className="text-[10px] font-extrabold tracking-tight line-clamp-1">{app.job.employer.company_name || app.job.employer.name}</span>
                                        </div>
                                        <div className="bg-muted/20 rounded-xl p-3 border border-border/40">
                                            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 block mb-1">Applied Date</span>
                                            <span className="text-[10px] font-extrabold tracking-tight uppercase">{format(new Date(app.created_at), 'MMM d, yyyy')}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 pt-2">
                                        <Button variant="outline" className="flex-1 h-10 rounded-xl font-black text-[10px] uppercase tracking-widest bg-background shadow-sm hover:bg-primary hover:text-primary-foreground transition-all duration-300" asChild>
                                            <Link to={`/dashboard/admin/jobs/applications/${app.id}`}>
                                                Full Profile
                                            </Link>
                                        </Button>
                                        <Button variant="secondary" className="flex-1 h-10 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-sm border border-primary/10" onClick={() => {
                                            setSelectedApp(app);
                                            setProfileDialogOpen(true);
                                        }}>
                                            Recruit Audit
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            <DataTablePagination
                                data={paginationData}
                                currentPage={page}
                                totalPages={totalPages}
                                onPageChange={setPage}
                                onPerPageChange={(v) => { setPerPage(v); setPage(1); }}
                                perPage={perPage}
                            />
                        </div>
                    )}
                </div>
            </div>

            <CandidateProfileDialog
                open={profileDialogOpen}
                onOpenChange={setProfileDialogOpen}
                candidateId={selectedApp?.applicant?.id ?? null}
                jobId={selectedApp?.job?.id ?? null}
                candidateName={selectedApp?.applicant?.name ?? ""}
            />
        </DashboardLayout>
    );
};

function cn(...classes: (string | undefined | null | false)[]) {
    return classes.filter(Boolean).join(' ');
}

export default AdminJobApplications;
