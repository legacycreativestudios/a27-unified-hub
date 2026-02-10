import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { CandidateProfileView } from "./CandidateProfileView";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CandidateProfileDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    candidateId: number | string | null;
    jobId?: string | number | null;
    candidateName?: string;
}

export const CandidateProfileDialog = ({
    open,
    onOpenChange,
    candidateId,
    jobId,
    candidateName
}: CandidateProfileDialogProps) => {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-5xl max-h-[90vh] p-0 overflow-hidden font-body">
                <DialogHeader className="p-6 pb-0 sr-only">
                    <DialogTitle>Candidate Profile: {candidateName}</DialogTitle>
                </DialogHeader>
                <ScrollArea className="max-h-[calc(90vh)] p-8 pt-12">
                    {candidateId && (
                        <CandidateProfileView
                            candidateId={candidateId}
                            jobId={jobId}
                            showActions={true}
                        />
                    )}
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
};
