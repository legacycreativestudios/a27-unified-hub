import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Logo from "@/components/layout/Logo";
import BoxedLayout from "@/components/layout/BoxedLayout";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await login(formData.email, formData.password);

    setIsLoading(false);

    if (result.success && result.user) {
      const redirectUrl = searchParams.get("redirect");

      if (redirectUrl) {
        toast.success("Welcome back! Continuing to your destination...");
        navigate(redirectUrl);
        return;
      }

      toast.success("Welcome back! Redirecting to dashboard...");

      // Role-based redirection
      if (result.user.role === 'admin') {
        navigate("/dashboard/admin");
      } else if (result.user.role === 'staff') {
        navigate("/dashboard/staff");
      } else {
        navigate("/dashboard");
      }
    } else {
      toast.error(result.error || "Login failed. Please check your credentials.");
    }
  };

  return (
    <BoxedLayout>
      <div className="min-h-screen flex">
        {/* Left Panel - Form */}
        <div className="flex-1 flex items-center justify-center p-6 md:p-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
          >
            <div className="mb-10">
              <Logo size="md" />
            </div>

            <h1 className="font-heading text-3xl font-bold mb-2">Welcome back</h1>
            <p className="text-muted-foreground mb-8">
              Sign in to access your unified dashboard
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="h-12 bg-secondary border-border focus:border-primary"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    to="/forgot-password"
                    className="text-sm text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    className="h-12 bg-secondary border-border focus:border-primary pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="premium"
                size="lg"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Sign In
                    <ArrowRight size={18} />
                  </span>
                )}
              </Button>
            </form>



            <p className="text-center mt-6 text-muted-foreground">
              Don't have an account?{" "}
              <Link to={`/register${searchParams.toString() ? `?${searchParams.toString()}` : ''}`} className="text-primary hover:underline font-medium">
                Create one
              </Link>
            </p>
          </motion.div>
        </div>

        {/* Right Panel - Branding */}
        <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-secondary via-card to-background p-10 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxjaXJjbGUgY3g9IjIwIiBjeT0iMjAiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiLz48L2c+PC9zdmc+')] opacity-50" />
          <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 left-0 w-80 h-80 bg-gold/5 rounded-full blur-3xl" />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="relative text-center max-w-lg"
          >
            <div className="w-24 h-24 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-gold to-gold-dark flex items-center justify-center">
              <span className="font-heading text-4xl font-bold text-primary-foreground">A</span>
            </div>
            <h2 className="font-heading text-3xl font-bold mb-4">
              One Platform,<br />
              <span className="gradient-text">Infinite Possibilities</span>
            </h2>
            <p className="text-muted-foreground">
              Access recruitment, real estate, cleaning, and interior design
              services — all from your personalized dashboard.
            </p>
          </motion.div>
        </div>
      </div>
    </BoxedLayout>
  );
};

export default Login;
