import { useNavigate } from "react-router-dom";
import { ShieldAlert, Rocket, Globe, ArrowRight, Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/layout/Logo";

interface FeatureOfflineProps {
    featureName?: string;
    description?: string;
    minimal?: boolean;
}

const getFeatureDescription = (name: string) => {
    const descriptions: Record<string, string> = {
        "Recruitment": "We're currently enhancing our talent matching algorithms and job board features to provide a better experience for both candidates and employers.",
        "Real Estate": "Our property marketplace is being updated with the latest listings and enhanced viewing tools to help you find your next move more efficiently.",
        "Cleaning Services": "We're refining our professional cleaning scheduling system to ensure seamless service delivery and improved project management.",
        "Interior Design": "Our design studio is currently undergoing a digital refresh as we update our portfolio and collaboration tools to better serve your vision.",
        "Cleaning Management": "System maintenance is in progress to optimize service allocation and staff coordination protocols."
    };
    return descriptions[name] || "This feature is currently being optimized by our team. Check back shortly for the full experience.";
};

const FeatureOffline = ({
    featureName = "Feature",
    description,
    minimal = false
}: FeatureOfflineProps) => {
    const navigate = useNavigate();
    const displayDescription = description || getFeatureDescription(featureName);

    const content = (
        <div className={`flex flex-col gap-6 max-w-xl animate-in fade-in slide-in-from-bottom-4 duration-1500 ${minimal ? 'items-center text-center' : 'delay-200'}`}>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${minimal ? 'bg-gold/10 border-gold/20 text-gold' : 'bg-primary/10 border-primary/20 text-primary-light'} border text-[10px] font-bold tracking-widest uppercase font-heading`}>
                <Construction size={12} className="animate-pulse" />
                Service Notification
            </div>

            <div className="space-y-3">
                <h1 className={`font-heading font-bold tracking-tight text-foreground leading-tight ${minimal ? 'text-3xl lg:text-4xl' : 'text-4xl md:text-6xl text-white'}`}>
                    {featureName} is <span className="text-gold italic font-medium">unavailable</span>
                </h1>
                <p className={`text-muted-foreground leading-relaxed max-w-md mx-auto font-body ${minimal ? 'text-base' : 'text-lg md:text-xl'}`}>
                    {displayDescription}
                </p>
            </div>

            <div className={`flex flex-col sm:flex-row gap-4 ${minimal ? 'justify-center' : 'pt-4'}`}>
                {!minimal && (
                    <Button
                        onClick={() => navigate("/dashboard")}
                        className="h-12 px-8 rounded-xl text-base font-bold bg-gradient-to-br from-gold to-gold-dark text-primary-foreground hover:opacity-90 transition-all font-heading"
                    >
                        <Rocket className="mr-2" size={18} /> Enter Dashboard
                    </Button>
                )}
                <Button
                    variant="ghost"
                    onClick={() => navigate("/")}
                    className={`h-11 px-6 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-all ${minimal ? 'w-fit' : 'h-12 px-8 rounded-full text-base'}`}
                >
                    <Globe className="mr-2" size={16} /> Return to Homepage
                </Button>
            </div>
        </div>
    );

    if (minimal) {
        return (
            <div className="flex items-center justify-center min-h-[75vh] p-8 w-full group font-body">
                <div className="relative flex flex-col items-center max-w-2xl w-full">
                    {/* Background Ambient Glow */}
                    <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-80 h-80 bg-gold/5 blur-[120px] rounded-full pointer-events-none"></div>

                    <div className="relative z-10 mb-12 transform group-hover:scale-105 transition-transform duration-1000">
                        <div className="p-8 rounded-[2rem] bg-background/40 backdrop-blur-sm border border-border/10 relative overflow-hidden">
                            <ShieldAlert size={64} className="text-gold/20" />
                            <div className="absolute inset-0 bg-gradient-to-t from-gold/10 to-transparent opacity-30"></div>
                        </div>
                    </div>

                    <div className="relative z-10">
                        {content}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen w-full flex bg-background font-body overflow-hidden">
            {/* Left Content Section */}
            <div className="w-full lg:w-1/2 flex flex-col justify-between p-8 md:p-12 lg:p-16 relative z-10">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none"></div>

                <div className="animate-in fade-in slide-in-from-top duration-700">
                    <Logo size="lg" />
                </div>

                {content}

                <div className="text-muted-foreground text-sm animate-in fade-in duration-1000 delay-500 font-medium">
                    <p className="flex items-center gap-2">
                        Require assistance?
                        <a href="mailto:support@a27globalservices.com" className="text-gold hover:text-gold-light transition-colors flex items-center gap-1">
                            Contact Support <ArrowRight size={14} />
                        </a>
                    </p>
                </div>
            </div>

            {/* Right Visual Section */}
            <div className="hidden lg:flex w-1/2 bg-sidebar relative items-center justify-center overflow-hidden border-l border-border/10">
                <div className="absolute inset-0 bg-gradient-to-br from-sidebar via-sidebar to-gold/10"></div>

                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] border-[1px] border-gold/5 rounded-full animate-[spin_180s_linear_infinite]"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100%] h-[100%] border-[1px] border-primary/5 rounded-full animate-[spin_120s_linear_infinite_reverse]"></div>

                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gold/5 blur-[120px] rounded-full animate-pulse"></div>

                <div className="relative z-10 p-16 bg-background/20 backdrop-blur-xl rounded-[2.5rem] border border-white/5 shadow-2xl animate-in zoom-in duration-1000 delay-300 transform hover:scale-110 transition-transform duration-1000">
                    <ShieldAlert size={100} className="text-gold/30 drop-shadow-[0_0_40px_rgba(212,175,55,0.2)]" />
                </div>
            </div>
        </div>
    );
};

export default FeatureOffline;
