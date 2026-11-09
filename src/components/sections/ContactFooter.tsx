import { content } from "@/content";
import { ContactButton } from "@/components/ui/ContactButton";

export function ContactFooter() {
  const c = content.contact;
  const link = "t-body inline-flex min-h-11 w-fit items-center underline underline-offset-4 transition-opacity duration-200 hover:opacity-70";
  return (
    <footer id="contact" className="frame section-pad bg-[#E4E1D8] text-[#3A0CA3]">
      <h2 className="h2-display hero-heading">{c.heading}</h2>
      <div className="mt-10 grid gap-12 md:mt-14 md:grid-cols-2 md:gap-10">
        <div className="flex flex-col items-start gap-4">
          <p className="t-title font-medium text-[#232629]">{c.address}</p>
          <a href={c.mapsHref} target="_blank" rel="noopener noreferrer" className={link}>
            Google Maps code {c.mapsCode}
          </a>
          <a href={c.reviewHref} target="_blank" rel="noopener noreferrer" className={link}>
            {c.reviewLabel}
          </a>
          <div className="mt-4">
            <ContactButton label={c.whatsappLabel} href={c.whatsappHref} />
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <h3 className="t-body font-medium text-[#232629]">{c.paymentHeading}</h3>
          <ul className="t-body flex flex-col gap-1">
            {c.payments.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <p className="t-body mt-2 max-w-md">{c.paymentNote}</p>
          <p className="t-body max-w-md">{c.scamNote}</p>
        </div>
      </div>
    </footer>
  );
}
