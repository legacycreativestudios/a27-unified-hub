import { Link } from "react-router-dom";
import {
    Home,
    Briefcase,
    Sparkles,
    Palette,
    Mail
} from "lucide-react";
import { Button } from "@/components/ui/button";

const actions = [
    {
        label: "Post Job",
        icon: Briefcase,
        href: "/dashboard/admin/jobs/new",
        variant: "default" as const
    },
    {
        label: "Manage Properties",
        icon: Home,
        href: "/dashboard/admin/real-estate",
        variant: "outline" as const
    },
    {
        label: "Cleaning Requests",
        icon: Sparkles,
        href: "/dashboard/admin/cleaning",
        variant: "outline" as const
    },
    {
        label: "Design Projects",
        icon: Palette,
        href: "/dashboard/admin/design",
        variant: "outline" as const
    },
    {
        label: "Email Logs",
        icon: Mail,
        href: "/dashboard/admin/settings/email?tab=logs",
        variant: "outline" as const
    }
];

const AdminQuickActions = () => {
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {actions.map((action, index) => (
                <Button
                    key={index}
                    variant={action.variant}
                    size="sm"
                    asChild
                    className="gap-2 w-full justify-center"
                >
                    <Link to={action.href}>
                        <action.icon className="h-4 w-4" />
                        {action.label}
                    </Link>
                </Button>
            ))}
        </div>
    );
};

export default AdminQuickActions;
