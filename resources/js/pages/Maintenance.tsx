import { useState, useEffect } from "react";
import { ShieldAlert, RefreshCw, Rocket, Mail, Globe, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import Logo from "@/components/layout/Logo";
import ModuleMaintenanceNotice from "@/components/ModuleMaintenanceNotice";

const Maintenance = () => {
    const [isChecking, setIsChecking] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    
    // Parse query params to see if we're here for a specific module
    const queryParams = new URLSearchParams(location.search);
    const moduleKey = queryParams.get('module');

    const checkStatus = async (manual = false) => {
        setIsChecking(true);
        try {
            const { data } = await axios.get("/public/maintenance-status");
            if (!data.maintenance_mode) {
                toast.success("System is back online! Redirecting...");
                setTimeout(() => navigate("/"), 2000);
            } else if (manual) {
                toast.info("System is still under maintenance. We are working on it!");
            }
        } catch (error) {
            console.error("Status check failed", error);
        } finally {
            setIsChecking(false);
        }
    };

    // Auto-polling every 30 seconds
    useEffect(() => {
        const timer = setInterval(() => {
            checkStatus();
        }, 30000);

        return () => clearInterval(timer);
    }, []);

    // If we're here for a specific module, show the premium module notice
    if (moduleKey) {
        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-background">
                <ModuleMaintenanceNotice module={moduleKey} />
            </div>
        );
    }

    return (
        <div className="h-screen w-full flex bg-slate-950 font-sans overflow-hidden">
            {/* ... (rest of the existing system maintenance UI) */}
            {/* (Including it below to keep the file consistent) */}
            <div className="w-full lg:w-1/2 flex flex-col justify-between p-8 md:p-12 lg:p-16 relative z-10">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none"></div>
                <div className="animate-in fade-in slide-in-from-top duration-700">
                    <Logo className="h-10 w-auto" forceTheme="dark" />
                </div>
                <div className="flex flex-col gap-8 max-w-xl animate-in slide-in-from-left duration-1000 delay-200">
                    <div className="inline-flex self-start items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-widest">
                        <Clock size={14} className="animate-pulse" />
                        Under Maintenance
                    </div>
                    <div className="space-y-4">
                        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white leading-[1.1]">
                            Making things <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-200">better for you.</span>
                        </h1>
                        <p className="text-slate-400 text-lg md:text-xl leading-relaxed max-w-md">
                            We're currently upgrading our dashboard to deliver a faster, smoother experience. We'll be back shortly!
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <Button
                            onClick={() => checkStatus(true)}
                            disabled={isChecking}
                            className="h-12 px-8 rounded-full text-base font-bold bg-white text-slate-900 hover:bg-slate-200 transition-all font-heading"
                        >
                            {isChecking ? <RefreshCw className="animate-spin mr-2" size={18} /> : <Rocket className="mr-2" size={18} />}
                            Check Status
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => navigate("/")}
                            className="h-12 px-8 rounded-full text-base border-slate-700 text-slate-300 hover:text-white hover:bg-white/5 hover:border-slate-500 transition-all"
                        >
                            <Globe className="mr-2" size={18} /> Visit Homepage
                        </Button>
                    </div>
                </div>
                <div className="text-slate-500 text-sm animate-in fade-in duration-1000 delay-500">
                    <p className="flex items-center gap-2">
                        Need urgent help?
                        <a href="mailto:support@a27globalservices.com" className="text-orange-400 hover:text-orange-300 transition-colors flex items-center gap-1 font-medium">
                            Contact Support <ArrowRight size={14} />
                        </a>
                    </p>
                </div>
            </div>
            <div className="hidden lg:flex w-1/2 bg-slate-900 relative items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-900 to-orange-900/20"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] border-[2px] border-white/5 rounded-full animate-[spin_120s_linear_infinite]"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100%] h-[100%] border-[1px] border-white/5 rounded-full animate-[spin_80s_linear_infinite_reverse]"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-500/20 blur-[120px] rounded-full animate-pulse"></div>
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"></div>
                <div className="relative z-10 p-12 bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 shadow-2xl animate-in zoom-in duration-1000 delay-300 transform hover:scale-105 transition-transform duration-700">
                    <ShieldAlert size={80} className="text-orange-500 drop-shadow-[0_0_30px_rgba(249,115,22,0.5)]" />
                </div>
            </div>
        </div>
    );
};

export default Maintenance;
