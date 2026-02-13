import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    Search, MoreHorizontal,
    Eye, Trash2, Loader2, CheckCircle, Clock
} from "lucide-react";
import DataTablePagination from "@/components/dashboard/DataTablePagination";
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
import axios from "axios";
import { toast } from "sonner";
import { format } from "date-fns";
import { useConfirm } from "@/hooks/useConfirm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

const AdminInquiries = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [inquiries, setInquiries] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
    const [typeFilter, setTypeFilter] = useState(searchParams.get("type") || "all");
    const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "all");
    const [page, setPage] = useState(parseInt(searchParams.get("page") || "1"));
    const [perPage, setPerPage] = useState(parseInt(searchParams.get("per_page") || "20"));
    const [totalPages, setTotalPages] = useState(1);
    const [paginationData, setPaginationData] = useState({ total: 0, from: 0, to: 0 });

    const [selectedInquiry, setSelectedInquiry] = useState<any>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [adminNotes, setAdminNotes] = useState("");
    const [isUpdating, setIsUpdating] = useState(false);
    const { confirm } = useConfirm();

    const fetchInquiries = async () => {
        setIsLoading(true);
        try {
            const params: any = {
                page,
                per_page: perPage
            };
            if (searchTerm) params.search = searchTerm;
            if (typeFilter !== "all") params.type = typeFilter;
            if (statusFilter !== "all") params.status = statusFilter;

            const { data } = await axios.get("/inquiries", { params });
            setInquiries(data.data || []);
            setTotalPages(data.last_page || 1);
            setPaginationData({
                total: data.total || 0,
                from: data.from || 0,
                to: data.to || 0
            });

            // Update URL
            const urlParams: any = {};
            if (page > 1) urlParams.page = String(page);
            if (perPage !== 20) urlParams.per_page = String(perPage);
            if (searchTerm) urlParams.search = searchTerm;
            if (typeFilter !== "all") urlParams.type = typeFilter;
            if (statusFilter !== "all") urlParams.status = statusFilter;
            setSearchParams(urlParams, { replace: true });

        } catch (error) {
            toast.error("Failed to load inquiries");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchInquiries();
        }, 300);
        return () => clearTimeout(timer);
    }, [typeFilter, statusFilter, searchTerm, page, perPage, setSearchParams]);

    const handleUpdateStatus = async (id: number, status: string) => {
        try {
            await axios.put(`/inquiries/${id}`, { status });
            toast.success("Status updated");
            fetchInquiries();
            if (selectedInquiry?.id === id) {
                setSelectedInquiry({ ...selectedInquiry, status });
            }
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const handleSaveNotes = async () => {
        if (!selectedInquiry) return;
        setIsUpdating(true);
        try {
            await axios.put(`/inquiries/${selectedInquiry.id}`, {
                admin_notes: adminNotes
            });
            toast.success("Notes saved");
            fetchInquiries();
            setIsDetailsOpen(false);
        } catch (error) {
            toast.error("Failed to save notes");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDelete = async (id: number) => {
        const confirmed = await confirm({
            title: "Delete Inquiry",
            description: "Are you sure you want to delete this inquiry permanently?",
            confirmText: "Delete",
            variant: "destructive",
        });
        if (!confirmed) return;
        try {
            await axios.delete(`/inquiries/${id}`);
            toast.success("Inquiry deleted");
            fetchInquiries();
        } catch (error) {
            toast.error("Failed to delete inquiry");
        }
    };

    const openDetails = (inquiry: any) => {
        setSelectedInquiry(inquiry);
        setAdminNotes(inquiry.admin_notes || "");
        setIsDetailsOpen(true);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'new': return <Badge variant="destructive">New</Badge>;
            case 'read': return <Badge variant="secondary">Read</Badge>;
            case 'responded': return <Badge variant="default" className="bg-green-600">Responded</Badge>;
            case 'closed': return <Badge variant="outline">Closed</Badge>;
            default: return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const filteredInquiries = inquiries; // Filtering is handled server-side now

    return (
        <DashboardLayout>
            <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Universal Inquiries</h1>
                        <p className="text-muted-foreground">Manage all site form submissions in one place</p>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4 bg-card p-4 rounded-lg border">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by name, email or message..."
                            className="pl-8 bg-background"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>
                    <div className="flex gap-2">
                        <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
                            <SelectTrigger className="w-[150px] bg-background">
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="contact">General</SelectItem>
                                <SelectItem value="recruitment">Recruitment</SelectItem>
                                <SelectItem value="real-estate">Real Estate</SelectItem>
                                <SelectItem value="design">Interior Design</SelectItem>
                                <SelectItem value="interior_design">Interior (Legacy)</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                            <SelectTrigger className="w-[150px] bg-background">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="new">New</SelectItem>
                                <SelectItem value="read">Read</SelectItem>
                                <SelectItem value="responded">Responded</SelectItem>
                                <SelectItem value="closed">Closed</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="bg-card rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Sender</TableHead>
                                <TableHead>Message</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                                    </TableCell>
                                </TableRow>
                            ) : filteredInquiries.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                        No inquiries found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredInquiries.map((inquiry) => (
                                    <TableRow
                                        key={inquiry.id}
                                        className="cursor-pointer hover:bg-muted/50 transition-colors"
                                        onClick={() => openDetails(inquiry)}
                                    >
                                        <TableCell className="py-2 whitespace-nowrap">
                                            {format(new Date(inquiry.created_at), 'MMM d, yyyy')}
                                        </TableCell>
                                        <TableCell className="py-2 whitespace-nowrap">
                                            <Badge variant="outline" className="capitalize">
                                                {inquiry.type?.replace('_', ' ')}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="py-2">
                                            <div className="font-medium text-sm truncate max-w-[150px]">{inquiry.name || 'Guest'}</div>
                                            <div className="text-xs text-muted-foreground truncate max-w-[150px]">{inquiry.email}</div>
                                        </TableCell>
                                        <TableCell className="py-2 max-w-xs truncate text-muted-foreground text-sm">
                                            {inquiry.message}
                                        </TableCell>
                                        <TableCell className="py-2 whitespace-nowrap">
                                            {getStatusBadge(inquiry.status)}
                                        </TableCell>
                                        <TableCell className="py-2 text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <span className="sr-only">Open menu</span>
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuItem onClick={() => openDetails(inquiry)}>
                                                        <Eye className="mr-2 h-4 w-4" /> View Details
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem onClick={() => handleUpdateStatus(inquiry.id, 'responded')}>
                                                        <CheckCircle className="mr-2 h-4 w-4 text-green-600" /> Mark Responded
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleUpdateStatus(inquiry.id, 'closed')}>
                                                        <Clock className="mr-2 h-4 w-4 text-orange-600" /> Close Inquiry
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        className="text-red-600 focus:text-red-600 focus:bg-red-50"
                                                        onClick={() => handleDelete(inquiry.id)}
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

                {paginationData.total > 0 && (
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
                )}

                <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Badge variant="outline" className="capitalize">
                                    {selectedInquiry?.type?.replace('_', ' ')}
                                </Badge>
                                Inquiry Details
                            </DialogTitle>
                        </DialogHeader>

                        {selectedInquiry && (
                            <div className="space-y-6 py-4">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <p className="text-xs font-semibold text-muted-foreground uppercase">From</p>
                                        <p className="font-medium">{selectedInquiry.name || 'N/A'}</p>
                                        <p className="text-sm text-muted-foreground">{selectedInquiry.email || 'N/A'}</p>
                                        {selectedInquiry.phone && <p className="text-sm text-muted-foreground">{selectedInquiry.phone}</p>}
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-semibold text-muted-foreground uppercase">Date Received</p>
                                        <p className="font-medium">{format(new Date(selectedInquiry.created_at), 'PPPP p')}</p>
                                        <div className="mt-2">
                                            {getStatusBadge(selectedInquiry.status)}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-xs font-semibold text-muted-foreground uppercase">Message</p>
                                    <div className="p-4 bg-secondary/30 rounded-lg text-sm border whitespace-pre-wrap">
                                        {selectedInquiry.message || 'No message provided.'}
                                    </div>
                                </div>

                                {selectedInquiry.data && Object.keys(selectedInquiry.data).length > 0 && (
                                    <div className="space-y-2">
                                        <p className="text-xs font-semibold text-muted-foreground uppercase">Additional Data</p>
                                        <div className="grid grid-cols-2 gap-2 text-sm">
                                            {Object.entries(selectedInquiry.data).map(([key, value]) => (
                                                <div key={key} className="p-2 border rounded-md bg-background">
                                                    <span className="text-muted-foreground capitalize">{key.replace('_', ' ')}:</span>
                                                    <span className="ml-2 font-medium">{String(value)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <p className="text-xs font-semibold text-muted-foreground uppercase">Internal Admin Notes</p>
                                    <Textarea
                                        placeholder="Add notes about your response or follow-up here..."
                                        value={adminNotes}
                                        onChange={(e) => setAdminNotes(e.target.value)}
                                        className="h-24"
                                    />
                                </div>

                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>Close</Button>
                                    <Button onClick={handleSaveNotes} disabled={isUpdating}>
                                        {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Notes"}
                                    </Button>
                                </DialogFooter>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </DashboardLayout>
    );
};

export default AdminInquiries;
