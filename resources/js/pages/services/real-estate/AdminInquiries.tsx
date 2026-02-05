import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Link, useNavigate } from "react-router-dom";
import {
    Search, MoreHorizontal,
    Eye, Trash2, Loader2, Mail
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import axios from "axios";
import { toast } from "sonner";
import { format } from "date-fns";
import { useConfirm } from "@/hooks/useConfirm";

const AdminInquiries = () => {
    const navigate = useNavigate();
    const [inquiries, setInquiries] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const { confirm } = useConfirm();

    const fetchInquiries = async () => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/admin/real-estate/inquiries`, {
                params: {
                    page: currentPage,
                    search: searchTerm
                }
            });
            setInquiries(data.data || []);
            setTotalPages(data.last_page || 1);
        } catch (error) {
            console.error("Failed to fetch inquiries:", error);
            // toast.error("Failed to load inquiries"); // Suppress initial load error if endpoint doesn't exist yet
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchInquiries();
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [currentPage, searchTerm]);

    const handleDelete = async (id: number) => {
        const confirmed = await confirm({
            title: "Delete Inquiry",
            description: "Are you sure you want to delete this inquiry?",
            confirmText: "Delete",
            variant: "destructive",
        });
        if (!confirmed) return;
        try {
            await axios.delete(`/admin/real-estate/inquiries/${id}`);
            toast.success("Inquiry deleted successfully");
            fetchInquiries();
        } catch (error) {
            toast.error("Failed to delete inquiry");
        }
    };

    return (
        <DashboardLayout>
            <div className="p-6 space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Pending Inquiries</h1>
                    <p className="text-muted-foreground">Manage and respond to property inquiries</p>
                </div>

                <div className="flex items-center gap-4 bg-card p-4 rounded-lg border shadow-none">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search inquiries..."
                            className="pl-8 bg-background"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Desktop Table View */}
                <div className="bg-card rounded-md border hidden md:block">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Property</TableHead>
                                <TableHead>User</TableHead>
                                <TableHead>Message</TableHead>
                                <TableHead>Date</TableHead>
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
                            ) : inquiries.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                        No pending inquiries found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                inquiries.map((inquiry) => (
                                    <TableRow
                                        key={inquiry.id}
                                        className="cursor-pointer hover:bg-muted/50 transition-colors"
                                        onClick={() => navigate(`/dashboard/real-estate/properties/${inquiry.property_id}`)}
                                    >
                                        <TableCell>
                                            <div className="font-medium">{inquiry.property?.title || 'Unknown Property'}</div>
                                            <div className="text-xs text-muted-foreground">ID: #{inquiry.property_id}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{inquiry.user?.name || 'Guest'}</div>
                                            <div className="text-xs text-muted-foreground">{inquiry.user?.email || inquiry.email}</div>
                                        </TableCell>
                                        <TableCell className="max-w-xs truncate text-muted-foreground">
                                            "{inquiry.message}"
                                        </TableCell>
                                        <TableCell>{format(new Date(inquiry.created_at), 'MMM d, yyyy')}</TableCell>
                                        <TableCell>
                                            <Badge variant={inquiry.status === 'pending' ? 'destructive' : 'secondary'} className="capitalize">
                                                {inquiry.status.replace('_', ' ')}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <span className="sr-only">Open menu</span>
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuItem asChild>
                                                        <Link to={`/dashboard/real-estate/properties/${inquiry.property_id}`}>
                                                            <Eye className="mr-2 h-4 w-4" /> View Property
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <Mail className="mr-2 h-4 w-4" /> Respond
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

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                    {isLoading ? (
                        <div className="text-center py-8">
                            <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : inquiries.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No pending inquiries found.
                        </div>
                    ) : (
                        inquiries.map((inquiry) => (
                            <div key={inquiry.id} className="bg-card border rounded-lg p-4 flex flex-col gap-3">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-semibold text-sm line-clamp-1">{inquiry.property?.title || 'Unknown Property'}</h4>
                                        <div className="text-xs text-muted-foreground mt-0.5">
                                            From: <span className="font-medium text-foreground">{inquiry.user?.name || 'Guest'}</span>
                                        </div>
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-2">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem asChild>
                                                <Link to={`/dashboard/real-estate/properties/${inquiry.property_id}`}>
                                                    <Eye className="mr-2 h-4 w-4" /> View Property
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <Mail className="mr-2 h-4 w-4" /> Respond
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
                                </div>

                                <div className="text-sm bg-muted/50 p-2 rounded text-muted-foreground line-clamp-2 italic">
                                    "{inquiry.message}"
                                </div>

                                <div className="flex items-center gap-2 justify-between border-t pt-2 mt-1">
                                    <div className="flex items-center gap-2">
                                        <Badge variant={inquiry.status === 'pending' ? 'destructive' : 'secondary'} className="capitalize px-2 py-0.5 text-[10px]">
                                            {inquiry.status.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {format(new Date(inquiry.created_at), 'MMM d, yyyy')}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {totalPages > 1 && (
                    <div className="flex justify-center gap-2 mt-4">
                        <Button
                            variant="outline"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        >
                            Next
                        </Button>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default AdminInquiries;
