import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";

interface AdminSettingsLayoutProps {
    children: React.ReactNode;
    title: string;
    description: string;
}

const AdminSettingsLayout = ({ children, title, description }: AdminSettingsLayoutProps) => {
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto flex flex-col gap-6">
                {/* Header / Breadcrumbs */}
                <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                            <Link to="/dashboard/admin" className="hover:text-primary transition-colors">Admin</Link>
                            <ChevronRight size={12} />
                            <Link to="/dashboard/admin/settings" className="hover:text-primary transition-colors font-medium">Settings</Link>
                            {location.pathname !== "/dashboard/admin/settings" && (
                                <>
                                    <ChevronRight size={12} />
                                    <span className="text-foreground font-medium">{title}</span>
                                </>
                            )}
                        </div>

                        {location.pathname !== "/dashboard/admin/settings" && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate("/dashboard/admin/settings")}
                                className="h-8 gap-2 text-muted-foreground hover:text-foreground text-xs"
                            >
                                <ChevronLeft size={14} />
                                Back to Hub
                            </Button>
                        )}
                    </div>

                    <div className="space-y-0.5">
                        <h1 className="text-2xl font-heading font-bold tracking-tight">{title}</h1>
                        <p className="text-muted-foreground text-sm">{description}</p>
                    </div>
                </div>

                {/* Content Area - Full Width */}
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {children}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminSettingsLayout;
