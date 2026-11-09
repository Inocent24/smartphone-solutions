import { content } from "@/content";
import { FadeIn } from "@/components/ui/FadeIn";
import { AnimatedText } from "@/components/ui/AnimatedText";
import { ContactButton } from "@/components/ui/ContactButton";

export function AboutSection() {
  const a = content.about;
  const part = content.parts.plateau;
  return (
    <section id="about" className="frame section-pad" style={{ overflow: "clip" }}>
      <FadeIn delay={0} y={40}>
        <h2 className="h2-display hero-heading">{a.heading}</h2>
      </FadeIn>
      <div className="mt-10 grid items-center gap-12 md:mt-14 md:grid-cols-12 md:gap-10">
        <div className="flex flex-col items-start gap-10 md:col-span-7">
          <AnimatedText text={a.body} className="t-title font-medium text-[#3A0CA3]" />
          <ContactButton label={a.contactLabel} href={a.contactHref} />
        </div>
        <FadeIn delay={0.15} x={40} y={0} className="md:col-span-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={part.src} alt={part.alt} width={part.w} height={part.h} loading="lazy" decoding="async" className="w-full" />
        </FadeIn>
      </div>
    </section>
  );
}
