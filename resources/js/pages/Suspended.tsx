import { motion } from "framer-motion";
import { Ban, Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import BoxedLayout from "@/components/layout/BoxedLayout";
import Logo from "@/components/layout/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const Suspended = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <BoxedLayout>
            <div className="min-h-screen flex items-center justify-center p-6 md:p-10">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md bg-card border rounded-xl shadow-lg p-8 text-center"
                >
                    <div className="mb-6 flex justify-center">
                        <div className="h-20 w-20 bg-red-100 rounded-full flex items-center justify-center">
                            <Ban className="h-10 w-10 text-red-600" />
                        </div>
                    </div>

                    <h1 className="font-heading text-2xl font-bold mb-2">Account Suspended</h1>
                    <p className="text-muted-foreground mb-8">
                        Your account has been suspended due to a violation of our terms or suspicious activity.
                        Please contact support if you believe this is a mistake.
                    </p>

                    <div className="space-y-3">
                        <Button
                            className="w-full gap-2"
                            onClick={() => window.location.href = "mailto:support@a27unifiedhub.com"}
                        >
                            <Mail size={16} /> Contact Support
                        </Button>
                        <Button
                            variant="outline"
                            className="w-full gap-2"
                            onClick={handleLogout}
                        >
                            <ArrowLeft size={16} /> Return to Login
                        </Button>
                    </div>

                    <div className="mt-8 pt-6 border-t">
                        <Logo size="sm" />
                    </div>
                </motion.div>
            </div>
        </BoxedLayout>
    );
};

export default Suspended;
