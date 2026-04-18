import { Link } from "react-router-dom";
import {
    Briefcase, Home, Sparkles, PenTool,
    ArrowRight, ShoppingBag
} from "lucide-react";
import { cn } from "@/lib/utils";

const services = [
    {
        label: "Recruitment",
        description: "Hire or find jobs",
        icon: Briefcase,
        color: "text-blue-600 dark:text-blue-400",
        bg: "bg-blue-100 dark:bg-blue-900/40",
        href: "/dashboard/recruitment"
    },
    {
        label: "Real Estate",
        description: "Buy, rent, sell",
        icon: Home,
        color: "text-emerald-600 dark:text-emerald-400",
        bg: "bg-emerald-100 dark:bg-emerald-900/40",
        href: "/dashboard/real-estate"
    },
    {
        label: "Shop",
        description: "Premium marketplace",
        icon: ShoppingBag,
        color: "text-amber-600 dark:text-amber-400",
        bg: "bg-amber-100 dark:bg-amber-900/40",
        href: "/dashboard/ecommerce"
    },
    {
        label: "Cleaning",
        description: "Book home cleaning",
        icon: Sparkles,
        color: "text-cyan-600 dark:text-cyan-400",
        bg: "bg-cyan-100 dark:bg-cyan-900/40",
        href: "/dashboard/cleaning"
    },
    {
        label: "Interiors",
        description: "Interior projects",
        icon: PenTool,
        color: "text-purple-600 dark:text-purple-400",
        bg: "bg-purple-100 dark:bg-purple-900/40",
        href: "/dashboard/design"
    }
];

import { useSettings } from "@/hooks/useSettings";
import { useAuth } from "@/contexts/AuthContext";

const ServiceIconGrid = () => {
    const { settings: featureSettings } = useSettings('features');
    const { isAdmin, isStaff } = useAuth();

    const isModuleEnabled = (moduleKey: string) => {
        if (isAdmin || isStaff) return true; // Admins and Staff keep access
        const setting = featureSettings.find(s => s.key === moduleKey);
        // Default to true if not found, but check for "0" or "false"
        if (!setting) return true;
        return setting.value === "1" || setting.value === "true";
    };

    const labelToFeatureMap: Record<string, string> = {
        "Recruitment": "enable_recruitment",
        "Real Estate": "enable_real_estate",
        "Shop": "enable_ecommerce",
        "Cleaning": "enable_cleaning",
        "Interiors": "enable_interior_design"
    };

    const enabledServices = services.filter(s => {
        const featureKey = labelToFeatureMap[s.label];
        return featureKey ? isModuleEnabled(featureKey) : true;
    });

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {enabledServices.map((service, index) => (
                <Link
                    key={index}
                    to={service.href}
                    className="flex items-center gap-3 p-3 md:p-4 rounded-xl border border-border bg-card hover:shadow-md transition-all group hover:border-primary/20 hover:-translate-y-1"
                >
                    <div className={cn(
                        "h-10 w-10 md:h-12 md:w-12 rounded-xl flex items-center justify-center shrink-0",
                        service.bg
                    )}>
                        <service.icon size={20} className={cn(service.color, "md:w-6 md:h-6")} strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">{service.label}</h4>
                        <p className="text-xs text-muted-foreground truncate">{service.description}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all hidden md:block" />
                </Link>
            ))}
        </div>
    );
};

export default ServiceIconGrid;
