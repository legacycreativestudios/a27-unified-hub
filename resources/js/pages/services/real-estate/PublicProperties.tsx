import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import PropertyBrowser from "@/components/real-estate/PropertyBrowser";

const PublicProperties = () => {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            <main className="flex-1 pt-32 pb-16 px-4 md:px-8">
                <div className="max-w-7xl mx-auto">
                    <PropertyBrowser linkPrefix="/real-estate/properties" />
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default PublicProperties;
