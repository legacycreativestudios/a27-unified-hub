import { useState } from "react";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle,
    DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select, SelectContent, SelectItem,
    SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Star, Loader2, CheckCircle2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

interface InterviewFeedbackModalProps {
    interview: any;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: (updatedInterview: any) => void;
}

const InterviewFeedbackModal = ({
    interview,
    open,
    onOpenChange,
    onSuccess
}: InterviewFeedbackModalProps) => {
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        rating: interview?.feedback?.rating || 0,
        technical_rating: interview?.feedback?.technical_rating || 0,
        cultural_rating: interview?.feedback?.cultural_rating || 0,
        feedback: interview?.feedback?.feedback || "",
        decision: interview?.feedback?.decision || "next_round"
    });

    const setRating = (key: string, value: number) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const handleSubmit = async () => {
        if (formData.rating === 0) {
            toast.error("Please provide an overall rating");
            return;
        }

        setSubmitting(true);
        try {
            const response = await axios.post(`/interviews/${interview.id}/feedback`, formData);
            const decision = formData.decision;
            let successMsg = "Feedback submitted successfully";

            if (decision === 'hire') successMsg = "Candidate recommended for hire! Proceeding to Offer flow.";
            if (decision === 'reject') successMsg = "Candidate rejected. Rejection notice pre-filled.";

            toast.success(successMsg);
            onSuccess(response.data.interview);
            onOpenChange(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to submit feedback");
        } finally {
            setSubmitting(false);
        }
    };

    const StarRating = ({ value, onSelect, label }: { value: number, onSelect: (v: number) => void, label: string }) => (
        <div className="space-y-1.5">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">{label}</Label>
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={() => onSelect(star)}
                        className="transition-transform hover:scale-110 active:scale-95"
                    >
                        <Star
                            className={`h-5 w-5 ${star <= value ? 'fill-yellow-500 text-yellow-500' : 'text-muted-foreground/20'}`}
                        />
                    </button>
                ))}
            </div>
        </div>
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden border-primary/20 bg-[#0c1117]">
                <DialogHeader className="p-4 pb-0">
                    <DialogTitle className="text-xl font-bold flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-primary" />
                        Interview Feedback
                    </DialogTitle>
                    <DialogDescription className="text-xs leading-relaxed">
                        Assess <strong>{interview?.application?.applicant?.name}</strong> for <strong>{interview?.application?.job?.title}</strong>.
                    </DialogDescription>
                </DialogHeader>

                <div className="px-4 py-3 space-y-4">
                    <div className="grid grid-cols-2 gap-4 items-end">
                        <StarRating
                            label="Overall Impression"
                            value={formData.rating}
                            onSelect={(v) => setRating('rating', v)}
                        />
                        <div className="space-y-1.5">
                            <Label htmlFor="decision" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Next Step</Label>
                            <Select
                                value={formData.decision}
                                onValueChange={(v) => setFormData(prev => ({ ...prev, decision: v }))}
                            >
                                <SelectTrigger id="decision" className="h-8 text-xs font-semibold bg-muted/20 border-primary/10">
                                    <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="next_round">Next Round</SelectItem>
                                    <SelectItem value="shortlist">Shortlist</SelectItem>
                                    <SelectItem value="hire">Hire</SelectItem>
                                    <SelectItem value="reject">Reject</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-1 border-t border-white/5 mt-1">
                        <StarRating
                            label="Technical Fit"
                            value={formData.technical_rating}
                            onSelect={(v) => setRating('technical_rating', v)}
                        />
                        <StarRating
                            label="Cultural Fit"
                            value={formData.cultural_rating}
                            onSelect={(v) => setRating('cultural_rating', v)}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="feedback" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Detailed Evaluation</Label>
                        <Textarea
                            id="feedback"
                            placeholder="Performance, strengths, and weaknesses..."
                            value={formData.feedback}
                            onChange={(e) => setFormData(prev => ({ ...prev, feedback: e.target.value }))}
                            className="min-h-[70px] text-xs resize-none bg-muted/20 border-primary/10 transition-all focus:min-h-[100px]"
                        />
                    </div>
                </div>

                <DialogFooter className="p-4 pt-0 gap-2 sm:gap-0 bg-muted/5 border-t border-white/5">
                    <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} disabled={submitting} className="h-8 text-xs font-bold">
                        Cancel
                    </Button>
                    <Button size="sm" onClick={handleSubmit} disabled={submitting} className="h-8 text-xs font-bold px-4">
                        {submitting ? (
                            <>
                                <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="mr-1.5 h-3 w-3" />
                                Submit Assessment
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default InterviewFeedbackModal;
