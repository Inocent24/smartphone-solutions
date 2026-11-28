/** Square WhatsApp button with the ↗ arrow inside and a violet ring around it (see .btn / .btn-ring in globals.css). REPAIRS-green fill (#047857) with light text, black ring on light sections and white ring on .on-dark ones; violet on hover (owner, 2026-11-28); keyboard focus turns the ring violet. The arrow is violet (#8F00FF) inside a small light square chip (.btn-chip): violet straight on green or violet is 1.06:1, on the chip 5.5:1, and the chip stays the same on hover. */
export function ContactButton({ label, href }: { label: string; href: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="btn btn-ring group t-small inline-flex min-h-12 items-center gap-3 whitespace-nowrap rounded-none px-8 py-3 font-medium transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97]"
    >
      {label}
      <span aria-hidden className="btn-chip h-7 w-7">
        <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
          <path d="M3 11 11 3M5 3h6v6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </a>
  );
}
