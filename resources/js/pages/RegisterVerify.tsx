import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";
import AuthLayout from "@/components/layout/AuthLayout";

const RegisterVerify = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { register, checkAuth } = useAuth();
    const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
    const [message, setMessage] = useState("Verifying your email address...");

    useEffect(() => {
        const token = searchParams.get("token");
        const email = searchParams.get("email");

        if (!token || !email) {
            setStatus("error");
            setMessage("Invalid or missing activation parameters.");
            return;
        }

        const verify = async () => {
            try {
                // Verify activation token (hits /api/register/verify-otp)
                const { data } = await axios.post("/register/verify-otp", { email, otp: token });

                if (data.already_active) {
                    setStatus("success");
                    setMessage("Account is already active! Redirecting to login...");
                    setTimeout(() => {
                        navigate("/login");
                    }, 2500);
                    return;
                }

                if (data.auto_logged_in) {
                    localStorage.setItem("auth_token", data.token);
                    axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
                    await checkAuth();

                    setStatus("success");
                    setMessage("Activation successful! Redirecting to dashboard...");

                    const sessionKey = `registration_data_${email}`;
                    sessionStorage.removeItem(sessionKey);

                    setTimeout(() => {
                        navigate("/dashboard");
                    }, 2000);
                    return;
                }

                const regToken = data.registration_token;

                if (!regToken) {
                    throw new Error("Failed to retrieve registration token.");
                }

                // Check if we have signup details in sessionStorage from Step 1 (same browser)
                const sessionKey = `registration_data_${email}`;
                const savedDataRaw = sessionStorage.getItem(sessionKey);

                if (savedDataRaw) {
                    const savedData = JSON.parse(savedDataRaw);
                    setMessage("Email verified! Completing registration...");

                    // Attempt background signup
                    const regResult = await register({
                        name: `${savedData.firstName} ${savedData.lastName}`,
                        email: savedData.email,
                        password: savedData.password,
                        password_confirmation: savedData.confirmPassword,
                        account_type: savedData.accountType,
                        company_name: savedData.companyName,
                        registration_token: regToken,
                    });

                    if (regResult.success) {
                        setStatus("success");
                        setMessage("Activation successful! Redirecting to dashboard...");
                        sessionStorage.removeItem(sessionKey);
                        setTimeout(() => {
                            navigate("/dashboard");
                        }, 2000);
                    } else {
                        throw new Error(regResult.error || "Automatic registration failed.");
                    }
                } else {
                    // Different device or browser - redirect to Register with pre-verified token
                    setStatus("success");
                    setMessage("Email verified successfully! Redirecting to complete your details...");
                    setTimeout(() => {
                        navigate(`/register?email=${encodeURIComponent(email)}&reg_token=${encodeURIComponent(regToken)}`);
                    }, 2000);
                }
            } catch (error: any) {
                console.error("Verification error", error);
                setStatus("error");
                setMessage(error.response?.data?.message || error.message || "Email verification failed. The link may have expired.");
            }
        };

        verify();
    }, [searchParams, navigate, register]);

    return (
        <AuthLayout 
            title="Account Activation"
            subtitle="Finalizing your email verification"
        >
            <div className="flex flex-col items-center justify-center space-y-6 py-8 text-center">
                {status === "verifying" && (
                    <div className="flex flex-col items-center space-y-4">
                        <Loader2 className="w-12 h-12 animate-spin text-primary" />
                        <p className="text-muted-foreground font-medium">{message}</p>
                    </div>
                )}

                {status === "success" && (
                    <div className="flex flex-col items-center space-y-4">
                        <CheckCircle2 className="w-12 h-12 text-green-500" />
                        <p className="text-foreground font-semibold text-lg">{message}</p>
                    </div>
                )}

                {status === "error" && (
                    <div className="flex flex-col items-center space-y-4">
                        <XCircle className="w-12 h-12 text-destructive" />
                        <p className="text-destructive font-semibold text-lg">{message}</p>
                        <button 
                            onClick={() => navigate("/register")}
                            className="mt-4 px-4 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all"
                        >
                            Back to Signup
                        </button>
                    </div>
                )}
            </div>
        </AuthLayout>
    );
};

export default RegisterVerify;
