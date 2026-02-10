import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, ArrowRight, Building2, User, Lock, Mail, ChevronLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import axios from "axios";
import AuthLayout from "@/components/layout/AuthLayout";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { cn } from "@/lib/utils";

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
  const [isPasswordTyping, setIsPasswordTyping] = useState(false);

  // Registration Gate State
  const [isRegistrationEnabled, setIsRegistrationEnabled] = useState(false);
  const [isCheckingConfig, setIsCheckingConfig] = useState(true);

  // Multi-step state
  const [step, setStep] = useState(1); // 1: Details, 2: OTP Verification
  const [otp, setOtp] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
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

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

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

    const verifyResult = await verifyRegistrationOTP(formData.email, otp);

    if (!verifyResult.success || !verifyResult.registrationToken) {
      setIsLoading(false);
      toast.error(verifyResult.error || "Invalid or expired verification code.");
      return;
    }

    const result = await register({
      name: accountType === "individual" ? `${formData.firstName} ${formData.lastName}` : formData.companyName,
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
      if (result.errors) {
        const firstError = Object.values(result.errors)[0] as string[];
        toast.error(firstError[0] || result.error || "Registration failed.");
      } else {
        toast.error(result.error || "Registration failed. Please try again.");
      }
    }
  };

  if (isCheckingConfig) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gold"></div>
      </div>
    );
  }

  if (!isRegistrationEnabled) {
    return (
      <AuthLayout title="Registration Closed">
        <div className="space-y-6 max-w-sm">
          <div className="w-16 h-16 dark:bg-white/5 bg-black/5 rounded-2xl flex items-center justify-center border dark:border-white/5 border-black/5 shadow-xl">
            <Lock size={32} className="dark:text-white/40 text-black/40" />
          </div>
          <div className="space-y-3">
            <p className="dark:text-white/60 text-black/60 text-sm leading-relaxed">
              New account registration is currently disabled by the administrator.
            </p>
          </div>
          <Button
            onClick={() => navigate("/login")}
            className="w-full h-14 rounded-2xl bg-gold hover:opacity-90 text-primary-foreground font-bold transition-all"
          >
            Back to Login
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={step === 1 ? "Create new account" : "Verify your email"}
      subtitle={
        <span>
          Already a member?{" "}
          <Link
            to={`/login${searchParams.toString() ? `?${searchParams.toString()}` : ''}`}
            className="dark:text-gold text-plum-light hover:text-gold font-semibold transition-colors"
          >
            Log In
          </Link>
        </span>
      }
    >
      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-2xl"
          >
            {/* Account Type Selection */}
            <div className="flex gap-2 mb-6">
              <button
                type="button"
                onClick={() => setAccountType("individual")}
                className={cn(
                  "flex-1 flex items-center gap-2.5 p-2.5 rounded-xl border-2 transition-all duration-300",
                  accountType === "individual"
                    ? "dark:border-gold border-plum-light dark:bg-gold/5 bg-plum/5"
                    : "dark:bg-black/20 bg-gray-50 dark:border-white/5 border-black/5 opacity-60 hover:opacity-100"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center transition-colors shadow-sm shrink-0",
                  accountType === "individual" ? "dark:bg-gold bg-plum text-white dark:text-primary-foreground" : "dark:bg-white/10 bg-white dark:text-white/40 text-black/40"
                )}>
                  <User size={16} />
                </div>
                <div className="text-left">
                  <span className={cn("text-[9px] font-bold uppercase tracking-widest block leading-none", accountType === "individual" ? "dark:text-gold text-plum-light" : "dark:text-white/40 text-black/40")}>Individual</span>
                  <span className={cn("text-[7px] font-medium leading-none dark:text-white/30 text-black/30", accountType === "individual" ? "dark:text-white/40" : "hidden")}>Personal Profile</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAccountType("company")}
                className={cn(
                  "flex-1 flex items-center gap-2.5 p-2.5 rounded-xl border-2 transition-all duration-300",
                  accountType === "company"
                    ? "dark:border-gold border-plum-light dark:bg-gold/5 bg-plum/5"
                    : "dark:bg-black/20 bg-gray-50 dark:border-white/5 border-black/5 opacity-60 hover:opacity-100"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center transition-colors shadow-sm shrink-0",
                  accountType === "company" ? "dark:bg-gold bg-plum text-white dark:text-primary-foreground" : "dark:bg-white/10 bg-white dark:text-white/40 text-black/40"
                )}>
                  <Building2 size={16} />
                </div>
                <div className="text-left">
                  <span className={cn("text-[9px] font-bold uppercase tracking-widest block leading-none", accountType === "company" ? "dark:text-gold text-plum-light" : "dark:text-white/40 text-black/40")}>Company</span>
                  <span className={cn("text-[7px] font-medium leading-none dark:text-white/30 text-black/30", accountType === "company" ? "dark:text-white/40" : "hidden")}>Business Entity</span>
                </div>
              </button>
            </div>

            <form onSubmit={handleSendOTP} className="space-y-4">
              {/* Name Fields Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {accountType === "individual" ? (
                  <>
                    <AuthInput
                      id="firstName"
                      label="First name"
                      type="text"
                      placeholder="Michal"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      required
                    />
                    <AuthInput
                      id="lastName"
                      label="Last name"
                      type="text"
                      placeholder="Masiak"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      required
                    />
                  </>
                ) : (
                  <AuthInput
                    id="companyName"
                    label="Company Name"
                    type="text"
                    placeholder="Acme Corporation"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    required
                    className="md:col-span-2"
                  />
                )}
              </div>

              {/* Email Input */}
              <AuthInput
                id="email"
                label="Email"
                type="email"
                placeholder="michal.masiak@anywhere.co"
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
                placeholder="........"
                value={formData.password}
                onChange={(e) => {
                  setFormData({ ...formData, password: e.target.value });
                  if (!isPasswordTyping) setIsPasswordTyping(true);
                }}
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
              />

              {/* Password Requirements Overlay */}
              {isPasswordTyping && (
                <div className="dark:bg-white/5 bg-black/5 backdrop-blur-sm rounded-xl p-3 border dark:border-white/5 border-black/5 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <RequirementItem label="8+ characters" met={passwordRequirements.minLength} />
                    <RequirementItem label="Mixed case" met={passwordRequirements.hasMixedCase} />
                    <RequirementItem label="Number included" met={passwordRequirements.hasNumber} />
                    <RequirementItem label="Special char" met={passwordRequirements.hasSymbol} />
                  </div>
                </div>
              )}

              {/* Confirm Password */}
              <AuthInput
                id="confirmPassword"
                label="Confirm Password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="........"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
                icon={
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="hover:text-white transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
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
                          className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                        />
                        <span>Creating Account...</span>
                      </motion.div>
                    ) : (
                      <motion.span
                        key="normal"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-2"
                      >
                        Create account
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              </div>
            </form>

            <div className="mt-8 pt-4 border-t dark:border-white/5 border-black/5 text-center">
              <p className="text-[10px] dark:text-white/30 text-black/40 leading-relaxed max-w-sm mx-auto">
                By creating an account, you agree to our{" "}
                <Link to="/terms" className="dark:text-gold text-plum-light hover:text-gold hover:underline transition-colors">Terms of Service</Link> and{" "}
                <Link to="/privacy" className="dark:text-gold text-plum-light hover:text-gold hover:underline transition-colors">Privacy Policy</Link>
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-8 max-w-md"
          >
            <div className="space-y-2">
              <p className="dark:text-white/50 text-black/50 text-sm">
                We've sent a 6-digit verification code to <br />
                <span className="dark:text-white text-black font-bold">{formData.email}</span>
              </p>
            </div>

            <div className="flex flex-col items-center justify-center space-y-8">
              <div className="dark:bg-white/5 bg-black/5 p-6 rounded-3xl border dark:border-white/5 border-black/5 inline-block backdrop-blur-sm">
                <InputOTP
                  maxLength={6}
                  value={otp}
                  onChange={(value) => setOtp(value)}
                  onComplete={handleVerifyAndRegister}
                >
                  <InputOTPGroup className="gap-2">
                    <InputOTPSlot index={0} className="w-12 h-14 text-xl font-bold rounded-2xl dark:border-white/10 border-black/5 dark:bg-black/40 bg-gray-100/50 transition-colors" />
                    <InputOTPSlot index={1} className="w-12 h-14 text-xl font-bold rounded-2xl dark:border-white/10 border-black/5 dark:bg-black/40 bg-gray-100/50 transition-colors" />
                    <InputOTPSlot index={2} className="w-12 h-14 text-xl font-bold rounded-2xl dark:border-white/10 border-black/5 dark:bg-black/40 bg-gray-100/50 transition-colors" />
                    <InputOTPSlot index={3} className="w-12 h-14 text-xl font-bold rounded-2xl dark:border-white/10 border-black/5 dark:bg-black/40 bg-gray-100/50 transition-colors" />
                    <InputOTPSlot index={4} className="w-12 h-14 text-xl font-bold rounded-2xl dark:border-white/10 border-black/5 dark:bg-black/40 bg-gray-100/50 transition-colors" />
                    <InputOTPSlot index={5} className="w-12 h-14 text-xl font-bold rounded-2xl dark:border-white/10 border-black/5 dark:bg-black/40 bg-gray-100/50 transition-colors" />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              <div className="w-full space-y-4">
                <Button
                  onClick={handleVerifyAndRegister}
                  disabled={isLoading || otp.length < 6}
                  className="w-full h-14 rounded-2xl dark:bg-gold bg-plum hover:bg-gold text-white font-bold shadow-lg dark:shadow-gold/20 shadow-plum/10 transition-all relative overflow-hidden"
                >
                  <AnimatePresence mode="wait">
                    {isLoading ? (
                      <motion.div
                        key="verifying"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center justify-center gap-2"
                      >
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                          className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                        />
                        <span>Verifying...</span>
                      </motion.div>
                    ) : (
                      <motion.span
                        key="verify-idle"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        Verify & Register
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>

                <div className="flex items-center justify-between px-2">
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={isResending}
                    className="text-xs dark:text-gold text-plum-light hover:text-gold font-bold transition-all flex items-center gap-2"
                  >
                    {isResending ? <RefreshCw size={14} className="animate-spin" /> : <Mail size={14} />}
                    Resend code
                  </button>
                  <button
                    onClick={() => setStep(1)}
                    className="text-xs dark:text-white/30 text-plum-light hover:text-gold transition-all flex items-center gap-1 font-medium"
                  >
                    <ChevronLeft size={14} />
                    Change email
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
};

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
}

const AuthInput = ({ label, id, icon, className, ...props }: AuthInputProps) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className={cn("group/input", className)}>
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
    </div>
  );
};

const RequirementItem = ({ label, met }: { label: string; met: boolean }) => (
  <div className="flex items-center gap-2">
    <div className={cn(
      "w-1 h-1 rounded-full transition-all duration-300",
      met ? "dark:bg-gold bg-plum dark:shadow-[0_0_8px_rgba(255,162,1,0.6)] shadow-[0_0_8px_rgba(115,0,62,0.4)]" : "dark:bg-white/10 bg-black/20"
    )} />
    <span className={cn(
      "text-[10px] tracking-wide transition-colors whitespace-nowrap",
      met ? "dark:text-white text-black font-bold" : "dark:text-white/30 text-black/50"
    )}>
      {label}
    </span>
  </div>
);

export default Register;
