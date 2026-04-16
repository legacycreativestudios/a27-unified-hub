
import PropertyBrowser from "@/components/real-estate/PropertyBrowser";

const BrowseProperties = () => {
    return (
        
            <div className="max-w-6xl mx-auto">
                <PropertyBrowser linkPrefix="/dashboard/real-estate/properties" />
            </div>
        
    );
};

export default BrowseProperties;
