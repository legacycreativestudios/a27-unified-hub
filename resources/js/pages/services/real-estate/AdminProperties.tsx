import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import {
    Plus, Search, Filter, MoreHorizontal,
    Edit, Trash2, Eye, Loader2
} from "lucide-react";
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
import { Property } from "@/hooks/useProperties";
import { toast } from "sonner";
import { useProperties } from "@/hooks/useProperties";
import { useConfirm } from "@/hooks/useConfirm";

const AdminProperties = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const statusFilter = searchParams.get('status') || 'all';

    const { formatPrice } = useProperties();
    const [properties, setProperties] = useState<Property[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const { confirm } = useConfirm();

    const fetchProperties = async () => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/admin/real-estate/properties`, {
                params: {
                    page: currentPage,
                    search: searchTerm,
                    status: statusFilter === 'all' ? undefined : statusFilter
                }
            });
            setProperties(data.data);
            setTotalPages(data.last_page);
        } catch (error) {
            console.error("Failed to fetch properties:", error);
            toast.error("Failed to load properties");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchProperties();
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [currentPage, searchTerm, statusFilter]);

    const handleStatusChange = (value: string) => {
        setSearchParams({ status: value });
        setCurrentPage(1);
    };

    const handleDelete = async (id: number) => {
        const confirmed = await confirm({
            title: "Delete Property",
            description: "Are you sure you want to delete this property?",
            confirmText: "Delete",
            variant: "destructive",
        });
        if (!confirmed) return;

        try {
            await axios.delete(`/admin/real-estate/properties/${id}`);
            toast.success("Property deleted successfully");
            fetchProperties();
        } catch (error) {
            console.error("Delete failed:", error);
            toast.error("Failed to delete property");
        }
    };

    return (
        <DashboardLayout>
            <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold font-heading">Property Management</h1>
                        <p className="text-muted-foreground italic">Manage all property listings and their status</p>
                    </div>
                    <Button asChild className="rounded-full transition-all border-none">
                        <Link to="/dashboard/admin/real-estate/properties/create">
                            <Plus className="mr-2 h-4 w-4" /> Add Property
                        </Link>
                    </Button>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-4 bg-card/50 backdrop-blur-sm p-4 rounded-2xl border shadow-none">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search properties by title, city..."
                            className="pl-10 bg-background/50 rounded-xl"
                            value={searchTerm}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <Select value={statusFilter} onValueChange={handleStatusChange}>
                            <SelectTrigger className="w-full md:w-[180px] rounded-xl bg-background/50">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl">
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="available">Available</SelectItem>
                                <SelectItem value="sold">Sold</SelectItem>
                                <SelectItem value="rented">Rented</SelectItem>
                                <SelectItem value="draft">Draft</SelectItem>
                                <SelectItem value="unavailable">Unavailable</SelectItem>
                            </SelectContent>
                        </Select>

                        <Button variant="outline" size="icon" className="rounded-xl bg-background/50">
                            <Filter className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Desktop Table View */}
                <div className="bg-card rounded-md border hidden md:block">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Property</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Views</TableHead>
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
                            ) : properties.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                        No properties found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                properties.map((property: Property) => (
                                    <TableRow
                                        key={property.id}
                                        className="cursor-pointer hover:bg-muted/50 transition-colors"
                                        onClick={() => navigate(`/dashboard/admin/real-estate/properties/${property.id}/edit`)}
                                    >
                                        <TableCell>
                                            <div className="font-medium">{property.title}</div>
                                            <div className="text-sm text-muted-foreground">{property.city}, {property.state}</div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="capitalize">{property.listing_type} - {property.property_type}</Badge>
                                        </TableCell>
                                        <TableCell>{formatPrice(property.price, property.listing_type)}</TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    property.status === 'available' ? 'default' :
                                                        property.status === 'draft' ? 'warning' :
                                                            'secondary'
                                                }
                                                className="capitalize"
                                            >
                                                {property.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">{property.views_count}</TableCell>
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
                                                        <Link to={`/dashboard/admin/real-estate/properties/${property.id}/edit`}>
                                                            <Edit className="mr-2 h-4 w-4" /> Edit & Manage
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <Link to={`/real-estate/properties/${property.slug}`} target="_blank">
                                                            <Eye className="mr-2 h-4 w-4" /> View Public Page
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        className="text-red-600 focus:text-red-600 focus:bg-red-50"
                                                        onClick={() => handleDelete(property.id)}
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
                    ) : properties.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No properties found.
                        </div>
                    ) : (
                        properties.map((property: Property) => (
                            <div key={property.id} className="bg-card border rounded-lg p-4 flex flex-col gap-3">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-semibold text-base line-clamp-1">{property.title}</h4>
                                        <div className="text-xs text-muted-foreground">{property.city}, {property.state}</div>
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
                                                <Link to={`/dashboard/admin/real-estate/properties/${property.id}/edit`}>
                                                    <Edit className="mr-2 h-4 w-4" /> Edit & Manage
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild>
                                                <Link to={`/real-estate/properties/${property.slug}`} target="_blank">
                                                    <Eye className="mr-2 h-4 w-4" /> View Public Page
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                className="text-red-600 focus:text-red-600 focus:bg-red-50"
                                                onClick={() => handleDelete(property.id)}
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>

                                <div className="flex items-center gap-2 justify-between border-t pt-3 mt-1">
                                    <div className="flex gap-2">
                                        <Badge
                                            variant={
                                                property.status === 'available' ? 'default' :
                                                    property.status === 'draft' ? 'warning' :
                                                        'secondary'
                                            }
                                            className="capitalize px-2 py-0.5 text-[10px]"
                                        >
                                            {property.status}
                                        </Badge>
                                        <Badge variant="outline" className="text-[10px] h-5 capitalize">{property.listing_type}</Badge>
                                    </div>
                                    <div className="font-semibold text-sm">
                                        {formatPrice(property.price, property.listing_type)}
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
                            onClick={() => setCurrentPage((p: number) => Math.max(1, p - 1))}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage((p: number) => Math.min(totalPages, p + 1))}
                        >
                            Next
                        </Button>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default AdminProperties;
