import DashboardLayout from "@/components/dashboard/DashboardLayout";

interface CandidateLayoutProps {
    children: React.ReactNode;
}

const CandidateLayout = ({ children }: CandidateLayoutProps) => {

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto space-y-6">
                <div className="min-h-[60vh]">
                    {children}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default CandidateLayout;
