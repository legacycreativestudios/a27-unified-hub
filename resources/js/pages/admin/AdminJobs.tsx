import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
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
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
    Search, Filter, MoreHorizontal, Download,
    Eye, Edit, Trash2, CheckCircle, Ban, Plus, Star, StopCircle
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { format } from "date-fns";
import { Job } from "@/hooks/useJobs";
import { useConfirm } from "@/hooks/useConfirm";
import DataTablePagination from "@/components/dashboard/DataTablePagination";

const AdminJobs = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState(searchParams.get("search") || "");
    const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "all");
    const [typeFilter, setTypeFilter] = useState(searchParams.get("job_type") || "all");
    const [ownedFilter, setOwnedFilter] = useState(searchParams.get("owned_by_me") === 'true');
    const [page, setPage] = useState(parseInt(searchParams.get("page") || "1"));
    const [perPage, setPerPage] = useState(parseInt(searchParams.get("per_page") || "20"));
    const [totalPages, setTotalPages] = useState(1);
    const [paginationData, setPaginationData] = useState({ total: 0, from: 0, to: 0 });
    const { confirm } = useConfirm();

    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (statusFilter !== 'all') params.append('status', statusFilter);
            if (typeFilter !== 'all') params.append('job_type', typeFilter);
            if (ownedFilter) params.append('owned_by_me', 'true');
            params.append('page', page.toString());
            params.append('per_page', perPage.toString());

            const { data } = await axios.get(`/admin/jobs?${params.toString()}`);
            setJobs(data.data);
            setTotalPages(data.last_page);
            setPaginationData({
                total: data.total,
                from: data.from,
                to: data.to
            });
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch jobs");
        } finally {
            setLoading(false);
        }
    };



    useEffect(() => {
        fetchJobs();

        // Update URL
        const params: any = {};
        if (page > 1) params.page = String(page);
        if (perPage !== 20) params.per_page = String(perPage);
        if (search) params.search = search;
        if (statusFilter !== 'all') params.status = statusFilter;
        if (typeFilter !== 'all') params.job_type = typeFilter;
        if (ownedFilter) params.owned_by_me = 'true';
        setSearchParams(params, { replace: true });
    }, [page, search, statusFilter, typeFilter, ownedFilter, perPage, setSearchParams]);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (search) fetchJobs();
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const handleStatusChange = async (jobId: number, status: string) => {
        try {
            await axios.put(`/admin/jobs/${jobId}/status`, { status });
            toast.success(`Job marked as ${status}`);
            fetchJobs(); // Refresh list
        } catch (error) {
            console.error(error);
            toast.error("Failed to update status");
        }
    };

    const handleToggleFeatured = async (jobId: number, currentFeatured: boolean) => {
        try {
            await axios.post(`/admin/jobs/${jobId}/toggle-featured`);
            toast.success(currentFeatured ? "Job unfeatured" : "Job marked as featured");
            fetchJobs(); // Refresh list
        } catch (error) {
            console.error(error);
            toast.error("Failed to toggle featured status");
        }
    };



    const StatusBadge = ({ status }: { status: string }) => {
        const styles: Record<string, string> = {
            active: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
            draft: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
            closed: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
            pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
            rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
        };
        return (
            <Badge variant="outline" className={`${styles[status] || styles.draft} border-0 capitalize`}>
                {status}
            </Badge>
        );
    };

    // Bulk Selection State
    const [selectedJobIds, setSelectedJobIds] = useState<number[]>([]);

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedJobIds(jobs.map(job => job.id));
        } else {
            setSelectedJobIds([]);
        }
    };

    const handleSelectRow = (jobId: number, checked: boolean) => {
        if (checked) {
            setSelectedJobIds(prev => [...prev, jobId]);
        } else {
            setSelectedJobIds(prev => prev.filter(id => id !== jobId));
        }
    };

    const handleBulkStatusChange = async (status: string) => {
        if (selectedJobIds.length === 0) return;
        try {
            await axios.put('/admin/jobs/bulk-status', {
                job_ids: selectedJobIds,
                status
            });
            toast.success(`${selectedJobIds.length} jobs marked as ${status}`);
            setSelectedJobIds([]);
            fetchJobs();
        } catch (error) {
            toast.error("Failed to update jobs");
        }
    };

    const handleBulkDelete = async () => {
        if (selectedJobIds.length === 0) return;

        const confirmed = await confirm({
            title: "Delete Jobs",
            description: `Are you sure you want to delete ${selectedJobIds.length} jobs? This action cannot be undone.`,
            confirmText: "Delete Jobs",
            variant: "destructive",
        });

        if (!confirmed) return;

        try {
            await axios.post('/admin/jobs/bulk-delete', {
                job_ids: selectedJobIds
            });
            toast.success(`${selectedJobIds.length} jobs deleted`);
            setSelectedJobIds([]);
            fetchJobs();
        } catch (error) {
            toast.error("Failed to delete jobs");
        }
    };

    const handleDelete = async (jobId: number) => {
        const confirmed = await confirm({
            title: "Delete Job",
            description: "Are you sure you want to delete this job? This action cannot be undone.",
            confirmText: "Delete",
            variant: "destructive",
        });

        if (!confirmed) return;

        try {
            await axios.delete(`/admin/jobs/${jobId}`);
            toast.success("Job deleted successfully");
            fetchJobs();
        } catch (error) {
            console.error(error);
            toast.error("Failed to delete job");
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6 relative">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Job Management</h1>
                        <p className="text-muted-foreground">Monitor and manage all job listings.</p>
                    </div>
                    {/* ... existing buttons ... */}
                    <div className="flex gap-2">
                        <Button variant="outline">
                            <Download className="mr-2 h-4 w-4" /> Export
                        </Button>
                        <Button asChild>
                            <Link to="/dashboard/admin/jobs/new">
                                <Plus className="mr-2 h-4 w-4" /> Post New Job
                            </Link>
                        </Button>
                    </div>
                </div>

                <Tabs defaultValue={ownedFilter ? "mine" : "all"} onValueChange={(v) => setOwnedFilter(v === "mine")} className="w-full">
                    <TabsList className="bg-muted/50 p-1">
                        <TabsTrigger value="all" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">All Jobs on Platform</TabsTrigger>
                        <TabsTrigger value="mine" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Company Jobs</TabsTrigger>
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
                                placeholder="Search jobs, companies..."
                                className="pl-8"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <CollapsibleTrigger asChild className="md:hidden">
                            <Button variant="outline" className="gap-2">
                                <Filter className="h-4 w-4" />
                                <span >Filters</span>
                            </Button>
                        </CollapsibleTrigger>

                        {/* Desktop: Always Visible Filters */}
                        <div className="hidden md:flex gap-4 items-center">
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="closed">Closed</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Job Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="full-time">Full Time</SelectItem>
                                    <SelectItem value="part-time">Part Time</SelectItem>
                                    <SelectItem value="contract">Contract</SelectItem>
                                    <SelectItem value="remote">Remote</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button variant="ghost" size="icon" onClick={() => fetchJobs()}>
                                <Filter className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Mobile: Collapsible Filters */}
                    <CollapsibleContent className="md:hidden space-y-4 animate-in slide-in-from-top-2">
                        <div className="space-y-2">
                            <Label>Status</Label>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="closed">Closed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Job Type</Label>
                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Job Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="full-time">Full Time</SelectItem>
                                    <SelectItem value="part-time">Part Time</SelectItem>
                                    <SelectItem value="contract">Contract</SelectItem>
                                    <SelectItem value="remote">Remote</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <Button className="w-full" onClick={() => fetchJobs()}>
                            <Filter className="mr-2 h-4 w-4" /> Apply Filters
                        </Button>
                    </CollapsibleContent>
                </Collapsible>

                {/* Bulk Action Context Toolbar */}
                {selectedJobIds.length > 0 && (
                    <div className="bg-muted/50 border border-primary/20 p-2 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 sticky top-4 z-10 backdrop-blur-md">
                        <div className="flex items-center gap-2">
                            <Badge variant="default" className="bg-primary text-primary-foreground">
                                {selectedJobIds.length} Selected
                            </Badge>
                            <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setSelectedJobIds([])}>
                                Clear Selection
                            </Button>
                        </div>
                        <div className="flex items-center gap-1 sm:gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                            <Button size="sm" variant="outline" className="h-8 border-green-200 hover:bg-green-50 dark:border-green-900/50 dark:hover:bg-green-900/20 text-green-600" onClick={() => handleBulkStatusChange('active')}>
                                <CheckCircle className="mr-2 h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Approve</span>
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 border-red-200 hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-900/20 text-red-600" onClick={() => handleBulkStatusChange('rejected')}>
                                <Ban className="mr-2 h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Reject</span>
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/50" onClick={() => handleBulkStatusChange('closed')}>
                                <StopCircle className="mr-2 h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Close</span>
                            </Button>
                            <Button size="sm" variant="destructive" className="h-8" onClick={handleBulkDelete}>
                                <Trash2 className="mr-2 h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Delete</span>
                            </Button>
                        </div>
                    </div>
                )}

                {/* Table */}
                <div className="bg-card rounded-lg border overflow-hidden hidden md:block">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]">
                                    <input
                                        type="checkbox"
                                        className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                        checked={jobs.length > 0 && selectedJobIds.length === jobs.length}
                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                    />
                                </TableHead>
                                <TableHead>Job Title</TableHead>
                                <TableHead>Employer</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Posted</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8">
                                        Loading jobs...
                                    </TableCell>
                                </TableRow>
                            ) : jobs.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                        No jobs found matching your criteria.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                jobs.map((job) => (
                                    <TableRow
                                        key={job.id}
                                        className={`cursor-pointer hover:bg-muted/50 transition-colors ${job.is_featured ? 'bg-gold/5' : ''} ${selectedJobIds.includes(job.id) ? 'bg-muted' : ''}`}
                                        onClick={() => navigate(`/dashboard/admin/jobs/${job.id}`)}
                                    >
                                        <TableCell className="py-2" onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="checkbox"
                                                className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                                checked={selectedJobIds.includes(job.id)}
                                                onChange={(e) => handleSelectRow(job.id, e.target.checked)}
                                            />
                                        </TableCell>
                                        <TableCell className="py-2">
                                            <div className="flex items-center gap-2 leading-tight">
                                                <div className="font-medium">{job.title}</div>
                                                {job.is_featured && (
                                                    <Star className="h-3.5 w-3.5 text-gold fill-gold" />
                                                )}
                                            </div>
                                            <div className="text-[10px] leading-tight text-muted-foreground truncate max-w-[200px] mt-0.5">
                                                {job.description?.replace(/&nbsp;/g, ' ').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&rsquo;/g, "'").trim() || ''}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2">
                                            <div className="flex items-center gap-2">
                                                <Avatar className="h-6 w-6">
                                                    <AvatarFallback className="text-[10px]">{job.employer?.name?.[0]}</AvatarFallback>
                                                </Avatar>
                                                <div className="text-xs leading-none max-w-[150px]">
                                                    <div className="font-medium truncate">{job.employer?.company_name || job.employer?.name || 'N/A'}</div>
                                                    <div className="text-muted-foreground mt-0.5 truncate">{job.employer?.email}</div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2 whitespace-nowrap">
                                            <Badge variant="secondary" className="capitalize text-[10px] h-5">
                                                {job.job_type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="py-2 whitespace-nowrap">
                                            <div className="text-xs font-medium">
                                                {format(new Date(job.created_at), 'MMM d, yyyy')}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2 whitespace-nowrap">
                                            <StatusBadge status={job.status} />
                                        </TableCell>
                                        <TableCell className="py-2 text-right" onClick={(e) => e.stopPropagation()}>
                                            <Button variant="ghost" size="icon" asChild onClick={(e) => e.stopPropagation()}>
                                                <Link to={`/dashboard/admin/jobs/${job.id}`}>
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuItem asChild>
                                                        <Link to={`/dashboard/admin/jobs/${job.id}`}>
                                                            <Eye className="mr-2 h-4 w-4" /> View Details
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <Link to={`/dashboard/admin/jobs/${job.id}/edit`}>
                                                            <Edit className="mr-2 h-4 w-4" /> Edit Job
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        className={`cursor-pointer ${job.is_featured ? 'text-muted-foreground' : 'text-gold'}`}
                                                        onClick={() => handleToggleFeatured(job.id, job.is_featured)}
                                                    >
                                                        <Star className={`mr-2 h-4 w-4 ${job.is_featured ? '' : 'fill-gold'}`} />
                                                        {job.is_featured ? 'Remove Featured' : 'Mark as Featured'}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    {job.status === 'active' ? (
                                                        <DropdownMenuItem
                                                            className="text-red-500 cursor-pointer"
                                                            onClick={() => handleStatusChange(job.id, 'closed')}
                                                        >
                                                            <Ban className="mr-2 h-4 w-4" /> Close Job
                                                        </DropdownMenuItem>
                                                    ) : (
                                                        <DropdownMenuItem
                                                            className="text-green-500 cursor-pointer"
                                                            onClick={() => handleStatusChange(job.id, 'active')}
                                                        >
                                                            <CheckCircle className="mr-2 h-4 w-4" /> Activate Job
                                                        </DropdownMenuItem>
                                                    )}
                                                    <DropdownMenuItem
                                                        className="text-red-500 cursor-pointer"
                                                        onClick={() => handleDelete(job.id)}
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                    </DropdownMenuItem>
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
                    {loading ? (
                        <div className="text-center py-8">Loading jobs...</div>
                    ) : jobs.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No jobs found matching your criteria.
                        </div>
                    ) : (
                        jobs.map((job) => (
                            <div
                                key={job.id}
                                className={`bg-card border rounded-lg p-4 flex flex-col gap-3 ${job.is_featured ? 'ring-1 ring-gold/50 bg-gold/5' : ''} ${selectedJobIds.includes(job.id) ? 'ring-2 ring-primary' : ''}`}
                                onClick={() => navigate(`/dashboard/admin/jobs/${job.id}`)}
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex gap-3">
                                        <div onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="checkbox"
                                                className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4 mt-1"
                                                checked={selectedJobIds.includes(job.id)}
                                                onChange={(e) => handleSelectRow(job.id, e.target.checked)}
                                            />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h4 className="font-semibold text-base line-clamp-1">{job.title}</h4>
                                                {job.is_featured && <Star className="h-3.5 w-3.5 text-gold fill-gold" />}
                                            </div>
                                            <div className="flex items-center gap-1.5 mt-1">
                                                <Avatar className="h-5 w-5">
                                                    <AvatarFallback className="text-[10px]">{job.employer?.name?.[0]}</AvatarFallback>
                                                </Avatar>
                                                <span className="text-xs text-muted-foreground">{job.employer?.company_name || job.employer?.name}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div onClick={(e) => e.stopPropagation()}>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-2">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem asChild>
                                                    <Link to={`/dashboard/admin/jobs/${job.id}`}>
                                                        <Eye className="mr-2 h-4 w-4" /> View Details
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem asChild>
                                                    <Link to={`/dashboard/admin/jobs/${job.id}/edit`}>
                                                        <Edit className="mr-2 h-4 w-4" /> Edit Job
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    className={`cursor-pointer ${job.is_featured ? 'text-muted-foreground' : 'text-gold'}`}
                                                    onClick={() => handleToggleFeatured(job.id, job.is_featured)}
                                                >
                                                    <Star className={`mr-2 h-4 w-4 ${job.is_featured ? '' : 'fill-gold'}`} />
                                                    {job.is_featured ? 'Remove Featured' : 'Mark as Featured'}
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                {job.status === 'active' ? (
                                                    <DropdownMenuItem
                                                        className="text-red-500 cursor-pointer"
                                                        onClick={() => handleStatusChange(job.id, 'closed')}
                                                    >
                                                        <Ban className="mr-2 h-4 w-4" /> Close Job
                                                    </DropdownMenuItem>
                                                ) : (
                                                    <DropdownMenuItem
                                                        className="text-green-500 cursor-pointer"
                                                        onClick={() => handleStatusChange(job.id, 'active')}
                                                    >
                                                        <CheckCircle className="mr-2 h-4 w-4" /> Activate Job
                                                    </DropdownMenuItem>
                                                )}
                                                <DropdownMenuItem
                                                    className="text-red-500 cursor-pointer"
                                                    onClick={() => handleDelete(job.id)}
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 justify-between border-t pt-3 mt-1">
                                    <div className="flex gap-2">
                                        <StatusBadge status={job.status} />
                                        <Badge variant="outline" className="text-[10px] h-5">{job.job_type}</Badge>
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {format(new Date(job.created_at), 'MMM d')}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Unified Pagination */}
                <DataTablePagination
                    total={paginationData.total}
                    from={paginationData.from}
                    to={paginationData.to}
                    currentPage={page}
                    lastPage={totalPages}
                    perPage={perPage}
                    onPageChange={setPage}
                    onPerPageChange={(v) => {
                        setPerPage(v);
                        setPage(1);
                    }}
                />
            </div>
        </DashboardLayout >
    );
};

export default AdminJobs;
