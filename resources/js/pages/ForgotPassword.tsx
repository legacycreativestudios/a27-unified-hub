import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Logo from "@/components/layout/Logo";
import BoxedLayout from "@/components/layout/BoxedLayout";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const ForgotPassword = () => {
    const { forgotPassword } = useAuth();
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSent, setIsSent] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const result = await forgotPassword(email);

        setIsLoading(false);

        if (result.success) {
            setIsSent(true);
            toast.success(result.message || "Reset link sent!");
        } else {
            toast.error(result.message || "Failed to send reset link.");
        }
    };

    return (
        <BoxedLayout>
            <div className="min-h-screen flex items-center justify-center p-6 md:p-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md p-8 bg-card border border-border rounded-2xl shadow-xl"
                >
                    <div className="mb-10 text-center">
                        <Link to="/" className="inline-block">
                            <Logo size="md" />
                        </Link>
                    </div>

                    {!isSent ? (
                        <>
                            <h1 className="font-heading text-3xl font-bold mb-2 text-center">Forgot Password?</h1>
                            <p className="text-muted-foreground mb-8 text-center">
                                Enter your email address and we'll send you a link to reset your password.
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <div className="relative">
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="you@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                            className="h-12 bg-secondary border-border focus:border-primary pl-12"
                                        />
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    variant="premium"
                                    size="lg"
                                    className="w-full h-12"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <span className="flex items-center gap-2">
                                            <span className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                            Sending...
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            Send Reset Link
                                            <Send size={18} />
                                        </span>
                                    )}
                                </Button>
                            </form>
                        </>
                    ) : (
                        <div className="text-center py-4">
                            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Send className="text-primary" size={40} />
                            </div>
                            <h2 className="text-2xl font-bold mb-4">Check your email</h2>
                            <p className="text-muted-foreground mb-8">
                                We've sent a password reset link to <strong>{email}</strong>.
                                Please check your inbox (and spam folder) for further instructions.
                            </p>
                            <Button
                                variant="outline"
                                className="w-full h-12"
                                onClick={() => setIsSent(false)}
                            >
                                Try a different email
                            </Button>
                        </div>
                    )}

                    <div className="mt-8 text-center">
                        <Link
                            to="/login"
                            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                        >
                            <ArrowLeft size={16} />
                            Back to Sign In
                        </Link>
                    </div>
                </motion.div>
            </div>
        </BoxedLayout>
    );
};

export default ForgotPassword;
