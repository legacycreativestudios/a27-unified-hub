import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Mail, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "@/components/layout/AuthLayout";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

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
    <AuthLayout
      title="Welcome back"
      subtitle={
        <span>
          Don't have an account?{" "}
          <Link
            to={`/register${searchParams.toString() ? `?${searchParams.toString()}` : ''}`}
            className="dark:text-gold text-plum-light hover:text-gold font-semibold transition-colors"
          >
            Sign up
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        {/* Email Input */}
        <AuthInput
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
          icon={<Mail size={18} />}
        />

        {/* Password Input */}
        <AuthInput
          id="password"
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="Enter your password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
          icon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="hover:text-white transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          }
          extra={
            <Link
              to="/forgot-password"
              className="text-[10px] dark:text-white/30 text-plum-light hover:text-gold transition-colors mt-1 block w-fit font-medium"
            >
              Forgot password?
            </Link>
          }
        />

        <div className="flex items-center gap-4 pt-4">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate("/")}
            className="flex-1 h-12 rounded-xl dark:bg-white/5 bg-black/5 dark:text-white/60 text-black/60 border-none transition-all hover:bg-black/10 hover:text-black dark:hover:bg-white/10 dark:hover:text-white font-bold text-xs uppercase tracking-wider"
          >
            Back
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="flex-[2] h-12 rounded-xl dark:bg-gold bg-plum hover:bg-gold text-white font-bold shadow-lg dark:shadow-gold/20 shadow-plum/10 border-none transition-all group relative overflow-hidden"
          >
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2"
                >
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="w-2 h-2 rounded-full dark:bg-white bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                  />
                  <span>Signing In...</span>
                </motion.div>
              ) : (
                <motion.span
                  key="normal"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2"
                >
                  Sign In
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </motion.span>
              )}
            </AnimatePresence>
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  extra?: React.ReactNode;
}

const AuthInput = ({ label, id, icon, extra, className, ...props }: AuthInputProps) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="group/input">
      <div className={cn(
        "relative flex items-center gap-4 py-3 transition-all duration-300 border-b-2",
        isFocused
          ? "dark:border-gold border-plum-light"
          : "dark:border-white/10 border-black/10 hover:dark:border-white/20 hover:border-black/20"
      )}>
        <Label
          htmlFor={id}
          className={cn(
            "text-[10px] font-bold tracking-[0.15em] uppercase transition-all duration-300 w-24 shrink-0",
            isFocused ? "dark:text-gold text-plum-light" : "dark:text-white/40 text-black/40"
          )}
        >
          {label}
        </Label>
        <div className="relative flex-1 flex items-center gap-3">
          <Input
            id={id}
            className="flex-1 h-9 p-0 border-none bg-transparent focus-visible:ring-0 text-sm font-bold dark:text-white text-black placeholder:dark:text-white/10 placeholder:text-black/20"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            {...props}
          />
          {icon && <div className={cn("transition-colors duration-300 shrink-0", isFocused ? "dark:text-gold text-plum-light" : "dark:text-white/20 text-black/20")}>{icon}</div>}
        </div>
      </div>
      {extra}
    </div>
  );
};

export default Login;
