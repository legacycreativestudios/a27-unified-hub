import { useLocation, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { 
    LayoutDashboard, 
    Briefcase, 
    Calendar, 
    Menu, 
    PlusCircle, 
    FileText, 
    Bookmark 
} from "lucide-react";

interface MobileBottomNavProps {
    onMenuClick: () => void;
}

const MobileBottomNav = ({ onMenuClick }: MobileBottomNavProps) => {
    const { isAdmin, isStaff, isCompany } = useAuth();
    const location = useLocation();

    let navItems = [];

    if (isAdmin || isStaff) {
        navItems = [
            { name: "Dashboard", href: isAdmin ? "/dashboard/admin" : "/dashboard/staff", icon: LayoutDashboard },
            { name: "Jobs", href: "/dashboard/admin/jobs", icon: Briefcase },
            { name: "Interviews", href: "/dashboard/admin/recruitment/interviews", icon: Calendar },
        ];
    } else if (isCompany) {
        navItems = [
            { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
            { name: "Post Job", href: "/dashboard/recruitment/jobs/new", icon: PlusCircle },
            { name: "Interviews", href: "/dashboard/recruitment/employer/interviews", icon: Calendar },
        ];
    } else {
        navItems = [
            { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
            { name: "Applications", href: "/dashboard/recruitment/applications", icon: FileText },
            { name: "Jobs", href: "/dashboard/recruitment/jobs", icon: Briefcase },
        ];
    }

    return (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border lg:hidden pb-safe">
            <div className="flex items-center justify-around px-2 py-2">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + "/");
                    return (
                        <Link
                            key={item.name}
                            to={item.href}
                            className={cn(
                                "flex flex-col items-center justify-center gap-1 w-16 p-1 transition-colors",
                                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <div className={cn(
                                "flex items-center justify-center p-1 rounded-full transition-all",
                                isActive ? "bg-primary/10" : "bg-transparent"
                            )}>
                                <item.icon className="h-5 w-5" />
                            </div>
                            <span className="text-[10px] font-medium tracking-tight">
                                {item.name}
                            </span>
                        </Link>
                    );
                })}
                
                {/* Always include Menu button to open sidebar */}
                <button
                    onClick={onMenuClick}
                    className="flex flex-col items-center justify-center gap-1 w-16 p-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                    <div className="flex items-center justify-center p-1 rounded-full bg-transparent">
                        <Menu className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-medium tracking-tight">Menu</span>
                </button>
            </div>
        </div>
    );
};

export default MobileBottomNav;
