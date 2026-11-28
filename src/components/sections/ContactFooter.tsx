import { content } from "@/content";
import { LiveProjectButton } from "@/components/ui/LiveProjectButton";

// Layout follows docs/reference/footer-fexion.avif: small label columns on top (wordmark removed 2026-11-14),
// then a thin legal row. Content stays the shop's own (content.contact).
const explore = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Accessories", href: "/accessories" },
  { label: "About", href: "/#about" },
];

export function ContactFooter() {
  const c = content.contact;
  const label = "t-small mb-4 font-normal uppercase tracking-[0.12em] text-[#A9B3AE]";
  const link = "t-body inline-flex min-h-11 w-fit items-center text-[#F7F9F8] transition-colors duration-150 hover:text-[#E25098]";

  return (
    <footer id="contact" className="on-dark footer-glow relative isolate overflow-hidden bg-[#0B1215] text-[#F7F9F8]">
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
          {/* review button alone under the address (owner, 2026-11-28: directions moved to Contact) */}
          <div className="w-fit pb-2 pt-2">
            <LiveProjectButton
              label={c.reviewLabel}
              href={c.reviewHref}
              icon={
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              }
            />
          </div>
        </div>

        <div>
          <h3 className={label}>{c.paymentHeading}</h3>
          <ul className="t-body flex flex-col gap-1">
            {c.payments.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        {/* Phones: the phone number leads, full width; from md it sits in the last column like the reference. */}
        <div className="order-first col-span-2 flex flex-col items-start md:order-none md:col-span-1">
          <h3 className={label}>Contact</h3>
          {c.phoneHref && (
            <a
              href={c.phoneHref}
              className={`${link} whitespace-nowrap font-medium underline underline-offset-4`}
            >
              {c.phoneLabel}
            </a>
          )}
          {/* Get directions sits under the phone number (owner, 2026-11-28); mt-4 keeps the focus ring off the link */}
          <div className="mt-4">
            <LiveProjectButton
              label={c.mapsLabel}
              href={c.mapsHref}
              icon={
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              }
            />
          </div>
        </div>
      </div>

      <div className="frame t-small mt-16 flex flex-col gap-2 pb-20 pt-8 text-[#C9D1CD] md:mt-24 sm:flex-row sm:items-center sm:justify-between">
        <p>Salima Town, Malawi</p>
        <p className="sm:text-right">
          © {new Date().getFullYear()} Smartphone Solutions
          <span aria-hidden="true" className="hidden sm:inline">
            {" "}
            ·{" "}
          </span>
          <span className="block whitespace-nowrap sm:inline">{c.credit}</span>
        </p>
      </div>
    </footer>
  );
}
