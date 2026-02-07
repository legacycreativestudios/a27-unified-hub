import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, ArrowRight, Building2, User, Lock, Mail, ChevronLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Logo from "@/components/layout/Logo";
import BoxedLayout from "@/components/layout/BoxedLayout";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

type AccountType = "individual" | "company";

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, sendRegistrationOTP, verifyRegistrationOTP } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [accountType, setAccountType] = useState<AccountType>("individual");

  // Registration Gate State
  const [isRegistrationEnabled, setIsRegistrationEnabled] = useState(false);
  const [isCheckingConfig, setIsCheckingConfig] = useState(true);

  // Multi-step state
  const [step, setStep] = useState(1); // 1: Details, 2: OTP Verification
  const [otp, setOtp] = useState("");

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
      const { data } = await axios.get('/public/config');
      console.log("Registration Config:", data);

      const isEnabled = data.registration_enabled === true ||
        data.registration_enabled === 'true' ||
        data.registration_enabled === 1 ||
        data.registration_enabled === '1';

      setIsRegistrationEnabled(isEnabled);
    } catch (error) {
      console.error("Failed to check registration status", error);
    } finally {
      setIsCheckingConfig(false);
    }
  };

  const [passwordRequirements, setPasswordRequirements] = useState({
    minLength: false,
    hasLetter: false,
    hasMixedCase: false,
    hasNumber: false,
    hasSymbol: false,
  });

  useEffect(() => {
    const { password } = formData;
    setPasswordRequirements({
      minLength: password.length >= 8,
      hasLetter: /[a-zA-Z]/.test(password),
      hasMixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSymbol: /[^a-zA-Z\d]/.test(password),
    });
  }, [formData.password]);

  const isPasswordSecure = Object.values(passwordRequirements).every(req => req);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate password match
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    // Validate security
    if (!isPasswordSecure) {
      toast.error("Please meet all password security requirements");
      return;
    }

    setIsLoading(true);
    const result = await sendRegistrationOTP(formData.email);
    setIsLoading(false);

    if (result.success) {
      toast.success(result.message || "Verification code sent to your email.");
      setStep(2);
    } else {
      toast.error(result.error || "Failed to send verification code. Please try again.");
    }
  };

  const handleResendOTP = async () => {
    setIsResending(true);
    const result = await sendRegistrationOTP(formData.email);
    setIsResending(false);

    if (result.success) {
      toast.success("New verification code sent!");
      setOtp("");
    } else {
      toast.error(result.error || "Failed to resend code.");
    }
  };

  const handleVerifyAndRegister = async () => {
    if (otp.length !== 6) {
      toast.error("Please enter the 6-digit verification code");
      return;
    }

    setIsLoading(true);

    // 1. Verify OTP to get token
    const verifyResult = await verifyRegistrationOTP(formData.email, otp);

    if (!verifyResult.success || !verifyResult.registrationToken) {
      setIsLoading(false);
      toast.error(verifyResult.error || "Invalid or expired verification code.");
      return;
    }

    // 2. Complete Registration
    const result = await register({
      name: accountType === "individual" ? formData.name : formData.companyName,
      email: formData.email,
      password: formData.password,
      password_confirmation: formData.confirmPassword,
      account_type: accountType,
      company_name: accountType === "company" ? formData.companyName : undefined,
      registration_token: verifyResult.registrationToken,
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
      // Improved error display using validation errors if present
      if (result.errors) {
        const firstError = Object.values(result.errors)[0] as string[];
        toast.error(firstError[0] || result.error || "Registration failed.");
      } else {
        toast.error(result.error || "Registration failed. Please try again.");
      }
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

            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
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

                  <form onSubmit={handleSendOTP} className="space-y-5">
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

                      {/* Password Requirements Checklist */}
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-1">
                        <RequirementItem
                          label="8+ characters"
                          met={passwordRequirements.minLength}
                        />
                        <RequirementItem
                          label="Mixed case"
                          met={passwordRequirements.hasMixedCase}
                        />
                        <RequirementItem
                          label="One number"
                          met={passwordRequirements.hasNumber}
                        />
                        <RequirementItem
                          label="One symbol"
                          met={passwordRequirements.hasSymbol}
                        />
                      </div>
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
                          Sending code...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          Create Account
                          <ArrowRight size={18} />
                        </span>
                      )}
                    </Button>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <button
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-2"
                  >
                    <ChevronLeft size={16} />
                    Back to details
                  </button>

                  <div className="space-y-2">
                    <h1 className="font-heading text-3xl font-bold">Verify your email</h1>
                    <p className="text-muted-foreground">
                      We've sent a 6-digit verification code to <span className="text-foreground font-medium">{formData.email}</span>. Please enter it below.
                    </p>
                  </div>

                  <div className="flex flex-col items-center justify-center space-y-8 pt-4">
                    <div className="bg-secondary/50 p-6 rounded-2xl border border-border/50">
                      <InputOTP
                        maxLength={6}
                        value={otp}
                        onChange={(value) => setOtp(value)}
                        onComplete={handleVerifyAndRegister}
                      >
                        <InputOTPGroup className="gap-2">
                          <InputOTPSlot index={0} className="w-12 h-14 text-xl font-bold rounded-lg border-2 bg-background" />
                          <InputOTPSlot index={1} className="w-12 h-14 text-xl font-bold rounded-lg border-2 bg-background" />
                          <InputOTPSlot index={2} className="w-12 h-14 text-xl font-bold rounded-lg border-2 bg-background" />
                          <InputOTPSlot index={3} className="w-12 h-14 text-xl font-bold rounded-lg border-2 bg-background" />
                          <InputOTPSlot index={4} className="w-12 h-14 text-xl font-bold rounded-lg border-2 bg-background" />
                          <InputOTPSlot index={5} className="w-12 h-14 text-xl font-bold rounded-lg border-2 bg-background" />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>

                    <div className="w-full space-y-4">
                      <Button
                        onClick={handleVerifyAndRegister}
                        variant="premium"
                        size="lg"
                        className="w-full"
                        disabled={isLoading || otp.length < 6}
                      >
                        {isLoading ? (
                          <span className="flex items-center gap-2">
                            <span className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                            Verifying...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            Verify & Register
                            <ArrowRight size={18} />
                          </span>
                        )}
                      </Button>

                      <div className="text-center space-y-2">
                        <button
                          type="button"
                          onClick={handleResendOTP}
                          disabled={isResending}
                          className="text-sm text-primary hover:underline inline-flex items-center gap-2"
                        >
                          {isResending ? (
                            <RefreshCw size={14} className="animate-spin" />
                          ) : (
                            <Mail size={14} />
                          )}
                          Didn't receive a code? Resend
                        </button>
                        <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                          Can't find it? Check your spam or junk folder
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-8">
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

              <p className="text-center mt-6 text-muted-foreground">
                Already have an account?{" "}
                <Link to={`/login${searchParams.toString() ? `?${searchParams.toString()}` : ''}`} className="text-primary hover:underline font-medium">
                  Sign in
                </Link>
              </p>
            </div>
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

const RequirementItem = ({ label, met }: { label: string; met: boolean }) => (
  <div className="flex items-center gap-2">
    <div className={`w-1.5 h-1.5 rounded-full transition-colors ${met ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" : "bg-muted-foreground/30"}`} />
    <span className={`text-[11px] transition-colors ${met ? "text-foreground font-medium" : "text-muted-foreground"}`}>
      {label}
    </span>
  </div>
);

export default Register;
