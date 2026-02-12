import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
// import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Eye, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import axios from "axios";
import { useConfirm } from "@/hooks/useConfirm";

const StaffJobQueue = () => {
    const [jobs, setJobs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { confirm, prompt } = useConfirm();

    const fetchPendingJobs = async () => {
        setIsLoading(true);
        try {
            const { data } = await axios.get("/staff/queue?type=jobs");
            // The API returns { items: [...], counts: {...} }
            setJobs(data.items.filter((item: any) => item.type === 'job'));
        } catch (error) {
            console.error("Failed to fetch pending jobs", error);
            toast.error("Failed to load pending jobs");
        } finally {
            setIsLoading(false);
        }
    };

    // Replace with actual API call
    useState(() => {
        // This is effectively useEffect with empty deps but running once
    });

    useEffect(() => {
        fetchPendingJobs();
    }, []);

    const handleApprove = async (id: number) => {
        const isConfirmed = await confirm({
            title: "Approve Job Listing",
            description: "Are you sure you want to approve this job? It will go live immediately.",
            confirmText: "Approve",
        });

        if (!isConfirmed) return;

        try {
            await axios.post(`/staff/approve/job/${id}`);
            toast.success("Job approved successfully");
            setJobs(prev => prev.filter(j => j.id !== id));
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to approve job");
        }
    };

    const handleReject = async (id: number) => {
        const reason = await prompt({
            title: "Reject Job Listing",
            description: "Please provide a reason for rejection:",
            placeholder: "Reason...",
            confirmText: "Reject",
            variant: "destructive",
        });

        if (!reason) return;

        try {
            await axios.post(`/staff/reject/job/${id}`, { reason });
            toast.success("Job rejected");
            setJobs(prev => prev.filter(j => j.id !== id));
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to reject job");
        }
    };

    return (
        <DashboardLayout>
            <div className="p-6 space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Job Review Queue</h1>
                    <p className="text-muted-foreground">Review and approve pending job postings.</p>
                </div>

                {/* Desktop Table */}
                <div className="bg-card border rounded-xl hidden md:block">
                    {/* Filter/Search bar placeholder */}
                    <div className="p-4 border-b">
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="bg-orange-500/10 text-orange-600 border-orange-200">
                                {jobs.length} Pending
                            </Badge>
                        </div>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Job Details</TableHead>
                                <TableHead>Company</TableHead>
                                <TableHead>Posted</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                                        Loading queue...
                                    </TableCell>
                                </TableRow>
                            ) : jobs.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                                        No pending jobs to review.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                jobs.map((job) => (
                                    <TableRow key={job.id}>
                                        <TableCell className="py-2">
                                            <div>
                                                <p className="font-medium text-base">{job.title}</p>
                                                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                                    <span>{job.details?.location || job.location}</span>
                                                    <span>•</span>
                                                    <span>{job.details?.salary || job.salary}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2">
                                            <span className="font-medium">{job.subtitle || job.company}</span>
                                        </TableCell>
                                        <TableCell className="py-2">
                                            {format(new Date(job.raw_date || job.posted_at), "MMM d, h:mm a")}
                                        </TableCell>
                                        <TableCell className="py-2 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button size="sm" variant="outline" asChild>
                                                    <Link to={`/jobs/${job.id}`}>
                                                        <Eye className="h-4 w-4 mr-1" /> View
                                                    </Link>
                                                </Button>
                                                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleApprove(job.id)}>
                                                    <CheckCircle className="h-4 w-4 mr-1" /> Approve
                                                </Button>
                                                <Button size="sm" variant="destructive" onClick={() => handleReject(job.id)}>
                                                    <XCircle className="h-4 w-4 mr-1" /> Reject
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="bg-orange-500/10 text-orange-600 border-orange-200">
                            {jobs.length} Pending
                        </Badge>
                    </div>

                    {isLoading ? (
                        <div className="text-center py-10 text-muted-foreground">Loading queue...</div>
                    ) : jobs.length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground">No pending jobs to review.</div>
                    ) : (
                        jobs.map((job) => (
                            <div key={job.id} className="bg-card border rounded-lg p-4 flex flex-col gap-4">
                                <div>
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-medium text-base">{job.title}</h3>
                                        <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                                            {format(new Date(job.raw_date || job.posted_at), "MMM d, h:mm a")}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-1">{job.subtitle || job.company}</p>
                                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                                        <span>{job.details?.location || job.location}</span>
                                        <span>•</span>
                                        <span>{job.details?.salary || job.salary}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 pt-2 border-t">
                                    <Button size="sm" variant="outline" className="flex-1" asChild>
                                        <Link to={`/jobs/${job.id}`}>
                                            <Eye className="h-4 w-4 mr-1" /> View
                                        </Link>
                                    </Button>
                                    <Button size="sm" className="bg-green-600 hover:bg-green-700 flex-1" onClick={() => handleApprove(job.id)}>
                                        <CheckCircle className="h-4 w-4 mr-1" /> Approve
                                    </Button>
                                    <Button variant="destructive" size="icon" onClick={() => handleReject(job.id)}>
                                        <XCircle className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default StaffJobQueue;
