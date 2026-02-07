import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { Input } from "@/components/ui/input";
import {
    Search,
    Filter,
    Download,
    DollarSign,
    CheckCircle,
    Clock,
    FileText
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
            company_name: string;
        }
    };
    applicant: {
        name: string;
        email: string;
    };
    commission_amount: number;
    status: string;
    accepted_at: string;
}

interface Stats {
    total_collected: number;
    total_pending: number;
}

const AdminCommissions = () => {
    const [commissions, setCommissions] = useState<Commission[]>([]);
    const [stats, setStats] = useState<Stats>({ total_collected: 0, total_pending: 0 });
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchCommissions();
    }, []);

    const fetchCommissions = async () => {
        try {
            const response = await axios.get('/admin/recruitment/commissions');
            setCommissions(response.data.commissions.data);
            setStats(response.data.stats);
        } catch (error) {
            console.error("Error fetching commissions:", error);
            toast.error("Failed to load commissions");
        } finally {
            setLoading(false);
        }
    };

    const filteredCommissions = commissions.filter(c =>
        c.job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.job.employer.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.applicant.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
    };

    if (loading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Commissions</h1>
                        <p className="text-muted-foreground mt-1">Track and manage recruitment success fees.</p>
                    </div>
                    <Button variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        Export Report
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Revenue (Hired)</CardTitle>
                            <DollarSign className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(stats.total_collected)}</div>
                            <p className="text-xs text-muted-foreground">Recognized revenue from placements</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending (Offered)</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(stats.total_pending)}</div>
                            <p className="text-xs text-muted-foreground">Potential revenue from outstanding offers</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Search & Filter */}
                <div className="flex gap-4">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search employer, candidate or job..."
                            className="pl-8"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filter</Button>
                </div>

                {/* Desktop Table View */}
                <Card className="hidden md:block">
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date Accepted</TableHead>
                                    <TableHead>Employer</TableHead>
                                    <TableHead>Candidate</TableHead>
                                    <TableHead>Job Title</TableHead>
                                    <TableHead>Commission</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredCommissions.map((commission) => (
                                    <TableRow key={commission.id}>
                                        <TableCell>{commission.accepted_at ? format(new Date(commission.accepted_at), 'MMM d, yyyy') : '-'}</TableCell>
                                        <TableCell>
                                            <div className="font-medium">{commission.job.employer.company_name}</div>
                                            <div className="text-xs text-muted-foreground">{commission.job.employer.name}</div>
                                        </TableCell>
                                        <TableCell>{commission.applicant.name}</TableCell>
                                        <TableCell>{commission.job.title}</TableCell>
                                        <TableCell className="font-bold">{formatCurrency(commission.commission_amount)}</TableCell>
                                        <TableCell>
                                            <Badge variant={commission.status === 'hired' ? 'default' : 'secondary'}>
                                                {commission.status.toUpperCase()}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm">
                                                <FileText className="h-4 w-4" />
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
                    {filteredCommissions.map((commission) => (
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
                                        {commission.status.toUpperCase()}
                                    </Badge>
                                </div>

                                <div className="grid gap-2 text-sm pt-2 border-t">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Employer:</span>
                                        <span className="font-medium">{commission.job.employer.company_name || commission.job.employer.name}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Candidate:</span>
                                        <span className="font-medium">{commission.applicant.name}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Job Title:</span>
                                        <span className="font-medium">{commission.job.title}</span>
                                    </div>
                                </div>

                                <div className="pt-2 flex gap-2">
                                    <Button variant="outline" size="sm" className="w-full gap-2">
                                        <FileText className="h-4 w-4" />
                                        Invoice
                                    </Button>
                                    <Button variant="outline" size="sm" className="w-full gap-2">
                                        Details
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {filteredCommissions.length === 0 && !loading && (
                    <div className="bg-card border rounded-xl p-12 text-center text-muted-foreground shadow-sm">
                        No commissions found matching your search.
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default AdminCommissions;
