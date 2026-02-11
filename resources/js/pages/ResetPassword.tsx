import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Logo from "@/components/layout/Logo";
import BoxedLayout from "@/components/layout/BoxedLayout";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { resetPassword } = useAuth();

    const token = searchParams.get("token");
    const email = searchParams.get("email");

    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        password: "",
        password_confirmation: "",
    });

    useEffect(() => {
        if (!token || !email) {
            toast.error("Invalid reset link. Missing token or email.");
        }
    }, [token, email]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password !== formData.password_confirmation) {
            toast.error("Passwords do not match.");
            return;
        }

        setIsLoading(true);

        const result = await resetPassword({
            token,
            email,
            password: formData.password,
            password_confirmation: formData.password_confirmation,
        });

        setIsLoading(false);

        if (result.success) {
            setIsSuccess(true);
            toast.success(result.message || "Password reset successful! Logging you in...");
            setTimeout(() => navigate("/dashboard"), 2000);
        } else {
            toast.error(result.message || "Failed to reset password.");
        }
    };

    return (
        <BoxedLayout>
            <div className="min-h-screen flex items-center justify-center p-6 md:p-10">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md p-8 bg-card border border-border rounded-2xl shadow-xl"
                >
                    <div className="mb-10 text-center">
                        <Link to="/" className="inline-block">
                            <Logo size="md" />
                        </Link>
                    </div>

                    {!isSuccess ? (
                        <>
                            <h1 className="font-heading text-3xl font-bold mb-2 text-center">Reset Password</h1>
                            <p className="text-muted-foreground mb-8 text-center">
                                Please enter your new password below.
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="password">New Password</Label>
                                    <div className="relative">
                                        <Input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Min. 8 characters"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            required
                                            className="h-12 bg-secondary border-border focus:border-primary pl-12 pr-12"
                                        />
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        >
                                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password_confirmation">Confirm New Password</Label>
                                    <div className="relative">
                                        <Input
                                            id="password_confirmation"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Repeat new password"
                                            value={formData.password_confirmation}
                                            onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                                            required
                                            className="h-12 bg-secondary border-border focus:border-primary pl-12"
                                        />
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    variant="premium"
                                    size="lg"
                                    className="w-full h-12"
                                    disabled={isLoading || !token || !email}
                                >
                                    {isLoading ? (
                                        <span className="flex items-center gap-2">
                                            <span className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                            Resetting...
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            Update Password
                                            <ArrowRight size={18} />
                                        </span>
                                    )}
                                </Button>
                            </form>
                        </>
                    ) : (
                        <div className="text-center py-4">
                            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle className="text-green-500" size={40} />
                            </div>
                            <h2 className="text-2xl font-bold mb-4">Password reset!</h2>
                            <p className="text-muted-foreground mb-8">
                                Your password has been successfully updated. You're being redirected to your dashboard.
                            </p>
                            <Link to="/dashboard">
                                <Button variant="premium" className="w-full h-12">
                                    Go to Dashboard
                                </Button>
                            </Link>
                        </div>
                    )}
                </motion.div>
            </div>
        </BoxedLayout>
    );
};

export default ResetPassword;
