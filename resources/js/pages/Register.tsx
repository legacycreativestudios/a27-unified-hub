import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, ArrowRight, Building2, User, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Logo from "@/components/layout/Logo";
import BoxedLayout from "@/components/layout/BoxedLayout";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";

type AccountType = "individual" | "company";

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [accountType, setAccountType] = useState<AccountType>("individual");

  // Registration Gate State
  const [isRegistrationEnabled, setIsRegistrationEnabled] = useState(false);
  const [isCheckingConfig, setIsCheckingConfig] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    companyName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    checkRegistrationStatus();
  }, []);

  const checkRegistrationStatus = async () => {
    try {
      // Use relative path - axios baseURL is /api
      const { data } = await axios.get('/public/config');

      console.log("Registration Config:", data);

      // robust check for true/1/'1' vs false/0/'0'/null
      const isEnabled = data.registration_enabled === true ||
        data.registration_enabled === 'true' ||
        data.registration_enabled === 1 ||
        data.registration_enabled === '1';

      setIsRegistrationEnabled(isEnabled);
    } catch (error) {
      console.error("Failed to check registration status", error);
      // specific handling: if API fails, keep it disabled (default false) for safety
      // setIsRegistrationEnabled(true); // OLD: Default true
    } finally {
      setIsCheckingConfig(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate password match
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    // Validate password length
    if (formData.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);

    const result = await register({
      name: accountType === "individual" ? formData.name : formData.companyName,
      email: formData.email,
      password: formData.password,
      password_confirmation: formData.confirmPassword,
      account_type: accountType,
      company_name: accountType === "company" ? formData.companyName : undefined,
    });

    setIsLoading(false);

    if (result.success) {
      toast.success("Account created successfully! Welcome to A27.");

      const redirectUrl = searchParams.get("redirect");
      if (redirectUrl) {
        navigate(redirectUrl);
        return;
      }

      navigate("/dashboard");
    } else {
      toast.error(result.error || "Registration failed. Please try again.");
    }
  };

  // Loading State for Config
  if (isCheckingConfig) {
    return (
      <BoxedLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </BoxedLayout>
    );
  }

  // Registration Closed View
  if (!isRegistrationEnabled) {
    return (
      <BoxedLayout>
        <div className="min-h-screen flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full"
          >
            <Card className="border-border/50 shadow-xl">
              <CardContent className="p-8 text-center space-y-6">
                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                  <Lock size={32} />
                </div>
                <div className="space-y-2">
                  <h1 className="text-2xl font-bold font-heading">Registration Closed</h1>
                  <p className="text-muted-foreground text-sm">
                    New account registration is currently disabled by the administrator.
                  </p>
                  <p className="text-muted-foreground text-xs mt-2">
                    If you believe this is an error or need an account, please contact support.
                  </p>
                </div>
                <div className="pt-4">
                  <Link to="/login">
                    <Button className="w-full gap-2">
                      <ArrowRight size={16} />
                      Back to Login
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
            <div className="mt-8 text-center">
              <Logo size="sm" className="opacity-50 mx-auto" />
            </div>
          </motion.div>
        </div>
      </BoxedLayout>
    );
  }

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

            <h1 className="font-heading text-3xl font-bold mb-2">Create your account</h1>
            <p className="text-muted-foreground mb-8">
              Join A27 and access all services from one place
            </p>

            {/* Account Type Toggle */}
            <div className="flex gap-3 mb-8">
              <button
                type="button"
                onClick={() => setAccountType("individual")}
                className={`flex-1 flex items-center justify-center gap-3 p-4 rounded-xl border transition-all ${accountType === "individual"
                  ? "border-primary bg-primary/5 text-foreground"
                  : "border-border bg-secondary/50 text-muted-foreground hover:border-primary/50"
                  }`}
              >
                <User size={20} />
                <span className="font-medium">Individual</span>
              </button>
              <button
                type="button"
                onClick={() => setAccountType("company")}
                className={`flex-1 flex items-center justify-center gap-3 p-4 rounded-xl border transition-all ${accountType === "company"
                  ? "border-primary bg-primary/5 text-foreground"
                  : "border-border bg-secondary/50 text-muted-foreground hover:border-primary/50"
                  }`}
              >
                <Building2 size={20} />
                <span className="font-medium">Company</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {accountType === "individual" ? (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="h-12 bg-secondary border-border focus:border-primary"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    type="text"
                    placeholder="Acme Corporation"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    required
                    className="h-12 bg-secondary border-border focus:border-primary"
                  />
                </div>
              )}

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
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    minLength={8}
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
                <p className="text-xs text-muted-foreground">
                  Must be at least 8 characters
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required
                    minLength={8}
                    className="h-12 bg-secondary border-border focus:border-primary pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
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
                    Creating account...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Create Account
                    <ArrowRight size={18} />
                  </span>
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                By creating an account, you agree to our{" "}
                <Link to="/terms" className="text-primary hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>
              </p>
            </form>

            <p className="text-center mt-8 text-muted-foreground">
              Already have an account?{" "}
              <Link to={`/login${searchParams.toString() ? `?${searchParams.toString()}` : ''}`} className="text-primary hover:underline font-medium">
                Sign in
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
              Start Your Journey<br />
              <span className="gradient-text">With A27</span>
            </h2>
            <p className="text-muted-foreground">
              Whether you're hiring, job seeking, looking for property,
              or need professional services — we've got you covered.
            </p>
          </motion.div>
        </div>
      </div>
    </BoxedLayout>
  );
};

export default Register;
