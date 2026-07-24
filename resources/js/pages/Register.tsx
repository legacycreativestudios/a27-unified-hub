import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, ArrowRight, Building2, User, Lock, Mail, ChevronLeft, RefreshCw, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import axios from "axios";
import AuthLayout from "@/components/layout/AuthLayout";
import RegistrationShowcase from "@/components/auth/RegistrationShowcase";
import { cn } from "@/lib/utils";

type AccountType = "individual" | "company";

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, sendRegistrationOTP } = useAuth();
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
  const [registrationToken, setRegistrationToken] = useState("");
  
  // Smart recovery states
  const [pendingEmail, setPendingEmail] = useState("");
  const [pendingData, setPendingData] = useState<any>(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    companyName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    checkRegistrationStatus();
    
    // Set account type from URL if provided
    const type = searchParams.get('type');
    if (type === 'individual' || type === 'company') {
      setAccountType(type as AccountType);
    }

    // Check if we came from activation link (different device/browser flow)
    const emailParam = searchParams.get('email');
    const regTokenParam = searchParams.get('reg_token');
    if (emailParam && regTokenParam) {
      setFormData(prev => ({ ...prev, email: emailParam }));
      setRegistrationToken(regTokenParam);
    }

    // Search sessionStorage for any pending registration details
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith("registration_data_")) {
        try {
          const raw = sessionStorage.getItem(key);
          if (raw) {
            const data = JSON.parse(raw);
            if (data && data.email) {
              setPendingEmail(data.email);
              setPendingData(data);
              break;
            }
          }
        } catch (e) {
          // Ignore
        }
      }
    }
  }, [searchParams]);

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

  const handleRecoverRegistration = () => {
    if (pendingData) {
      setFormData({
        firstName: pendingData.firstName || "",
        lastName: pendingData.lastName || "",
        companyName: pendingData.companyName || "",
        email: pendingData.email || "",
        phone: pendingData.phone || "",
        password: pendingData.password || "",
        confirmPassword: pendingData.confirmPassword || "",
      });
      if (pendingData.accountType) {
        setAccountType(pendingData.accountType);
      }
      setPendingEmail("");
      setPendingData(null);
      toast.success("Details restored! Click Register to resend your activation link.");
    }
  };

  const handleClearPending = () => {
    if (pendingEmail) {
      sessionStorage.removeItem(`registration_data_${pendingEmail}`);
      setPendingEmail("");
      setPendingData(null);
      toast.info("Pending registration cleared.");
    }
  };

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

    // Direct registration if we already possess a pre-verified registration token (different device flow)
    if (registrationToken) {
      setIsLoading(true);
      const result = await register({
        name: accountType === "company" ? formData.companyName : `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        password_confirmation: formData.confirmPassword,
        account_type: accountType,
        company_name: formData.companyName,
        registration_token: registrationToken,
      });
      setIsLoading(false);

      if (result.success) {
        toast.success("Registration successful!");
        navigate("/dashboard");
      } else {
        toast.error(result.error || "Registration failed.");
      }
      return;
    }

    // Normal activation flow: save inputs to sessionStorage and request activation link
    const sessionKey = `registration_data_${formData.email}`;
    sessionStorage.setItem(sessionKey, JSON.stringify({
      firstName: formData.firstName,
      lastName: formData.lastName,
      companyName: formData.companyName,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      accountType
    }));

    setIsLoading(true);
    const result = await sendRegistrationOTP({
      name: accountType === "company" ? formData.companyName : `${formData.firstName} ${formData.lastName}`.trim(),
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      password_confirmation: formData.confirmPassword,
      account_type: accountType,
      company_name: formData.companyName,
    });
    setIsLoading(false);

    if (result.success) {
      toast.success("Activation link sent to your email!");
      setStep(2);
    } else {
      toast.error(result.error || "Failed to send activation link. Please try again.");
    }
  };

  const handleResendOTP = async () => {
    setIsResending(true);
    const result = await sendRegistrationOTP({
      name: accountType === "company" ? formData.companyName : `${formData.firstName} ${formData.lastName}`.trim(),
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      password_confirmation: formData.confirmPassword,
      account_type: accountType,
      company_name: formData.companyName,
    });
    setIsResending(false);

    if (result.success) {
      toast.success("New activation link sent!");
    } else {
      toast.error(result.error || "Failed to resend activation link.");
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
      sideContent={<RegistrationShowcase accountType={accountType} />}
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
            {pendingEmail && (
              <div className="bg-primary/10 border border-primary/20 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-foreground mb-6">
                <div>
                  <span className="font-semibold text-primary">Pending Activation:</span> You have an incomplete registration for <strong className="text-primary">{pendingEmail}</strong>.
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="h-8 text-xs font-semibold" onClick={handleRecoverRegistration}>
                    Restore Details
                  </Button>
                  <Button size="sm" variant="ghost" className="h-8 text-xs text-muted-foreground" onClick={handleClearPending}>
                    Clear
                  </Button>
                </div>
              </div>
            )}

            {/* Account Type Selection - Minimalist Chips */}
            <div className="flex lg:justify-start justify-center gap-6 mb-6">
              <button
                type="button"
                onClick={() => setAccountType("individual")}
                className="group flex flex-col items-center gap-3 transition-all duration-300"
              >
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500",
                  accountType === "individual" 
                    ? "dark:bg-gold bg-plum text-white" 
                    : "dark:bg-white/5 bg-black/5 dark:text-white/20 text-black/20 group-hover:bg-white/10"
                )}>
                  <User size={20} strokeWidth={accountType === "individual" ? 2.5 : 2} />
                </div>
                <span className={cn(
                  "text-[11px] font-bold transition-colors",
                  accountType === "individual" ? "dark:text-white text-black" : "dark:text-white/20 text-black/20"
                )}>
                  Candidate
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAccountType("company")}
                className="group flex flex-col items-center gap-3 transition-all duration-300"
              >
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500",
                  accountType === "company" 
                    ? "dark:bg-gold bg-plum text-white" 
                    : "dark:bg-white/5 bg-black/5 dark:text-white/20 text-black/20 group-hover:bg-white/10"
                )}>
                  <Building2 size={20} strokeWidth={accountType === "company" ? 2.5 : 2} />
                </div>
                <span className={cn(
                  "text-[11px] font-bold transition-colors",
                  accountType === "company" ? "dark:text-white text-black" : "dark:text-white/20 text-black/20"
                )}>
                  Employer
                </span>
              </button>
            </div>

            <form onSubmit={handleSendOTP} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {accountType === "individual" ? (
                  <>
                    <AuthInput
                      id="firstName"
                      label="First name"
                      type="text"
                      placeholder="e.g. Michal"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      required
                    />
                    <AuthInput
                      id="lastName"
                      label="Last name"
                      type="text"
                      placeholder="e.g. Masiak"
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

              {/* Email & Phone Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                <AuthInput
                  id="email"
                  label="Email"
                  type="email"
                  placeholder="account@a27.co"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  icon={<Mail size={16} />}
                />
                <AuthInput
                  id="phone"
                  label="Phone Number"
                  type="tel"
                  placeholder="08012345678"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  icon={<Phone size={16} />}
                />
              </div>

              {/* Password Section - Two Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                <AuthInput
                  id="password"
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="min. 8 characters"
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
                      className="hover:dark:text-white hover:text-black transition-colors"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  }
                />

                <AuthInput
                  id="confirmPassword"
                  label="Confirm"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Repeat password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                  icon={
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="hover:dark:text-white hover:text-black transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  }
                />

                {/* Password Requirements Overlay - Spanning across columns */}
                {isPasswordTyping && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="pt-1 md:col-span-2"
                  >
                    <div className="grid grid-cols-2 gap-2 pb-3 border-b dark:border-white/5 border-black/5">
                      <RequirementItem label="8+ chars" met={passwordRequirements.minLength} />
                      <RequirementItem label="Mixed case" met={passwordRequirements.hasMixedCase} />
                      <RequirementItem label="Numbers" met={passwordRequirements.hasNumber} />
                      <RequirementItem label="Symbol" met={passwordRequirements.hasSymbol} />
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="pt-8 flex flex-col gap-4">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 rounded-full dark:bg-gold bg-plum hover:opacity-90 text-white font-bold text-[13px] transition-all group overflow-hidden border-none"
                >
                  <AnimatePresence mode="wait">
                    {isLoading ? (
                      <motion.div
                        key="loading"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-3"
                      >
                        <RefreshCw size={14} className="animate-spin" />
                        <span>Initializing...</span>
                      </motion.div>
                    ) : (
                      <motion.span
                        key="normal"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-2"
                      >
                        Signup
                        <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
                
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="text-[11px] font-bold dark:text-white/20 text-black/20 hover:text-gold transition-colors py-2 lg:text-left text-center"
                >
                  Return to Jobs
                </button>
              </div>
            </form>
            <div className="mt-8 pt-4 border-t dark:border-white/5 border-black/5 text-center">
              {/* Mobile Marquee Integration - Positioned above legal footers */}
              <div className="lg:hidden w-full overflow-hidden mb-8">
                <RegistrationShowcase accountType={accountType} />
              </div>

              <p className="text-[10px] dark:text-white/20 text-black/20 leading-relaxed font-medium">
                By continuing, you accept our{" "}
                <Link to="/terms" className="dark:text-white/40 text-black/40 hover:text-gold transition-colors underline underline-offset-4">Terms</Link> and{" "}
                <Link to="/privacy" className="dark:text-white/40 text-black/40 hover:text-gold transition-colors underline underline-offset-4">Privacy</Link>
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
            <div className="space-y-4">
              <div className="bg-secondary/40 p-6 rounded-3xl border border-border flex items-center justify-center max-w-sm mx-auto">
                <Mail className="w-12 h-12 text-primary animate-bounce" />
              </div>
              <h3 className="text-xl font-bold text-center">Verify your email address</h3>
              <p className="dark:text-white/50 text-black/50 text-sm text-center leading-relaxed">
                We've sent a secure activation link to <br />
                <span className="dark:text-white text-black font-bold">{formData.email}</span>.
                Please click the link inside the email to complete your registration.
              </p>
              <p className="dark:text-white/30 text-black/30 text-xs text-center font-medium mt-2 italic">
                Tip: If you don't see the email, please check your Spam or Junk folder.
              </p>
            </div>

            <div className="flex flex-col space-y-6 pt-4">
              <div className="flex items-center justify-between px-2">
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={isResending}
                  className="text-xs dark:text-gold text-plum-light hover:text-gold font-bold transition-all flex items-center gap-2"
                >
                  {isResending ? <RefreshCw size={14} className="animate-spin" /> : <Mail size={14} />}
                  Resend link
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
        "relative flex items-center gap-2 py-1.5 transition-all duration-300 border-b-2",
        isFocused
          ? "dark:border-gold border-plum-light"
          : "dark:border-white/10 border-black/10 hover:dark:border-white/20 hover:border-black/20"
      )}>
        <Label
          htmlFor={id}
          className={cn(
            "text-[11px] font-bold transition-all duration-300 w-20 shrink-0",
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
