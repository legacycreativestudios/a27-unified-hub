import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
    MoreHorizontal,
    Ban,
    Trash2,
    Mail,
    CheckCircle,
    Search,
    Filter,
    UserPlus,
    Send,
    RefreshCw,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import DataTablePagination from "@/components/dashboard/DataTablePagination";
import { Input } from "@/components/ui/input";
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
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Edit } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin, AdminUser } from "@/hooks/useAdmin";
import { useConfirm } from "@/hooks/useConfirm";

const AdminUsers = () => {
    const { isAdmin } = useAuth(); // Check permission
    const {
        fetchUsers, users, isLoading, toggleUserStatus, usersPagination,
        updateUser, approveUpgrade, rejectUpgrade,
        bulkToggleUserStatus, bulkDeleteUsers, inviteUser, sendUserEmail, resendInvite, deleteUser
    } = useAdmin();

    const [searchParams, setSearchParams] = useSearchParams();

    const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
    const [verificationStatus, setVerificationStatus] = useState<string | undefined>(searchParams.get("verification_status") || undefined);
    const [roleFilter, setRoleFilter] = useState<string | undefined>(searchParams.get("role") || undefined);
    const [statusFilter, setStatusFilter] = useState<string | undefined>(searchParams.get("status") || undefined);
    const [accountTypeFilter, setAccountTypeFilter] = useState<string | undefined>(searchParams.get("account_type") || undefined);

    const [page, setPage] = useState(parseInt(searchParams.get("page") || "1"));
    const [perPage, setPerPage] = useState(parseInt(searchParams.get("per_page") || "20"));
    const navigate = useNavigate();

    const [isFiltersOpen, setIsFiltersOpen] = useState(false);
    const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);

    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
    // Form state
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        role: "user",
        account_type: "individual",
    });

    // Invite State
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [inviteData, setInviteData] = useState({
        email: "",
        name: "",
        role: "user",
        account_type: "individual",
    });

    // Email State
    const [isEmailOpen, setIsEmailOpen] = useState(false);
    const [emailSubject, setEmailSubject] = useState("");
    const [emailMessage, setEmailMessage] = useState("");
    const [emailRecipients, setEmailRecipients] = useState<number[]>([]); // User IDs

    const { confirm } = useConfirm();

    useEffect(() => {
        if (editingUser) {
            setFormData({
                name: editingUser.name,
                email: editingUser.email,
                role: editingUser.role,
                account_type: editingUser.account_type,
            });
        }
    }, [editingUser]);

    const handleEditClick = (user: AdminUser) => {
        setEditingUser(user);
        setIsEditOpen(true);
    };

    const handleSaveUser = async () => {
        if (!editingUser) return;

        const result = await updateUser(editingUser.id, {
            name: formData.name,
            role: formData.role as any,
            account_type: formData.account_type as any,
        });

        if (result.success) {
            toast.success("User updated successfully");
            setIsEditOpen(false);
            setEditingUser(null);
            fetchUsers(getFetchParams()); // Refresh list with current filters
        } else {
            toast.error(result.error || "Failed to update user");
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedUserIds(users.map(user => user.id));
        } else {
            setSelectedUserIds([]);
        }
    };

    const handleSelectRow = (id: number, checked: boolean) => {
        if (checked) {
            setSelectedUserIds(prev => [...prev, id]);
        } else {
            setSelectedUserIds(prev => prev.filter(userId => userId !== id));
        }
    };

    const handleBulkAction = async (action: string) => {
        if (action === 'email') {
            setEmailRecipients(selectedUserIds);
            setEmailSubject("");
            setEmailMessage("");
            setIsEmailOpen(true);
            return;
        }

        const isDelete = action === 'delete';
        const confirmed = await confirm({
            title: "Confirm Bulk Action",
            description: isDelete
                ? "This will permanently delete the selected users. This cannot be undone."
                : "Are you sure you want to perform this action on selected users?",
            confirmText: isDelete ? "Delete" : "Confirm",
            variant: isDelete ? "destructive" : "default",
        });

        if (!confirmed) return;

        let result;
        if (action === 'suspend') {
            result = await bulkToggleUserStatus(selectedUserIds, 'suspended');
        } else if (action === 'activate') {
            result = await bulkToggleUserStatus(selectedUserIds, 'active');
        } else if (action === 'delete') {
            result = await bulkDeleteUsers(selectedUserIds);
        }

        if (result && result.success) {
            toast.success(result.message);
            setSelectedUserIds([]);
            // fetchUsers({ search: searchTerm, page }); // Removed to prevent UI flicker. State is updated optimistically.
        } else if (result) {
            toast.error(result.error);
        }
    };

    const handleInviteSubmit = async () => {
        if (!inviteData.email) {
            toast.error("Email is required");
            return;
        }

        const invitePromise = inviteUser(inviteData);

        toast.promise(invitePromise, {
            loading: 'Sending invitation...',
            success: (result: any) => {
                if (result.success) {
                    setIsInviteOpen(false);
                    setInviteData({ email: "", name: "", role: "user", account_type: "individual" });
                    fetchUsers(getFetchParams());

                    if (result.debug_link) {
                        return "User invited! Link: " + result.debug_link;
                    }
                    return "User invited successfully. They will receive an email shortly.";
                } else {
                    throw new Error(result.error || "Failed to invite user");
                }
            },
            error: (err) => err.message || "Failed to send invitation",
        });
    };

    const handleResendInvite = async (user: AdminUser) => {
        const confirmed = await confirm({
            title: "Resend Invitation",
            description: `Resend invitation email to ${user.name}?`,
            confirmText: "Resend",
        });

        if (!confirmed) return;

        const result = await resendInvite(user.id);
        if (result.success) {
            toast.success("Invitation resent successfully");
        } else {
            toast.error(result.error || "Failed to resend invitation");
        }
    };

    const handleSendEmailSubmit = async () => {
        if (!emailSubject || !emailMessage) return;

        const result = await sendUserEmail(emailRecipients, emailSubject, emailMessage);
        if (result.success) {
            toast.success(result.message);
            setIsEmailOpen(false);
            setSelectedUserIds([]); // create clean slate
        } else {
            toast.error(result.error || "Failed to send email");
        }
    };

    const getFetchParams = useCallback(() => {
        return {
            search: searchTerm,
            page,
            per_page: perPage,
            verification_status: verificationStatus,
            role: roleFilter,
            status: statusFilter,
            account_type: accountTypeFilter
        };
    }, [searchTerm, page, perPage, verificationStatus, roleFilter, statusFilter, accountTypeFilter]);

    useEffect(() => {
        const fetch = async () => {
            const params = getFetchParams();
            await fetchUsers(params);

            // Update URL
            const urlParams: any = {};
            if (page > 1) urlParams.page = String(page);
            if (perPage !== 20) urlParams.per_page = String(perPage);
            if (searchTerm) urlParams.search = searchTerm;
            if (verificationStatus) urlParams.verification_status = verificationStatus;
            if (roleFilter) urlParams.role = roleFilter;
            if (statusFilter) urlParams.status = statusFilter;
            if (accountTypeFilter) urlParams.account_type = accountTypeFilter;

            setSearchParams(urlParams, { replace: true });
        };

        const timer = setTimeout(() => {
            fetch();
        }, 300);
        return () => clearTimeout(timer);
    }, [fetchUsers, page, perPage, searchTerm, verificationStatus, roleFilter, statusFilter, accountTypeFilter, setSearchParams, getFetchParams]);

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
        setPage(1);
    };

    const handleToggleStatus = async (id: number) => {
        const user = users.find(u => u.id === id);
        const action = user?.is_active ? "suspend" : "activate";

        const confirmed = await confirm({
            title: `${action === "suspend" ? "Suspend" : "Activate"} User`,
            description: `Are you sure you want to ${action} ${user?.name || 'this user'}?`,
            confirmText: action === "suspend" ? "Suspend" : "Activate",
            variant: action === "suspend" ? "destructive" : "default",
        });

        if (!confirmed) return;

        const result = await toggleUserStatus(id);
        if (result.success) {
            toast.success(result.user?.is_active ? "User activated" : "User suspended");
            fetchUsers({ ...getFetchParams(), silent: true });
        }
    };

    const handleDeleteUser = async (user: AdminUser) => {
        const confirmed = await confirm({
            title: "Delete User",
            description: `Are you sure you want to delete ${user.name}? This action cannot be undone.`,
            confirmText: "Delete",
            variant: "destructive",
        });

        if (!confirmed) return;

        const result = await deleteUser(user.id);
        if (result.success) {
            toast.success("User deleted successfully");
            fetchUsers(getFetchParams());
        } else {
            toast.error(result.error || "Failed to delete user");
        }
    };

    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [rejectReason, setRejectReason] = useState("");
    const [userToReject, setUserToReject] = useState<AdminUser | null>(null);

    const handleApproveUpgrade = async (user: AdminUser) => {
        const confirmed = await confirm({
            title: "Approve Upgrade",
            description: `Are you sure you want to approve ${user.name} for a Company account?`,
            confirmText: "Approve",
        });

        if (!confirmed) return;

        const result = await approveUpgrade(user.id);
        if (result.success) {
            toast.success("Upgrade approved successfully");
            fetchUsers(getFetchParams());
        } else {
            toast.error(result.error || "Failed to approve upgrade");
        }
    };

    const handleRejectClick = (user: AdminUser) => {
        setUserToReject(user);
        setRejectReason("");
        setRejectDialogOpen(true);
    };

    const handleConfirmReject = async () => {
        if (!userToReject || !rejectReason) return;

        const result = await rejectUpgrade(userToReject.id, rejectReason);
        if (result.success) {
            toast.success("Upgrade rejected successfully");
            setRejectDialogOpen(false);
            setUserToReject(null);
            fetchUsers(getFetchParams());
        } else {
            toast.error(result.error || "Failed to reject upgrade");
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold font-heading">
                            User Management
                        </h1>
                        <p className="text-muted-foreground">
                            Manage user accounts, roles, and status
                        </p>
                    </div>
                    <Button onClick={() => setIsInviteOpen(true)} className="gap-2">
                        <UserPlus size={16} /> Invite User
                    </Button>
                </div>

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
                                placeholder="Search users by name or email..."
                                className="pl-8"
                                value={searchTerm}
                                onChange={handleSearch}
                            />
                        </div>
                        <CollapsibleTrigger asChild>
                            <Button variant="outline" className="gap-2">
                                <Filter size={16} />
                                <span>Filters</span>
                            </Button>
                        </CollapsibleTrigger>
                    </div>

                    <CollapsibleContent className="space-y-4 animate-in slide-in-from-top-2">
                        <div className="flex flex-wrap items-center gap-4 p-1">
                            <div className="space-y-1.5 min-w-[200px]">
                                <Label className="text-xs">Verification Status</Label>
                                <Select
                                    value={verificationStatus || "all"}
                                    onValueChange={(val) => {
                                        setVerificationStatus(val === 'all' ? undefined : val);
                                        setPage(1);
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="invited">Pending Invite</SelectItem>
                                        <SelectItem value="pending">Pending Review</SelectItem>
                                        <SelectItem value="verified">Verified</SelectItem>
                                        <SelectItem value="rejected">Rejected</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5 min-w-[200px]">
                                <Label className="text-xs">User Role</Label>
                                <Select
                                    value={roleFilter || "all"}
                                    onValueChange={(val) => {
                                        setRoleFilter(val === 'all' ? undefined : val);
                                        setPage(1);
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Roles" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Roles</SelectItem>
                                        <SelectItem value="user">User</SelectItem>
                                        <SelectItem value="staff">Staff</SelectItem>
                                        <SelectItem value="admin">Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5 min-w-[200px]">
                                <Label className="text-xs">Account Status</Label>
                                <Select
                                    value={statusFilter || "all"}
                                    onValueChange={(val) => {
                                        setStatusFilter(val === 'all' ? undefined : val);
                                        setPage(1);
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="suspended">Suspended</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5 min-w-[200px]">
                                <Label className="text-xs">Account Type</Label>
                                <Select
                                    value={accountTypeFilter || "all"}
                                    onValueChange={(val) => {
                                        setAccountTypeFilter(val === 'all' ? undefined : val);
                                        setPage(1);
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="individual">Individual</SelectItem>
                                        <SelectItem value="company">Company</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CollapsibleContent>
                </Collapsible>

                {/* Bulk Action Context Toolbar - Admin Only */}
                {isAdmin && selectedUserIds.length > 0 && (
                    <div className="bg-muted/50 border border-primary/20 p-2 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 sticky top-4 z-10 backdrop-blur-md">
                        <div className="flex items-center gap-2">
                            <Badge variant="default" className="bg-primary text-primary-foreground">
                                {selectedUserIds.length} Selected
                            </Badge>
                            <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setSelectedUserIds([])}>
                                Clear Selection
                            </Button>
                        </div>
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                            <Button size="sm" variant="outline" className="h-8 border-orange-200 text-orange-600" onClick={() => handleBulkAction('suspend')}>
                                <Ban className="mr-2 h-3.5 w-3.5" /> Suspend
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 border-blue-200 text-blue-600" onClick={() => handleBulkAction('email')}>
                                <Mail className="mr-2 h-3.5 w-3.5" /> Email
                            </Button>
                            <Button size="sm" variant="destructive" className="h-8" onClick={() => handleBulkAction('delete')}>
                                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                            </Button>
                        </div>
                    </div>
                )}

                <div className="bg-card border border-border rounded-xl">

                    <div className="overflow-x-auto hidden md:block">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[40px]">
                                        <input
                                            type="checkbox"
                                            className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                            checked={users.length > 0 && selectedUserIds.length === users.length}
                                            onChange={(e) => handleSelectAll(e.target.checked)}
                                            disabled={!isAdmin}
                                        />
                                    </TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Joined</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    [1, 2, 3].map(i => (
                                        <TableRow key={i}>
                                            <TableCell colSpan={6}>
                                                <div className="h-10 bg-gray-100 rounded animate-pulse" />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : users.length > 0 ? (
                                    users.map((user: AdminUser) => (
                                        <TableRow
                                            key={user.id}
                                            className="cursor-pointer hover:bg-muted/50"
                                            onClick={() => navigate(`/dashboard/admin/users/${user.id}`)}
                                        >
                                            <TableCell onClick={(e) => e.stopPropagation()} className="py-2">
                                                <input
                                                    type="checkbox"
                                                    className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                                    checked={selectedUserIds.includes(user.id)}
                                                    onChange={(e) => handleSelectRow(user.id, e.target.checked)}
                                                    disabled={!isAdmin}
                                                />
                                            </TableCell>
                                            <TableCell className="py-2">
                                                <div
                                                    className="cursor-pointer max-w-[200px]"
                                                    onClick={() => navigate(`/dashboard/admin/users/${user.id}`)}
                                                >
                                                    <p className="font-medium truncate">{user.name}</p>
                                                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-2 whitespace-nowrap">
                                                <Badge variant={user.role === 'admin' ? 'default' : user.role === 'staff' ? 'secondary' : 'outline'}>
                                                    {user.role}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="py-2 whitespace-nowrap">
                                                <div className="flex flex-col gap-1">
                                                    <span className="capitalize text-sm">{user.account_type || 'individual'}</span>
                                                    {user.verification_status === 'pending' && (
                                                        <Badge variant="outline" className="text-amber-600 bg-amber-50 border-amber-200 w-fit">
                                                            Pending Review
                                                        </Badge>
                                                    )}
                                                    {user.verification_status === 'verified' && (
                                                        <Badge variant="outline" className="text-blue-600 bg-blue-50 border-blue-200 w-fit">
                                                            Verified
                                                        </Badge>
                                                    )}
                                                    {user.verification_status === 'rejected' && (
                                                        <Badge variant="outline" className="text-red-600 bg-red-50 border-red-200 w-fit">
                                                            Rejected
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-2 whitespace-nowrap">
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        user.is_active
                                                            ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10'
                                                            : (user.verification_status === 'invited' || user.verification_status === 'pending'
                                                                ? 'text-amber-500 border-amber-500/20 bg-amber-500/10'
                                                                : 'text-red-500 border-red-500/20 bg-red-500/10')
                                                    }
                                                >
                                                    {user.is_active ? 'Active' : (user.verification_status === 'invited' ? 'Pending Invite' : (user.verification_status === 'pending' ? 'Pending Review' : 'Suspended'))}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="py-2 text-muted-foreground text-sm whitespace-nowrap">
                                                {new Date(user.created_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="py-2 text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" onClick={(e) => e.stopPropagation()}>
                                                            <MoreHorizontal size={16} />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                        <DropdownMenuSeparator />

                                                        {user.verification_status === 'pending' && isAdmin && (
                                                            <>
                                                                <DropdownMenuItem className="text-blue-600" onClick={(e) => { e.stopPropagation(); handleApproveUpgrade(user); }}>
                                                                    <CheckCircle className="mr-2 h-4 w-4" /> Approve Upgrade
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem className="text-red-600" onClick={(e) => { e.stopPropagation(); handleRejectClick(user); }}>
                                                                    <Ban className="mr-2 h-4 w-4" /> Reject Upgrade
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                            </>
                                                        )}

                                                        {isAdmin && (
                                                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditClick(user); }}>
                                                                <Edit className="mr-2 h-4 w-4" /> Edit User
                                                            </DropdownMenuItem>
                                                        )}

                                                        {/* Resend Invite - Only for users who are 'invited' OR haven't verified email yet */}
                                                        {isAdmin && (user.verification_status === 'invited' || (!user.email_verified_at && !user.is_active)) && (
                                                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleResendInvite(user); }}>
                                                                <RefreshCw className="mr-2 h-4 w-4" /> Resend Invite
                                                            </DropdownMenuItem>
                                                        )}

                                                        {/* Allow Staff to Email? Assuming Yes for now as "Support" */}
                                                        <DropdownMenuItem onClick={(e) => {
                                                            e.stopPropagation();
                                                            setEmailRecipients([user.id]);
                                                            setEmailSubject("");
                                                            setEmailMessage("");
                                                            setIsEmailOpen(true);
                                                        }}>
                                                            <Mail className="mr-2 h-4 w-4" /> Email User
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />

                                                        {isAdmin && (
                                                            <>
                                                                <DropdownMenuItem
                                                                    className={user.is_active ? "text-amber-500" : "text-emerald-500"}
                                                                    onClick={(e) => { e.stopPropagation(); handleToggleStatus(user.id); }}
                                                                >
                                                                    {user.is_active ? (
                                                                        <>
                                                                            <Ban className="mr-2 h-4 w-4" /> Suspend
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <CheckCircle className="mr-2 h-4 w-4" /> Activate
                                                                        </>
                                                                    )}
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); handleDeleteUser(user); }}>
                                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                                </DropdownMenuItem>
                                                            </>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No users found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="md:hidden space-y-4 p-4">
                        {isLoading ? (
                            <div className="text-center py-10 text-muted-foreground">Loading users...</div>
                        ) : users.length === 0 ? (
                            <div className="text-center py-10 text-muted-foreground">No users found.</div>
                        ) : (
                            users.map((user: AdminUser) => (
                                <div
                                    key={user.id}
                                    className="bg-card border rounded-lg p-4 flex flex-col gap-3"
                                    onClick={() => navigate(`/dashboard/admin/users/${user.id}`)}
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <div className="font-medium text-base">{user.name}</div>
                                            <div className="text-xs text-muted-foreground">{user.email}</div>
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
                                                    <DropdownMenuSeparator />
                                                    {isAdmin && (
                                                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditClick(user); }}>
                                                            <Edit className="mr-2 h-4 w-4" /> Edit User
                                                        </DropdownMenuItem>
                                                    )}
                                                    <DropdownMenuItem onClick={(e) => {
                                                        e.stopPropagation();
                                                        setEmailRecipients([user.id]);
                                                        setEmailSubject("");
                                                        setEmailMessage("");
                                                        setIsEmailOpen(true);
                                                    }}>
                                                        <Mail className="mr-2 h-4 w-4" /> Email User
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    {isAdmin && (
                                                        <>
                                                            <DropdownMenuItem
                                                                className={user.is_active ? "text-amber-500" : "text-emerald-500"}
                                                                onClick={(e) => { e.stopPropagation(); handleToggleStatus(user.id); }}
                                                            >
                                                                {user.is_active ? (
                                                                    <>
                                                                        <Ban className="mr-2 h-4 w-4" /> Suspend
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <CheckCircle className="mr-2 h-4 w-4" /> Activate
                                                                    </>
                                                                )}
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); handleDeleteUser(user); }}>
                                                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                            </DropdownMenuItem>
                                                        </>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t mt-1">
                                        <Badge variant={user.role === 'admin' ? 'default' : user.role === 'staff' ? 'secondary' : 'outline'}>
                                            {user.role}
                                        </Badge>
                                        <Badge
                                            variant="outline"
                                            className={
                                                user.is_active
                                                    ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10'
                                                    : (user.verification_status === 'invited' || user.verification_status === 'pending'
                                                        ? 'text-amber-500 border-amber-500/20 bg-amber-500/10'
                                                        : 'text-red-500 border-red-500/20 bg-red-500/10')
                                            }
                                        >
                                            {user.is_active ? 'Active' : (user.verification_status === 'invited' ? 'Pending Invite' : (user.verification_status === 'pending' ? 'Pending Review' : 'Suspended'))}
                                        </Badge>
                                        <span className="text-xs text-muted-foreground ml-auto">
                                            {new Date(user.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Unified Pagination */}
                    {usersPagination && (
                        <DataTablePagination
                            total={usersPagination.total}
                            from={((page - 1) * perPage) + 1}
                            to={Math.min(page * perPage, usersPagination.total)}
                            currentPage={page}
                            lastPage={usersPagination.lastPage}
                            perPage={perPage}
                            onPageChange={setPage}
                            onPerPageChange={(v) => {
                                setPerPage(v);
                                setPage(1);
                            }}
                        />
                    )}
                </div>


            </div>

            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>
                            Make changes to the user's profile and permissions.
                        </DialogDescription>
                    </DialogHeader>
                    {editingUser && (
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Name</Label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input
                                    value={formData.email}
                                    disabled
                                    className="bg-muted"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Role</Label>
                                    <Select
                                        value={formData.role}
                                        onValueChange={(val) => setFormData({ ...formData, role: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="user">User</SelectItem>
                                            <SelectItem value="staff">Staff</SelectItem>
                                            <SelectItem value="admin">Admin</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Account Type</Label>
                                    <Select
                                        value={formData.account_type}
                                        onValueChange={(val) => setFormData({ ...formData, account_type: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="individual">Individual</SelectItem>
                                            <SelectItem value="company">Company</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveUser}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject Upgrade Request</DialogTitle>
                        <DialogDescription>
                            Please provide a reason for rejecting this upgrade request. This will be sent to the user.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Reason <span className="text-red-500">*</span></Label>
                            <Input // Or Textarea
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="e.g. Incomplete company details provided."
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleConfirmReject} disabled={!rejectReason}>Reject Request</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Invite Dialog */}
            <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Invite New User</DialogTitle>
                        <DialogDescription>
                            Send an invitation to a new user. They will receive an email to set their password.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Email Address <span className="text-red-500">*</span></Label>
                            <Input
                                type="email"
                                value={inviteData.email}
                                onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                                placeholder="user@example.com"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Full Name (Optional)</Label>
                            <Input
                                value={inviteData.name}
                                onChange={(e) => setInviteData({ ...inviteData, name: e.target.value })}
                                placeholder="John Doe"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Role</Label>
                                <Select
                                    value={inviteData.role}
                                    onValueChange={(val) => setInviteData({ ...inviteData, role: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="user">User</SelectItem>
                                        <SelectItem value="staff">Staff</SelectItem>
                                        <SelectItem value="admin">Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Account Type</Label>
                                <Select
                                    value={inviteData.account_type}
                                    onValueChange={(val) => setInviteData({ ...inviteData, account_type: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="individual">Individual</SelectItem>
                                        <SelectItem value="company">Company</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsInviteOpen(false)} disabled={isLoading}>Cancel</Button>
                        <Button onClick={handleInviteSubmit} disabled={isLoading}>
                            {isLoading ? "Sending..." : "Send Invitation"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Email Dialog */}
            <Dialog open={isEmailOpen} onOpenChange={setIsEmailOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Send Email</DialogTitle>
                        <DialogDescription>
                            Send an email to {emailRecipients.length} selected user(s).
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Subject <span className="text-red-500">*</span></Label>
                            <Input
                                value={emailSubject}
                                onChange={(e) => setEmailSubject(e.target.value)}
                                placeholder="Important Announcement"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Message <span className="text-red-500">*</span></Label>
                            <textarea
                                className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                value={emailMessage}
                                onChange={(e) => setEmailMessage(e.target.value)}
                                placeholder="Type your message here..."
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEmailOpen(false)}>Cancel</Button>
                        <Button onClick={handleSendEmailSubmit} disabled={!emailSubject || !emailMessage}>
                            <Send className="mr-2 h-4 w-4" /> Send Email
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </DashboardLayout >
    );
};

export default AdminUsers;
