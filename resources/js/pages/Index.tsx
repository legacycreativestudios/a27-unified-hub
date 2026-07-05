import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import DiscoveryFeed from "@/components/landing/DiscoveryFeed";
import SocialProofSection from "@/components/landing/SocialProofSection";
import CtaSection from "@/components/landing/CtaSection";
import Footer from "@/components/landing/Footer";
import BoxedLayout from "@/components/layout/BoxedLayout";

import { useSettings } from "@/hooks/useSettings";
import { useSEO, structuredData } from "@/hooks/useSEO";

import PersonaSelectionRibbon from "@/components/landing/PersonaSelectionRibbon";

const Index = () => {
    useSEO({
        title: undefined, // Uses just the site name
        description: 'A27 Global Services — your premier recruitment platform connecting top talent with industry-leading organizations.',
        canonicalPath: '/',
        keywords: 'recruitment, jobs, hiring, talent acquisition, career advancement, A27 Global Services',
        structuredData: structuredData.organization(),
    });

    return (
        <BoxedLayout hasHero={true}>
            <Navbar />
            <main>
                <HeroSection 
                    badge="A27 Global Services"
                    title={<>The Premier Hub for <br className="hidden md:block" /> <span className="text-plum">Top Talent</span> & <span className="text-plum">Organizations</span></>}
                    subtitle="Certainty in recruitment and career advancement. The premier ecosystem for hiring and talent discovery."
                    cta1={null}
                    cta2={null}
                    bgImage="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1920"
                >
                    <PersonaSelectionRibbon />
                </HeroSection>
                
                <DiscoveryFeed />

                <CtaSection 
                  title="Begin with a Conversation"
                  subtitle="Discuss your requirements with our dedicated specialists. No obligations, just clarity."
                  buttonText="Request Consultation"
                  buttonLink="/contact"
                />
            </main>
            <Footer />
        </BoxedLayout>
    );
};

export default Index;
