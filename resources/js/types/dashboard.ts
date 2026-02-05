import { LucideIcon } from "lucide-react";

export interface DashboardStat {
    label: string;
    value: string | number;
    icon: LucideIcon;
    trend?: string;
    trendUp?: boolean; // explicit trend direction if needed
    color?: string; // Tailwind color class for icon background/text
}

export interface DashboardAction {
    label: string;
    href: string;
    variant?: "default" | "secondary" | "outline" | "ghost";
}

export interface DashboardService {
    id: string;
    title: string;
    description: string;
    icon: LucideIcon;
    stats?: Record<string, number | string>;
    color: string; // Gradient or background color class
    href: string;
    actions: DashboardAction[];
}

export interface ActivityItem {
    id: string | number;
    title: string;
    description: string;
    time: string;
    icon: LucideIcon;
    status: "pending" | "upcoming" | "completed" | "failed" | "processed";
}
