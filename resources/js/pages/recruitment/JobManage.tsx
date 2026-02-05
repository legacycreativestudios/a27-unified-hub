import { useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Link, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import {
    Edit, Eye, Users, MoreVertical, Plus,
    Trash2, StopCircle, Search, Briefcase
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useJobs, Job } from "@/hooks/useJobs";
import { useConfirm } from "@/hooks/useConfirm";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";


const JobManage = () => {
    const navigate = useNavigate();
    const { jobs, isLoading, fetchMyJobs, closeJob, deleteJob } = useJobs();
    const { confirm } = useConfirm();

    useEffect(() => {
        fetchMyJobs();
    }, [fetchMyJobs]);

    const handleCloseJob = async (id: number) => {
        const isConfirmed = await confirm({
            title: "Close Job Listing",
            description: "Are you sure you want to close this job? Candidates will no longer be able to apply.",
            confirmText: "Close Job",
        });

        if (isConfirmed) {
            const success = await closeJob(id);
            if (success) {
                toast.success("Job closed successfully");
                fetchMyJobs();
            } else {
                toast.error("Failed to close job");
            }
        }
    };

    const handleDeleteJob = async (id: number) => {
        const isConfirmed = await confirm({
            title: "Delete Job Listing",
            description: "Are you sure you want to DELETE this job? This action cannot be undone.",
            variant: "destructive",
            confirmText: "Delete",
        });

        if (isConfirmed) {
            const success = await deleteJob(id);
            if (success) {
                toast.success("Job deleted successfully");
                fetchMyJobs();
            } else {
                // Error is handled by hook but we can show generic msg
            }
        }
    };

    // Bulk Selection State
    const [selectedJobIds, setSelectedJobIds] = useState<number[]>([]);



    const handleSelectRow = (jobId: number, checked: boolean) => {
        if (checked) {
            setSelectedJobIds((prev: number[]) => [...prev, jobId]);
        } else {
            setSelectedJobIds((prev: number[]) => prev.filter((id: number) => id !== jobId));
        }
    };

    const handleBulkAction = async (action: 'close' | 'delete') => {
        if (selectedJobIds.length === 0) return;

        const actionLabel = action === 'close' ? 'close' : 'DELETE';
        const isConfirmed = await confirm({
            title: `Bulk ${action === 'close' ? 'Close' : 'Delete'} Jobs`,
            description: `Are you sure you want to ${actionLabel} ${selectedJobIds.length} jobs? ${action === 'delete' ? 'This cannot be undone.' : ''}`,
            variant: action === 'delete' ? "destructive" : "default",
            confirmText: action === 'close' ? "Close Jobs" : "Delete Jobs",
        });

        if (!isConfirmed) return;

        try {
            await axios.post('/bulk', {
                job_ids: selectedJobIds,
                action
            });
            toast.success(`${selectedJobIds.length} jobs ${action}d successfully`);
            setSelectedJobIds([]);
            fetchMyJobs();
        } catch (error) {
            toast.error(`Failed to ${action} jobs`);
        }
    };

    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft' | 'pending' | 'closed'>('all');

    const filteredJobs = jobs.filter(job => {
        if (statusFilter === 'all') return true;
        return job.status === statusFilter;
    });

    return (
        <DashboardLayout>
            <div className="space-y-6 relative">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Manage Jobs</h1>
                        <p className="text-muted-foreground">Overview of your posted job listings.</p>
                    </div>
                    <Button asChild>
                        <Link to="/dashboard/recruitment/jobs/new">
                            <Plus className="mr-2 h-4 w-4" /> Post New Job
                        </Link>
                    </Button>
                </div>



                <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)} className="w-full">
                    <TabsList>
                        <TabsTrigger value="all">All Jobs</TabsTrigger>
                        <TabsTrigger value="active">Active</TabsTrigger>
                        <TabsTrigger value="draft">Drafts</TabsTrigger>
                        <TabsTrigger value="pending">Pending</TabsTrigger>
                        <TabsTrigger value="closed">Closed</TabsTrigger>
                    </TabsList>
                </Tabs>

                {/* Bulk Action Context Toolbar */}
                {selectedJobIds.length > 0 && (
                    <div className="bg-muted/50 border border-primary/20 p-2 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 sticky top-4 z-10 backdrop-blur-md mb-4">
                        <div className="flex items-center gap-2">
                            <Badge variant="default" className="bg-primary text-primary-foreground">
                                {selectedJobIds.length} Selected
                            </Badge>
                            <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setSelectedJobIds([])}>
                                Clear Selection
                            </Button>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" className="border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/50" onClick={() => handleBulkAction('close')}>
                                <StopCircle className="mr-2 h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Close Selected</span>
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleBulkAction('delete')}>
                                <Trash2 className="mr-2 h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Delete Selected</span>
                            </Button>
                        </div>
                    </div>
                )}

                <div className="bg-card border rounded-xl">
                    <div className="p-4 border-b flex items-center gap-3">
                        <Search className="h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search your jobs..."
                            className="max-w-xs border-none shadow-none focus-visible:ring-0 px-0"
                        />
                    </div>

                    {isLoading ? (
                        <div className="flex items-center justify-center p-12">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : filteredJobs.length === 0 ? (
                        <div className="text-center py-16">
                            {statusFilter === 'all' ? (
                                <>
                                    <div className="bg-muted/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Briefcase className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <h3 className="text-lg font-semibold">No jobs posted yet</h3>
                                    <p className="text-muted-foreground mb-4">Create your first job listing to find talent.</p>
                                    <Button asChild variant="outline">
                                        <Link to="/dashboard/recruitment/jobs/new">Post a Job</Link>
                                    </Button>
                                </>
                            ) : (
                                <p className="text-muted-foreground">No {statusFilter} jobs found.</p>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="hidden md:block">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[50px]">
                                                <input
                                                    type="checkbox"
                                                    className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                                    checked={filteredJobs.length > 0 && selectedJobIds.length === filteredJobs.length && filteredJobs.every(j => selectedJobIds.includes(j.id))} // Check strict equality for filtered
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            // Select visual items
                                                            setSelectedJobIds(filteredJobs.map(j => j.id));
                                                        } else {
                                                            setSelectedJobIds([]);
                                                        }
                                                    }}
                                                />
                                            </TableHead>

                                            <TableHead className="w-[300px]">Job Title</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Applicants</TableHead>
                                            <TableHead>Posted</TableHead>
                                            <TableHead>Expires</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredJobs.map((job: Job) => (
                                            <TableRow
                                                key={job.id}
                                                className={`cursor-pointer hover:bg-muted/50 transition-colors group ${selectedJobIds.includes(job.id) ? 'bg-muted' : ''}`}
                                                onClick={() => navigate(`/dashboard/recruitment/employer/jobs/${job.id}`)}
                                            >
                                                <TableCell onClick={(e) => e.stopPropagation()}>
                                                    <input
                                                        type="checkbox"
                                                        className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                                        checked={selectedJobIds.includes(job.id)}
                                                        onChange={(e) => handleSelectRow(job.id, e.target.checked)}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium">
                                                        <Link to={`/dashboard/recruitment/employer/jobs/${job.id}`} className="hover:underline">
                                                            {job.title}
                                                        </Link>
                                                    </div>
                                                    <div className="text-xs text-muted-foreground mt-0.5">
                                                        {[job.city, job.state].filter(Boolean).join(', ')}
                                                        {(job.city || job.state) && ' • '}
                                                        {job.job_type}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground truncate max-w-[300px] mt-1">
                                                        {(job.excerpt || job.description || '').replace(/<[^>]*>/g, '')}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={job.status === 'active' ? 'default' : 'secondary'}>
                                                        {job.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Users className="h-4 w-4 text-muted-foreground" />
                                                        <span>{job.applications_count}</span>
                                                        {job.applications_count > 0 && (
                                                            <Link
                                                                to={`/dashboard/recruitment/employer/applications?job=${job.id}`}
                                                                className="text-xs text-primary hover:underline"
                                                            >
                                                                View
                                                            </Link>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>{format(new Date(job.created_at), 'MMM d, yyyy')}</TableCell>
                                                <TableCell>
                                                    {job.expires_at ? format(new Date(job.expires_at), 'MMM d, yyyy') : '-'}
                                                </TableCell>
                                                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon">
                                                                <MoreVertical className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuItem asChild>
                                                                <Link to={`/dashboard/recruitment/employer/jobs/${job.id}`}>
                                                                    <Eye className="mr-2 h-4 w-4" /> View Insights
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link to={`/dashboard/recruitment/jobs/${job.id}/edit`}>
                                                                    <Edit className="mr-2 h-4 w-4" /> Edit Job
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link to={`/dashboard/recruitment/employer/applications?job=${job.id}`}>
                                                                    <Users className="mr-2 h-4 w-4" /> View Applicants
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            {job.status === 'active' && (
                                                                <DropdownMenuItem onClick={() => handleCloseJob(job.id)}>
                                                                    <StopCircle className="mr-2 h-4 w-4" /> Close Job
                                                                </DropdownMenuItem>
                                                            )}
                                                            <DropdownMenuItem onClick={() => handleDeleteJob(job.id)} className="text-destructive focus:text-destructive">
                                                                <Trash2 className="mr-2 h-4 w-4" /> Delete Job
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="md:hidden space-y-4 p-4">
                                {filteredJobs.map((job: Job) => (
                                    <div
                                        key={job.id}
                                        className={`bg-card border rounded-lg p-4 flex flex-col gap-3 ${selectedJobIds.includes(job.id) ? 'ring-2 ring-primary' : ''}`}
                                        onClick={() => navigate(`/dashboard/recruitment/employer/jobs/${job.id}`)}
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
                                                    <h4 className="font-semibold text-base line-clamp-1">
                                                        {job.title}
                                                    </h4>
                                                    <p className="text-xs text-muted-foreground mt-0.5">
                                                        {[job.city, job.state].filter(Boolean).join(', ')} • {job.job_type}
                                                    </p>
                                                </div>
                                            </div>
                                            <div onClick={(e) => e.stopPropagation()}>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-2">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                        <DropdownMenuItem asChild>
                                                            <Link to={`/dashboard/recruitment/employer/jobs/${job.id}`}>
                                                                <Eye className="mr-2 h-4 w-4" /> View Insights
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link to={`/dashboard/recruitment/jobs/${job.id}/edit`}>
                                                                <Edit className="mr-2 h-4 w-4" /> Edit Job
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link to={`/dashboard/recruitment/employer/applications?job=${job.id}`}>
                                                                <Users className="mr-2 h-4 w-4" /> View Applicants
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        {job.status === 'active' && (
                                                            <DropdownMenuItem onClick={() => handleCloseJob(job.id)}>
                                                                <StopCircle className="mr-2 h-4 w-4" /> Close Job
                                                            </DropdownMenuItem>
                                                        )}
                                                        <DropdownMenuItem onClick={() => handleDeleteJob(job.id)} className="text-destructive focus:text-destructive">
                                                            <Trash2 className="mr-2 h-4 w-4" /> Delete Job
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 justify-between border-t pt-3 mt-1">
                                            <Badge variant={job.status === 'active' ? 'default' : 'secondary'} className="capitalize text-xs">
                                                {job.status}
                                            </Badge>

                                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                <div className="flex items-center gap-1.5">
                                                    <Users className="h-3.5 w-3.5" />
                                                    <span>{job.applications_count} Apps</span>
                                                </div>
                                                <div>
                                                    {format(new Date(job.created_at), 'MMM d')}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </DashboardLayout >
    );
};



export default JobManage;
