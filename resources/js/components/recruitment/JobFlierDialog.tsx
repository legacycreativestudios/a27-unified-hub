import React from "react";
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "@/components/ui/dialog";
import { Palette } from "lucide-react";
import { JobFlierGenerator } from "./JobFlierGenerator";

interface JobFlierDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    job: {
        title: string;
        location: string;
        job_type?: string;
        type?: string;
        salary_min?: string | number;
        salary_max?: string | number;
        identifier?: string;
        slug?: string;
        id: string | number;
        requirements?: string;
        skills?: string | string[];
        featured_image_url?: string;
        employer?: {
            company_name?: string;
            logo_url?: string;
            email?: string;
            phone?: string;
        };
    };
}

export const JobFlierDialog: React.FC<JobFlierDialogProps> = ({
    open,
    onOpenChange,
    job,
}) => {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-4xl p-6 bg-slate-900 border-slate-800 text-slate-100 max-h-[95vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <DialogTitle className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                        <Palette size={20} className="text-primary" /> Generate Job Flier
                    </DialogTitle>
                </div>

                {open && <JobFlierGenerator job={job} />}
            </DialogContent>
        </Dialog>
    );
};
