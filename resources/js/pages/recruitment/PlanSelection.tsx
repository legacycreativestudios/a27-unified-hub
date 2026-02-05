import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Loader2, Check, Star, Calendar, Briefcase } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

interface Plan {
    id: number;
    name: string;
    slug: string;
    description: string;
    price: string;
    duration_days: number;
    job_limit: number;
    featured_limit: number;
    features: string[];
}

const PlanSelection = () => {
    const navigate = useNavigate();
    const { } = useAuth();
    const [plans, setPlans] = useState<Plan[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [subscribingId, setSubscribingId] = useState<number | null>(null);
    const [activePlan, setActivePlan] = useState<any>(null);

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                // Fetch plans
                const res = await axios.get("/jobs/packages");
                setPlans(res.data.packages);

                // Fetch current status
                try {
                    const subRes = await axios.get("/jobs/subscription");
                    if (subRes.data.subscription) {
                        setActivePlan(subRes.data.subscription);
                    }
                } catch (e) {
                    // Ignore, no subscription
                }

                setIsLoading(false);
            } catch (error) {
                console.error("Failed to load plans", error);
                toast.error("Failed to load subscription plans");
                setIsLoading(false);
            }
        };

        fetchPlans();
    }, []);

    const handleSubscribe = async (plan: Plan) => {
        setSubscribingId(plan.id);
        try {
            await axios.post("/jobs/subscribe", { plan_id: plan.id });
            toast.success(`Successfully subscribed to ${plan.name} plan!`);

            // Allow a moment for the toast then redirect
            setTimeout(() => {
                navigate("/dashboard/recruitment/employer/post-job");
            }, 1000);

        } catch (error: any) {
            console.error("Subscription failed", error);
            const msg = error.response?.data?.message || "Failed to subscribe";

            if (msg.includes("already have an active subscription")) {
                toast.error("Active subscription found", {
                    description: "You already have an active plan. Please wait for it to expire."
                });
            } else {
                toast.error(msg);
            }
        } finally {
            setSubscribingId(null);
        }
    };

    if (isLoading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
                <div className="text-center mb-12">
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Choose a Recruitment Plan</h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Select a plan that fits your hiring needs. Post jobs, search candidates, and manage your pipeline efficiently.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {plans.map((plan) => {
                        const isCurrent = activePlan?.plan_id === plan.id && activePlan?.status === 'active';
                        const isFree = parseFloat(plan.price) === 0;

                        return (
                            <div
                                key={plan.id}
                                className={cn(
                                    "flex flex-col relative rounded-xl border-2 transition-all duration-200 bg-card p-6",
                                    isCurrent ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/50",
                                    plan.slug === 'growth' && "border-primary/50 scale-[1.02]"
                                )}
                            >
                                {plan.slug === 'growth' && (
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full">
                                        Most Popular
                                    </div>
                                )}

                                <div className="mb-6">
                                    <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-3xl font-bold">
                                            {isFree ? 'Free' : `₦${parseInt(plan.price).toLocaleString()}`}
                                        </span>
                                        <span className="text-sm text-muted-foreground">/{plan.duration_days} days</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-3 leading-snug">{plan.description}</p>
                                </div>

                                <div className="space-y-4 flex-1 mb-8">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Briefcase className="h-4 w-4 text-primary shrink-0" />
                                        <span>
                                            <span className="font-semibold">{plan.job_limit === -1 ? 'Unlimited' : plan.job_limit}</span> Active Jobs
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Star className="h-4 w-4 text-yellow-500 shrink-0" />
                                        <span>
                                            <span className="font-semibold">{plan.featured_limit}</span> Featured Jobs
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                                        <span>{plan.duration_days} Days Visibility</span>
                                    </div>

                                    <div className="h-px bg-border/50 my-4" />

                                    <ul className="space-y-3">
                                        {plan.features?.map((feature, i) => (
                                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                                <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                                                <span>{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="mt-auto">
                                    <Button
                                        onClick={() => handleSubscribe(plan)}
                                        disabled={!!activePlan || subscribingId === plan.id}
                                        className={cn(
                                            "w-full font-semibold",
                                            plan.slug === 'free' ? "bg-secondary text-foreground hover:bg-secondary/80" : ""
                                        )}
                                        variant={isCurrent ? "outline" : "default"}
                                    >
                                        {subscribingId === plan.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        {isCurrent ? "Current Plan" : isFree ? "Get Started" : "Choose Plan"}
                                    </Button>
                                    {isCurrent && (
                                        <p className="text-center text-xs text-muted-foreground mt-2">
                                            Expires {new Date(activePlan.ends_at).toLocaleDateString()}
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default PlanSelection;
