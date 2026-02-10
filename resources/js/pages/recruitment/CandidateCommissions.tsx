import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import {
    Download,
    DollarSign,
    Clock,
    Briefcase,
    Building2
} from "lucide-react";
import axios from "axios";
import { format } from "date-fns";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface Commission {
    id: number;
    job: {
        title: string;
        employer: {
            name: string;
        };
    };
    commission_amount: number;
    status: string;
    accepted_at: string;
}

interface Stats {
    total_due: number;
    total_pending: number;
}

const CandidateCommissions = () => {
    const [commissions, setCommissions] = useState<Commission[]>([]);
    const [stats, setStats] = useState<Stats>({ total_due: 0, total_pending: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCommissions();
    }, []);

    const fetchCommissions = async () => {
        try {
            const response = await axios.get('/candidate/commissions');
            setCommissions(response.data.commissions.data);
            setStats(response.data.stats);
        } catch (error) {
            console.error("Error fetching commissions:", error);
            toast.error("Failed to load fee history");
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
    };

    if (loading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Placement Fees</h1>
                        <p className="text-muted-foreground mt-1">Overview of your agency placement fees and invoices.</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Fees (Due/Paid)</CardTitle>
                            <DollarSign className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(stats.total_due)}</div>
                            <p className="text-xs text-muted-foreground">Placement fees for successful hires</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending Offers</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(stats.total_pending)}</div>
                            <p className="text-xs text-muted-foreground">Estimated fees for outstanding offers</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Desktop Table View */}
                <Card className="hidden md:block">
                    <CardHeader>
                        <CardTitle>Fee History</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date Accepted</TableHead>
                                    <TableHead>Job Title</TableHead>
                                    <TableHead>Employer</TableHead>
                                    <TableHead>Fee Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Invoice</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {commissions.map((commission) => (
                                    <TableRow key={commission.id}>
                                        <TableCell>{commission.accepted_at ? format(new Date(commission.accepted_at), 'MMM d, yyyy') : '-'}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Briefcase className="h-4 w-4 text-muted-foreground" />
                                                {commission.job.title}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Building2 className="h-4 w-4 text-muted-foreground" />
                                                {commission.job.employer?.name || "N/A"}
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-bold">{formatCurrency(commission.commission_amount)}</TableCell>
                                        <TableCell>
                                            <Badge variant={commission.status === 'hired' ? 'default' : 'secondary'}>
                                                {commission.status === 'hired' ? 'DUE' : commission.status.toUpperCase()}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm">
                                                <Download className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                    <h2 className="font-semibold text-lg px-1">Fee History</h2>
                    {commissions.map((commission) => (
                        <Card key={commission.id} className="border-border/50">
                            <CardContent className="p-4 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                            {commission.accepted_at ? format(new Date(commission.accepted_at), 'MMM d, yyyy') : '-'}
                                        </div>
                                        <div className="font-bold text-lg">{formatCurrency(commission.commission_amount)}</div>
                                    </div>
                                    <Badge variant={commission.status === 'hired' ? 'default' : 'secondary'}>
                                        {commission.status === 'hired' ? 'DUE' : commission.status.toUpperCase()}
                                    </Badge>
                                </div>

                                <div className="grid gap-2 text-sm pt-2 border-t">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Job Title:</span>
                                        <span className="font-medium">{commission.job.title}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Employer:</span>
                                        <span className="font-medium">{commission.job.employer?.name || "N/A"}</span>
                                    </div>
                                </div>

                                <Button variant="outline" size="sm" className="w-full gap-2">
                                    <Download className="h-4 w-4" />
                                    Download Invoice
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {commissions.length === 0 && !loading && (
                    <div className="bg-card border rounded-xl p-12 text-center text-muted-foreground shadow-sm">
                        No fee history found.
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default CandidateCommissions;
