

interface CandidateLayoutProps {
    children: React.ReactNode;
}

const CandidateLayout = ({ children }: CandidateLayoutProps) => {

    return (
        <div className="max-w-6xl mx-auto space-y-6">
                <div className="min-h-[60vh]">
                    {children}
                </div>
        </div>
    );
};

export default CandidateLayout;
