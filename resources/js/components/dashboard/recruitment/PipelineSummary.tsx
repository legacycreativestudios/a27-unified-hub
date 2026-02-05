import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface PipelineProps {
    data: {
        pending: number;
        reviewed: number;
        shortlisted: number;
        interviewed: number;
        hired: number;
        rejected: number;
    } | null;
    loading: boolean;
}

export default function PipelineSummary({ data, loading }: PipelineProps) {
    if (loading) return <Skeleton className="h-48 w-full" />;

    const stages = [
        { label: "Pending", value: data?.pending || 0, color: "bg-yellow-500" },
        { label: "Reviewed", value: data?.reviewed || 0, color: "bg-blue-400" },
        { label: "Shortlisted", value: data?.shortlisted || 0, color: "bg-indigo-500" },
        { label: "Interview", value: data?.interviewed || 0, color: "bg-purple-500" },
        { label: "Hired", value: data?.hired || 0, color: "bg-green-500" },
    ];

    const total = stages.reduce((acc, curr) => acc + curr.value, 0);

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="text-lg font-semibold">Candidate Pipeline</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {/* Visual Funnel Bar */}
                    <div className="flex h-4 w-full rounded-full overflow-hidden bg-secondary">
                        {stages.map((stage, idx) => {
                            if (stage.value === 0) return null;
                            const width = total > 0 ? (stage.value / total) * 100 : 0;
                            return (
                                <div
                                    key={idx}
                                    style={{ width: `${width}%` }}
                                    className={`${stage.color}`}
                                    title={`${stage.label}: ${stage.value}`}
                                />
                            );
                        })}
                    </div>

                    {/* Legend Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {stages.map((stage, idx) => (
                            <div key={idx} className="flex flex-col items-center justify-center p-3 rounded-lg bg-secondary/20 hover:bg-secondary/40 transition-colors">
                                <div className={`h-2 w-2 rounded-full mb-2 ${stage.color}`} />
                                <span className="text-xl font-bold">{stage.value}</span>
                                <span className="text-xs text-muted-foreground">{stage.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
