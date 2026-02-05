import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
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
    Collapsible,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { CheckCircle, Ban, Trash2, Filter, ChevronLeft, ChevronRight, XCircle, Calendar, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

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
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState("");
    const [applications, setApplications] = useState<Application[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [ownedFilter, setOwnedFilter] = useState(false);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedAppIds, setSelectedAppIds] = useState<number[]>([]);

    const filteredApplications = applications.filter(app =>
        app.applicant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.applicant.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            const ownableIds = filteredApplications
                .filter(app => app.is_owner || app.job.employer.id === user?.id || ((user?.role === 'admin' || user?.role === 'staff') && app.job.employer.role === 'admin'))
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
        // Mock bulk action for now or implement API
        toast.info("Bulk action simulated: " + status);
        setSelectedAppIds([]);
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
                params.append('page', page.toString());

                const { data } = await axios.get(`/admin/applications?${params.toString()}`);
                setApplications(data.data);
                setTotalPages(data.last_page);
            } catch (error) {
                console.error("Failed to fetch applications", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchApplications();
    }, [ownedFilter, page]);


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
                        <TabsTrigger value="mine" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">My Jobs' Applications</TabsTrigger>
                    </TabsList>
                </Tabs>

                {/* Filters */}
                <Collapsible
                    open={isFiltersOpen}
                    onOpenChange={setIsFiltersOpen}
                    className="bg-card p-4 rounded-lg border space-y-4"
                >
                    <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search applicant or job..."
                                className="pl-8"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <CollapsibleTrigger asChild className="md:hidden">
                            <Button variant="outline" className="gap-2">
                                <Filter className="h-4 w-4" />
                                <span>Filters</span>
                            </Button>
                        </CollapsibleTrigger>

                        {/* Desktop: Always Visible Filters */}
                        <div className="hidden md:flex gap-4 items-center">
                        </div>
                    </div>

                    {/* Mobile: Collapsible Filters */}
                </Collapsible>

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
                            <Button size="sm" variant="outline" className="h-8 border-green-200 text-green-600" onClick={() => handleBulkAction('shortlisted')}>
                                <CheckCircle className="mr-2 h-3.5 w-3.5" /> Shortlist
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 border-red-200 text-red-600" onClick={() => handleBulkAction('rejected')}>
                                <Ban className="mr-2 h-3.5 w-3.5" /> Reject
                            </Button>
                            <Button size="sm" variant="destructive" className="h-8" onClick={() => handleBulkAction('delete')}>
                                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                            </Button>
                        </div>
                    </div>
                )}

                {/* Desktop Table */}
                <div className="bg-card border rounded-xl hidden md:block">
                    <div className="p-4 border-b">
                        <div className="relative max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search applicant or job..."
                                className="pl-9"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[40px]">
                                    <input
                                        type="checkbox"
                                        className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                        checked={applications.length > 0 && selectedAppIds.length === applications.length}
                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                    />
                                </TableHead>
                                <TableHead>Applicant</TableHead>
                                <TableHead>Job Title</TableHead>
                                <TableHead>Employer</TableHead>
                                <TableHead>Match Score</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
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
                                        <TableCell onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="checkbox"
                                                className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4 disabled:opacity-30"
                                                checked={selectedAppIds.includes(app.id)}
                                                disabled={!(app.is_owner || app.job.employer.id === user?.id || ((user?.role === 'admin' || user?.role === 'staff') && app.job.employer.role === 'admin'))}
                                                onChange={(e) => handleSelectRow(app.id, e.target.checked)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar>
                                                    <AvatarImage src={app.applicant.avatar} />
                                                    <AvatarFallback>{app.applicant.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <div className="font-medium">{app.applicant.name}</div>
                                                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Mail className="h-3 w-3" /> {app.applicant.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Briefcase className="h-4 w-4 text-muted-foreground" />
                                                {app.job.title}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-medium">{app.job.employer.company_name || app.job.employer.name}</span>
                                                {(app.offered_salary || app.expected_salary) && (
                                                    <span className="text-[10px] font-bold text-primary">
                                                        {app.status === 'hired' || app.status === 'offered' ? 'Offered: ' : 'Exp: '}
                                                        ₦{(app.offered_salary || app.expected_salary)?.toLocaleString()}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col items-start gap-1">
                                                <Badge variant="outline" className={cn(
                                                    "font-mono",
                                                    (app.match_score || app.screening_score || 0) > 75 ? "text-green-600 bg-green-50 border-green-200" :
                                                        (app.match_score || app.screening_score || 0) > 50 ? "text-yellow-600 bg-yellow-50 border-yellow-200" : ""
                                                )}>
                                                    {Math.round(app.match_score || app.screening_score || 0)}%
                                                </Badge>
                                                {app.vetting_notes && app.vetting_notes.length > 0 && (
                                                    <span className="text-[10px] text-amber-600 flex items-center gap-1">
                                                        ⚠️ {app.vetting_notes[0]}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusVariant(app.status) as any} className="capitalize">
                                                {app.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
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

                                                    {/* Funnel Actions - Only if admin/owner or staff on admin job */}
                                                    {(app.is_owner || app.job.employer.id === user?.id || ((user?.role === 'admin' || user?.role === 'staff') && app.job.employer.role === 'admin')) ? (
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

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search applicant or job..."
                            className="pl-9"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {isLoading ? (
                        <div className="text-center py-10 text-muted-foreground">Loading applications...</div>
                    ) : filteredApplications.length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground">No applications found.</div>
                    ) : (
                        filteredApplications.map((app) => (
                            <div
                                key={app.id}
                                className="bg-card border rounded-lg p-4 flex flex-col gap-3"
                                onClick={() => navigate(`/dashboard/admin/jobs/applications/${app.id}`)}
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarImage src={app.applicant.avatar} />
                                            <AvatarFallback>{app.applicant.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <div className="font-medium">{app.applicant.name}</div>
                                            <div className="text-xs text-muted-foreground">{app.job.title}</div>
                                        </div>
                                    </div>
                                    <div onClick={(e) => e.stopPropagation()}>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="-mt-2 -mr-2">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem asChild>
                                                    <a href={`/dashboard/admin/jobs/applications/${app.id}`}>
                                                        View Details
                                                    </a>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem>Download CV</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between border-t pt-3 mt-1">
                                    <div className="flex flex-col gap-1 items-start">
                                        <Badge variant={getStatusVariant(app.status) as any} className="capitalize">{app.status}</Badge>
                                        <span className="text-xs text-muted-foreground">
                                            {app.job.employer.company_name || app.job.employer.name}
                                        </span>
                                        {(app.offered_salary || app.expected_salary) && (
                                            <span className="text-[10px] font-bold text-primary">
                                                {app.status === 'hired' || app.status === 'offered' ? 'Offered: ' : 'Exp: '}
                                                ₦{(app.offered_salary || app.expected_salary)?.toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <Badge variant="outline" className={cn(
                                            "font-mono text-[10px]",
                                            (app.match_score || app.screening_score || 0) > 75 ? "text-green-600 bg-green-50 border-green-200" :
                                                (app.match_score || app.screening_score || 0) > 50 ? "text-yellow-600 bg-yellow-50 border-yellow-200" : ""
                                        )}>
                                            {Math.round(app.match_score || app.screening_score || 0)}%
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-center space-x-2 py-4 border-t">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                                disabled={page === 1}
                            >
                                <ChevronLeft size={16} className="mr-2" />
                                Previous
                            </Button>
                            <span className="text-sm text-muted-foreground">
                                Page {page} of {totalPages}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={page === totalPages}
                            >
                                Next
                                <ChevronRight size={16} className="ml-2" />
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

// Utility function (if not importable, defined locally)
function cn(...classes: (string | undefined | null | false)[]) {
    return classes.filter(Boolean).join(' ');
}

export default AdminJobApplications;
