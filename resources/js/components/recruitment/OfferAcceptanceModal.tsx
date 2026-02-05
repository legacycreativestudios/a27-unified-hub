import { useState } from "react";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle,
    DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
    FileText, ShieldCheck, AlertCircle,
    CheckCircle2, Loader2, Coins
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

interface OfferAcceptanceModalProps {
    application: any;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: (updatedApplication: any) => void;
}

const OfferAcceptanceModal = ({
    application,
    open,
    onOpenChange,
    onSuccess
}: OfferAcceptanceModalProps) => {
    const [submitting, setSubmitting] = useState(false);
    const [signature, setSignature] = useState("");
    const [agreed, setAgreed] = useState(false);

    if (!application) return null;

    const commissionAmount = application.commission_amount || (application.offered_salary * 0.5) || 0;
    const salary = application.offered_salary || 0;

    const termsAndConditions = `
        This Letter of Offer and Commission Agreement ("Agreement") is between the Candidate and the Platform.
        
        1. EMPLOYMENT OFFER: By signing this document, you acknowledge that you have received and intend to accept a job offer for the position of "${application.job?.title}" at "${application.job?.employer?.company_name}".
        
        2. SERVICE FEE (COMMISSION): You agree to pay a one-time placement commission fee to the Platform equivalent to 50% of your first month's gross salary.
        
        3. PAYMENT TERMS: The commission fee of ₦${commissionAmount.toLocaleString()} is due and payable within 5 business days of receiving your first salary payment from the employer.
        
        4. NON-CIRCUMVENTION: You agree not to enter into any private arrangements with the employer for the purpose of avoiding the platform service fee.
        
        5. DIGITAL SIGNATURE: By typing your name below and clicking "Accept & Sign", you are providing a legally binding digital signature to these terms.
    `;

    const handleSubmit = async () => {
        if (!agreed) {
            toast.error("Please agree to the terms and conditions");
            return;
        }

        if (!signature.trim()) {
            toast.error("Please provide your digital signature");
            return;
        }

        setSubmitting(true);
        try {
            const response = await axios.post(`/applications/${application.id}/accept-offer`, {
                signature_name: signature,
                contract_terms: termsAndConditions
            });

            toast.success("Congratulations! You have officially accepted the offer.");
            onSuccess(response.data.application);
            onOpenChange(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to accept offer");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[550px] p-0 overflow-hidden border-primary/20 bg-card">
                <div className="bg-primary/5 p-4 border-b border-primary/10">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                <FileText className="h-6 w-6" />
                            </div>
                            <div>
                                <DialogTitle className="text-xl font-bold">Offer Acceptance</DialogTitle>
                                <DialogDescription className="text-xs">
                                    Review and sign your placement agreement
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>
                </div>

                <div className="p-4 space-y-4 max-h-[50vh] overflow-y-auto">
                    {/* Summary Card */}
                    <div className="bg-muted/30 rounded-xl p-3 border border-border/50 flex flex-col gap-3">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1">Position</p>
                                <h4 className="font-bold text-sm">{application.job?.title}</h4>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1">Company</p>
                                <h4 className="font-bold text-sm">{application.job?.employer?.company_name}</h4>
                            </div>
                        </div>

                        <div className="pt-3 border-t border-border/50 grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1">Monthly Salary</p>
                                <p className="text-lg font-black text-foreground">₦{salary.toLocaleString()}</p>
                            </div>
                            <div className="bg-primary/5 p-2 rounded-lg border border-primary/10">
                                <p className="text-[10px] font-black uppercase text-primary/70 tracking-widest leading-none mb-1 flex items-center gap-1">
                                    <Coins className="h-3 w-3" />
                                    Platform Fee (50%)
                                </p>
                                <p className="text-lg font-black text-primary">₦{commissionAmount.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    {/* Terms Container */}
                    <div className="space-y-3">
                        <Label className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-green-600" />
                            Agreement Terms
                        </Label>
                        <div className="bg-muted/50 rounded-lg p-3 text-[11px] leading-relaxed text-muted-foreground border border-border/50 font-mono whitespace-pre-line max-h-[180px] overflow-y-auto">
                            {termsAndConditions}
                        </div>
                    </div>

                    {/* Signature Area */}
                    <div className="space-y-4 pt-2">
                        <div className="flex items-start gap-3">
                            <Checkbox
                                id="agree"
                                checked={agreed}
                                onCheckedChange={(checked) => setAgreed(checked as boolean)}
                                className="mt-1"
                            />
                            <Label htmlFor="agree" className="text-xs leading-tight cursor-pointer font-medium">
                                I confirm that I have read and agree to the terms of placement and the 50% commission service fee.
                            </Label>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="signature" className="text-xs font-bold uppercase tracking-wider">Digital Signature</Label>
                            <Input
                                id="signature"
                                placeholder="Type your full name as it appears on your profile"
                                value={signature}
                                onChange={(e) => setSignature(e.target.value)}
                                className="font-serif italic text-lg"
                            />
                            <p className="text-[10px] text-muted-foreground italic flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" />
                                Typing your name acts as a legally binding signature
                            </p>
                        </div>
                    </div>
                </div>

                <DialogFooter className="p-4 bg-muted/20 border-t border-border/50 flex items-center gap-3">
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={submitting || !agreed || !signature.trim()}
                        className="flex-1 font-bold h-11"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Accept & Sign
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default OfferAcceptanceModal;
