import React from "react";
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Palette } from "lucide-react";
import { JobFlierGenerator, JobFlierJobData } from "./JobFlierGenerator";

interface JobFlierDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    job: JobFlierJobData;
}

export const JobFlierDialog: React.FC<JobFlierDialogProps> = ({
    open,
    onOpenChange,
    job,
}) => {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-5xl p-6 bg-slate-900 border-slate-800 text-slate-100 max-h-[95vh] overflow-y-auto rounded-2xl">
                <div className="border-b border-slate-800 pb-3">
                    <DialogTitle className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                        <Palette size={20} className="text-primary" /> Generate Marketing Flier
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-400 mt-0.5">
                        Create high-impact social media cards for LinkedIn, WhatsApp Status, and Instagram.
                    </DialogDescription>
                </div>

                {open && <JobFlierGenerator job={job} />}
            </DialogContent>
        </Dialog>
    );
};

