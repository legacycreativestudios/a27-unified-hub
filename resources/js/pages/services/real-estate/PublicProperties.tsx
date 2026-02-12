import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import PropertyBrowser from "@/components/real-estate/PropertyBrowser";
import { useSEO } from "@/hooks/useSEO";

const PublicProperties = () => {
    useSEO({
        title: 'Browse Properties',
        description: 'Explore verified property listings from A27 Global Services. Browse luxury homes, apartments, commercial spaces, and land for sale or rent across Nigeria.',
        canonicalPath: '/real-estate/properties',
        keywords: ['properties for sale', 'properties for rent', 'Nigeria properties', 'luxury homes', 'verified listings'],
    });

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
