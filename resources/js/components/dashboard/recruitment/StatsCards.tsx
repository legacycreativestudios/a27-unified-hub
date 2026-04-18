import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, Users, Calendar, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";

interface StatsProps {
    stats: {
        active_jobs: number;
        total_applications: number;
        interviews_scheduled: number;
        hired_candidates: number;
    } | null;
    loading: boolean;
}

export default function StatsCards({ stats, loading }: StatsProps) {
    const items = [
        {
            label: "Active Jobs",
            value: stats?.active_jobs || 0,
            icon: Briefcase,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            link: "/dashboard/recruitment/employer?tab=jobs"
        },
        {
            label: "Total Applications",
            value: stats?.total_applications || 0,
            icon: Users,
            color: "text-purple-500",
            bg: "bg-purple-500/10",
            link: "/dashboard/recruitment/employer?tab=applications"
        },
        {
            label: "Interviews Scheduled",
            value: stats?.interviews_scheduled || 0,
            icon: Calendar,
            color: "text-orange-500",
            bg: "bg-orange-500/10",
            link: "/dashboard/recruitment/employer?tab=interviews"
        },
        {
            label: "Hired Candidates",
            value: stats?.hired_candidates || 0,
            icon: TrendingUp,
            color: "text-green-500",
            bg: "bg-green-500/10",
            link: "/dashboard/recruitment/employer?tab=applications&app_status=hired"
        },
    ];

    return (
        <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
            {items.map((item, index) => (
                <Link key={index} to={item.link}>
                    <Card className="border-none shadow-sm hover:shadow-md transition-shadow cursor-pointer hover:bg-muted/30">
                        <CardContent className="p-6 flex flex-col items-start space-y-4">
                            <div className={`p-3 rounded-full ${item.bg}`}>
                                <item.icon className={`h-6 w-6 ${item.color}`} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">
                                    {item.label}
                                </p>
                                <h2 className="text-3xl font-bold">
                                    {loading ? <Skeleton className="h-9 w-12" /> : item.value}
                                </h2>
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            ))}
        </div>
    );
}
