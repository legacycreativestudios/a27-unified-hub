import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { useSearchParams } from "react-router-dom";
import { CandidateProfileView } from "@/components/recruitment/CandidateProfileView";

const EmployerCandidateProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const jobId = searchParams.get("job_id");

    if (!id) return null;

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto p-6 font-body">
                <div className="mb-8">
                    <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-2 text-muted-foreground hover:text-foreground">
                        <ArrowLeft size={16} /> Back
                    </Button>
                </div>

                <CandidateProfileView
                    candidateId={id}
                    jobId={jobId}
                />
            </div>
        </DashboardLayout>
    );
};

export default EmployerCandidateProfile;
