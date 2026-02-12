import {
    DollarSign,
    TrendingUp,
    Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { useAdmin } from "@/hooks/useAdmin";

import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const AdminFinance = () => {
    const { isAdmin } = useAuth();
    if (!isAdmin) return <Navigate to="/dashboard/admin" replace />;

    const { fetchStats, fetchTransactions, formatCurrency, stats } = useAdmin();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            await fetchStats();
            const txData = await fetchTransactions({ per_page: 5 });
            if (txData && txData.data) {
                setTransactions(txData.data);
            }
            setIsLoading(false);
        };
        loadData();
    }, [fetchStats, fetchTransactions]);

    const revenueStat = stats?.overview.find(s => s.label.includes('Revenue'));
    const userFloatStat = stats?.overview.find(s => s.label.includes('User Float'));

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold font-heading">
                            Finance & Revenue
                        </h1>
                        <p className="text-muted-foreground">
                            Track platform earnings and transactions
                        </p>
                    </div>
                </div>

                {/* Finance Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                            <DollarSign className="text-emerald-500 w-4 h-4" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {revenueStat ? formatCurrency(revenueStat.value) : formatCurrency(0)}
                            </div>
                            <p className="text-xs text-muted-foreground">{revenueStat?.change || 'This Month'}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Total User Float</CardTitle>
                            <Users className="text-indigo-500 w-4 h-4" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {userFloatStat ? formatCurrency(userFloatStat.value) : formatCurrency(0)}
                            </div>
                            <p className="text-xs text-muted-foreground">Total balance in user wallets (System Liability)</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Avg. Subscription</CardTitle>
                            <TrendingUp className="text-amber-500 w-4 h-4" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">₦0</div>
                            <p className="text-xs text-muted-foreground">Coming soon</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Transactions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Transactions</CardTitle>
                        <CardDescription>Latest payments and invoices across the platform</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="space-y-4">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />
                                ))}
                            </div>
                        ) : (
                            <>
                                {/* Desktop Table */}
                                <div className="hidden md:block text-xs">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Reference</TableHead>
                                                <TableHead>User / Company</TableHead>
                                                <TableHead>Description</TableHead>
                                                <TableHead>Amount</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Date</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {transactions.length > 0 ? (
                                                transactions.map((tx) => (
                                                    <TableRow key={tx.id}>
                                                        <TableCell className="py-2 font-medium text-xs">
                                                            {tx.reference}
                                                        </TableCell>
                                                        <TableCell className="py-2">
                                                            <div className="flex flex-col">
                                                                <span>{tx.wallet?.user?.name || 'Unknown User'}</span>
                                                                <span className="text-xs text-muted-foreground">{tx.wallet?.user?.email}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-2">{tx.description}</TableCell>
                                                        <TableCell className={cn("py-2", tx.type === 'credit' ? 'text-emerald-600' : 'text-red-600')}>
                                                            {tx.type === 'credit' ? '+' : '-'} {formatCurrency(Math.abs(tx.amount))}
                                                        </TableCell>
                                                        <TableCell className="py-2">
                                                            <Badge
                                                                variant="outline"
                                                                className={
                                                                    tx.status === 'completed' || tx.status === 'successful' ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10' :
                                                                        tx.status === 'pending' ? 'text-amber-500 border-amber-500/20 bg-amber-500/10' :
                                                                            'text-red-500 border-red-500/20 bg-red-500/10'
                                                                }
                                                            >
                                                                {tx.status}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="py-2 text-right text-muted-foreground text-xs">
                                                            {new Date(tx.created_at).toLocaleDateString()}
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                                        No transactions found yet.
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>

                                {/* Mobile List View */}
                                <div className="md:hidden space-y-4">
                                    {transactions.length > 0 ? (
                                        transactions.map((tx) => (
                                            <div key={tx.id} className="bg-muted/30 border rounded-lg p-3 flex flex-col gap-2">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <div className="font-medium text-sm">{tx.wallet?.user?.name || 'Unknown User'}</div>
                                                        <div className="text-xs text-muted-foreground">{tx.description}</div>
                                                    </div>
                                                    <div className={`font-bold text-sm ${tx.type === 'credit' ? 'text-emerald-600' : 'text-red-600'}`}>
                                                        {tx.type === 'credit' ? '+' : '-'} {formatCurrency(Math.abs(tx.amount))}
                                                    </div>
                                                </div>

                                                <div className="flex justify-between items-center pt-2 border-t mt-1">
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            tx.status === 'completed' || tx.status === 'successful' ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10 text-[10px]' :
                                                                tx.status === 'pending' ? 'text-amber-500 border-amber-500/20 bg-amber-500/10 text-[10px]' :
                                                                    'text-red-500 border-red-500/20 bg-red-500/10 text-[10px]'
                                                        }
                                                    >
                                                        {tx.status}
                                                    </Badge>
                                                    <span className="text-[10px] text-muted-foreground">
                                                        {new Date(tx.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-8 text-muted-foreground">
                                            No transactions found yet.
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
};

export default AdminFinance;
