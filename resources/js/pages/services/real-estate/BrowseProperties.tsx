import DashboardLayout from "@/components/dashboard/DashboardLayout";
import PropertyBrowser from "@/components/real-estate/PropertyBrowser";

const BrowseProperties = () => {
    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto">
                <PropertyBrowser linkPrefix="/dashboard/real-estate/properties" />
            </div>
        </DashboardLayout>
    );
};

export default BrowseProperties;
