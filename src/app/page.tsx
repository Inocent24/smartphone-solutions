import { HeroSection } from "@/components/sections/HeroSection";
import { MarqueeSection } from "@/components/sections/MarqueeSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ProductsSection } from "@/components/sections/ProductsSection";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { ContactFooter } from "@/components/sections/ContactFooter";

export default function Home() {
  return (
    <MotionProvider>
    <main className="bg-[#F8F7F4]" style={{ overflowX: "clip" }}>
      <HeroSection />
      <MarqueeSection />
      <AboutSection />
      <ServicesSection />
      <ProductsSection />
      <ContactFooter />
    </main>
    </MotionProvider>
  );
}
