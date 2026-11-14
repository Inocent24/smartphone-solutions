import { content } from "@/content";
import { ContactButton } from "@/components/ui/ContactButton";

// Layout follows docs/reference/footer-fexion.avif: small label columns on top, a full-width wordmark,
// then a thin legal row. Content stays the shop's own (content.contact).
const explore = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Products", href: "/products" },
  { label: "About", href: "/#about" },
];

export function ContactFooter() {
  const c = content.contact;
  const label = "t-small mb-4 font-normal uppercase tracking-[0.12em] text-[#5D5F63]";
  const link = "t-body inline-flex min-h-11 w-fit items-center text-[#232629] transition-colors duration-200 hover:text-[#3A0CA3]";

  return (
    <footer id="contact" className="footer-glow relative isolate overflow-hidden bg-[#E4E1D8] text-[#232629]">
      <h2 className="sr-only">{c.heading}</h2>

      <div className="frame grid grid-cols-2 gap-x-6 gap-y-12 pt-[var(--gap-half)] md:grid-cols-[repeat(3,minmax(0,1fr))_auto] md:gap-x-10">
        <nav aria-label="Footer">
          <h3 className={label}>Explore</h3>
          <ul className="flex flex-col">
            {explore.map((l) => (
              <li key={l.label}>
                <a href={l.href} className={link}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col">
          <h3 className={label}>Visit</h3>
          <p className="t-body max-w-[16rem] pb-2">{c.address}</p>
          <a href={c.mapsHref} target="_blank" rel="noopener noreferrer" className={link}>
            Maps code {c.mapsCode}
          </a>
          <a href={c.reviewHref} target="_blank" rel="noopener noreferrer" className={link}>
            {c.reviewLabel}
          </a>
        </div>

        <div>
          <h3 className={label}>{c.paymentHeading}</h3>
          <ul className="t-body flex flex-col gap-1">
            {c.payments.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        {/* Phones: the WhatsApp action leads, full width; from md it sits in the last column like the reference. */}
        <div className="order-first col-span-2 flex flex-col items-start md:order-none md:col-span-1">
          <h3 className={label}>Contact</h3>
          <ContactButton label={c.whatsappLabel} href={c.whatsappHref} />
          <p className="t-small mt-5 max-w-[18rem] text-[#3D4044]">{c.paymentNote}</p>
          <p className="t-small mt-2 max-w-[18rem] font-medium text-[#3D4044]">{c.scamNote}</p>
        </div>
      </div>

      {/* Wordmark: each line is sized to the footer width with container query units. */}
      <p
        aria-hidden="true"
        className="frame footer-wordmark mt-20 select-none font-black uppercase leading-[0.82] text-[#0B1215] md:mt-28"
      >
        <span className="block">Smartphone</span>
        <span className="block">Solutions</span>
      </p>

      <div className="frame t-small flex flex-col gap-2 pb-6 pt-8 text-[#3D4044] sm:flex-row sm:items-center sm:justify-between md:pb-8">
        <p>Salima Town, Malawi</p>
        <p>© {new Date().getFullYear()} Smartphone Solutions</p>
      </div>
    </footer>
  );
}
