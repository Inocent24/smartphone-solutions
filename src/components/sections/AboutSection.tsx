import { content } from "@/content";
import { FadeIn } from "@/components/ui/FadeIn";

export function AboutSection() {
  const a = content.about;
  const img = a.image;
  // pale mint #E3F3EC with a deeper mint #D3EADF diagonal (owner, 2026-11-28 section palette); extra bottom padding sits under the Services rounded corners
  return (
    <section id="about" className="about-split frame section-pad" style={{ overflow: "clip", paddingBottom: "calc(var(--gap-half) + 40px)" }}>
      {/* heading on its own row across the top, like the SERVICES section heading (owner, 2026-11-28) */}
      <FadeIn delay={0} y={40}>
        {/* same section heading as SERVICES and ACCESSORIES (owner, 2026-11-15) */}
        <h2 className="h2-display hero-heading">{a.heading}</h2>
      </FadeIn>
      {/* below it: paragraph on the left and photo on the right both line up at the top, under the heading (owner, 2026-11-28) */}
      <div className="mt-6 grid items-center gap-10 md:items-start md:mt-10 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-7">
          <FadeIn delay={0.1} y={20}>
            <p className="t-title font-medium text-[#0B1215]">{a.body}</p>
          </FadeIn>
        </div>
        {/* photo a little smaller (owner, 2026-11-15): 4 of 12 columns, kept against the right edge (was 5) */}
        <FadeIn delay={0.15} x={40} y={0} className="md:col-span-4 md:col-start-9">
          {/* multiply drops the photo's white backdrop into the page ground */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.src} alt={img.alt} width={img.w} height={img.h} loading="lazy" decoding="async" className="mx-auto max-h-[230px] w-auto mix-blend-multiply md:max-h-none md:w-full" />
        </FadeIn>
      </div>
    </section>
  );
}
