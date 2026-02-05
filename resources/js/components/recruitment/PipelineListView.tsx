import { Candidate, PipelineStage } from "./KanbanBoard";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { formatDistanceToNow } from "date-fns";

interface PipelineListViewProps {
    candidates: Candidate[];
    onStatusChange: (candidateId: string, newStage: PipelineStage) => void;
}

const PipelineListView = ({ candidates, onStatusChange }: PipelineListViewProps) => {
    const stages: PipelineStage[] = ["Applied", "Screening", "Interview", "Offer", "Hired", "Rejected"];

    // Helper to get status color
    const getStatusColor = (stage: PipelineStage) => {
        switch (stage) {
            case 'Applied': return 'bg-blue-500/10 text-blue-700 border-blue-200';
            case 'Screening': return 'bg-purple-500/10 text-purple-700 border-purple-200';
            case 'Interview': return 'bg-orange-500/10 text-orange-700 border-orange-200';
            case 'Offer': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
            case 'Hired': return 'bg-green-500/10 text-green-700 border-green-200';
            case 'Rejected': return 'bg-red-500/10 text-red-700 border-red-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    if (candidates.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 border rounded-xl bg-muted/10 text-muted-foreground border-dashed">
                <p>No candidates found in this job pipeline.</p>
            </div>
        );
    }

    return (
        <div className="bg-card rounded-xl border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[300px]">Candidate</TableHead>
                        <TableHead>Applied</TableHead>
                        <TableHead>Match Score</TableHead>
                        <TableHead>Current Stage</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {candidates.map((candidate) => (
                        <TableRow key={candidate.id}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-9 w-9 border">
                                        <AvatarImage src={candidate.avatar} />
                                        <AvatarFallback>{candidate.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="font-semibold">{candidate.name}</div>
                                        <div className="text-xs text-muted-foreground">{candidate.role}</div>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                {formatDistanceToNow(new Date(candidate.applied_at), { addSuffix: true })}
                            </TableCell>
                            <TableCell>
                                {candidate.match_score !== undefined && (
                                    <Badge variant={candidate.match_score >= 75 ? "default" : "secondary"} className={candidate.match_score >= 75 ? "bg-green-600" : ""}>
                                        {Math.round(candidate.match_score)}%
                                    </Badge>
                                )}
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline" className={`font-medium border ${getStatusColor(candidate.stage)}`}>
                                    {candidate.stage}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <Select
                                    defaultValue={candidate.stage}
                                    onValueChange={(val) => onStatusChange(candidate.id, val as PipelineStage)}
                                >
                                    <SelectTrigger className="w-[140px] ml-auto h-8 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {stages.map((stage) => (
                                            <SelectItem key={stage} value={stage}>
                                                Move to {stage}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
};

export default PipelineListView;
