import { useNavigate } from "react-router-dom";
import { ArrowLeft, Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

interface Props {
    title: string;
    description?: string;
}

const DashboardPlaceholder = ({ title, description = "This module is currently under development." }: Props) => {
    const navigate = useNavigate();

    return (
        <DashboardLayout>
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
                <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center">
                    <Construction className="w-12 h-12 text-muted-foreground" />
                </div>

                <div className="space-y-2">
                    <h1 className="text-3xl font-bold font-heading">{title}</h1>
                    <p className="text-muted-foreground max-w-md mx-auto">
                        {description}
                    </p>
                </div>

                <div className="flex gap-4">
                    <Button variant="outline" onClick={() => navigate(-1)}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Go Back
                    </Button>
                    <Button onClick={() => navigate('/dashboard')}>
                        Return to Dashboard
                    </Button>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default DashboardPlaceholder;
