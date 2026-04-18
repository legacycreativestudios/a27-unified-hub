import { Link } from "react-router-dom";
import {
    Briefcase,
    CreditCard,
    FileText,
    Users
} from "lucide-react";
import { Button } from "@/components/ui/button";

const actions = [
    {
        label: "Post New Job",
        icon: Briefcase,
        href: "/dashboard/recruitment/jobs/new",
        variant: "default" as const
    },
    {
        label: "Manage Jobs",
        icon: FileText,
        href: "/dashboard/recruitment/employer?tab=jobs",
        variant: "outline" as const
    },
    {
        label: "Review Apps",
        icon: Users,
        href: "/dashboard/recruitment/employer?tab=applications",
        variant: "outline" as const
    },
    {
        label: "Fund Wallet",
        icon: CreditCard,
        href: "/dashboard/wallet",
        variant: "outline" as const
    }
];

const EmployerQuickActions = () => {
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

export default EmployerQuickActions;
