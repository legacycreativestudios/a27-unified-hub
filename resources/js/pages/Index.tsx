import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import DiscoveryFeed from "@/components/landing/DiscoveryFeed";
import SocialProofSection from "@/components/landing/SocialProofSection";
import CtaSection from "@/components/landing/CtaSection";
import Footer from "@/components/landing/Footer";
import BoxedLayout from "@/components/layout/BoxedLayout";

import { useSettings } from "@/hooks/useSettings";
import { useSEO, structuredData } from "@/hooks/useSEO";

const Index = () => {
    const { settings } = useSettings('design');

    useSEO({
        title: undefined, // Uses just the site name
        description: 'A27 Global Services — your unified discovery hub for premium recruitment, real estate, and lifestyle services. One platform, total clarity.',
        canonicalPath: '/',
        keywords: 'recruitment, real estate, listings, jobs, cleaning services, interior design, A27 Global Services',
        structuredData: structuredData.organization(),
    });

    const heroesConfig = settings.find(s => s.key === 'heroes_config')?.value;
    const parsedHeroes = heroesConfig ? (typeof heroesConfig === 'string' ? JSON.parse(heroesConfig) : heroesConfig) : null;
    const discoveryHero = parsedHeroes?.discovery || parsedHeroes?.home;

    return (
        <BoxedLayout hasHero={true}>
            <Navbar />
            <main>
                <HeroSection 
                    badge="The Unified Hub"
                    title={<>Architecting Your <br className="hidden md:block" /> <span className="text-plum">Total Lifestyle</span></>}
                    subtitle="One partner for recruitment, real estate, cleaning, and interior design. Stop searching, start discovering excellence."
                    cta1={{ text: "Browse Placements", href: "/jobs" }}
                    cta2={{ text: "View Properties", href: "/real-estate/properties" }}
                    {...discoveryHero}
                />
                
                <DiscoveryFeed />

                <SocialProofSection />
                <CtaSection />
            </main>
            <Footer />
        </BoxedLayout>
    );
};

export default Index;
