import { content } from "@/content";
import { FadeIn } from "@/components/ui/FadeIn";

export function AboutSection() {
  const a = content.about;
  const img = a.image;
  return (
    <section id="about" className="about-split frame section-pad" style={{ overflow: "clip" }}>
      {/* same layout as the Services page (owner, 2026-11-28): heading across the top, then photo left (4 cols) and text right (8 cols); stacked on phones */}
      <FadeIn delay={0} y={40}>
        {/* same section heading as SERVICES and ACCESSORIES (owner, 2026-11-15) */}
        <h2 className="h2-display hero-heading">{a.heading}</h2>
      </FadeIn>
      <div className="mt-6 grid items-start gap-8 md:mt-10 md:grid-cols-12 md:gap-10">
        <FadeIn delay={0.15} x={-40} y={0} className="md:col-span-4">
          {/* multiply drops the photo's white backdrop into the page ground */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.src} alt={img.alt} width={img.w} height={img.h} loading="lazy" decoding="async" className="max-h-[230px] w-auto mix-blend-multiply md:max-h-none md:w-full" />
        </FadeIn>
        <FadeIn delay={0.1} y={20} className="md:col-span-8">
          <p className="t-title font-medium text-[#0B1215]">{a.body}</p>
        </FadeIn>
      </div>
    </section>
  );
}
