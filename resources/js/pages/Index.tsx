import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import ValueSection from "@/components/landing/ValueSection";
import CapabilitiesSection from "@/components/landing/CapabilitiesSection";
import DifferentiationSection from "@/components/landing/DifferentiationSection";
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
    description: 'A27 Global Services — your one-stop platform for recruitment, real estate, cleaning, and interior design services. Premium solutions, total clarity.',
    canonicalPath: '/',
    keywords: 'recruitment, real estate, cleaning services, interior design, A27 Global Services',
    structuredData: structuredData.organization(),
  });
  const heroesConfig = settings.find(s => s.key === 'heroes_config')?.value;
  const parsedHeroes = heroesConfig ? (typeof heroesConfig === 'string' ? JSON.parse(heroesConfig) : heroesConfig) : null;
  const homeHero = parsedHeroes?.home;

  return (
    <BoxedLayout hasHero={true}>
      <Navbar />
      <main>
        <HeroSection {...homeHero} />
        <ValueSection />
        <CapabilitiesSection />
        <DifferentiationSection />
        <SocialProofSection />
        <CtaSection />
      </main>
      <Footer />
    </BoxedLayout>
  );
};

export default Index;
