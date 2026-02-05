import { motion } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface InquirySuccessDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    title?: string;
    message?: string;
}

const InquirySuccessDialog = ({
    isOpen,
    onOpenChange,
    title = "Message Sent Successfully!",
    message = "Thank you for reaching out. Our team has received your inquiry and will get back to you within 24 hours."
}: InquirySuccessDialogProps) => {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-card border-border shadow-2xl rounded-3xl">
                <div className="relative p-8 text-center space-y-6">
                    {/* Background decoration */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10 -translate-y-1/2" />

                    <button
                        onClick={() => onOpenChange(false)}
                        className="absolute top-4 right-4 p-2 rounded-full hover:bg-secondary/80 text-muted-foreground transition-colors"
                    >
                        <X size={20} />
                    </button>

                    <motion.div
                        initial={{ scale: 0, rotate: -20 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
                        className="mx-auto w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center text-primary"
                    >
                        <CheckCircle2 size={48} />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="space-y-2"
                    >
                        <h3 className="text-2xl font-bold font-heading">{title}</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            {message}
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="pt-4"
                    >
                        <Button
                            onClick={() => onOpenChange(false)}
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 rounded-xl font-bold"
                        >
                            Back to Website
                        </Button>
                    </motion.div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default InquirySuccessDialog;
