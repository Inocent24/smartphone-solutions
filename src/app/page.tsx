import { HeroSection } from "@/components/sections/HeroSection";
import { PromoSection } from "@/components/sections/PromoSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { AccessoriesSection } from "@/components/sections/AccessoriesSection";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { ContactFooter } from "@/components/sections/ContactFooter";

export default function Home() {
  return (
    <MotionProvider>
    <main className="bg-[#F7F9F8]" style={{ overflowX: "clip" }}>
      <HeroSection />
      <PromoSection />
      <AboutSection />
      <ServicesSection />
      <AccessoriesSection />
      <ContactFooter />
    </main>
    </MotionProvider>
  );
}
