/** Square WhatsApp button with the ↗ arrow inside and a violet ring around it (see .btn / .btn-ring in globals.css). REPAIRS-green fill (#047857) with light text, black ring on light sections and white ring on .on-dark ones; darker green on hover; keyboard focus turns the ring violet. The arrow is light (#F7F9F8): raspberry pink on green is only about 1.5:1, so it does not read. Not for green bands: there the button needs .btn-light and a dark arrow (owner, 2026-11-28). */
export function ContactButton({ label, href }: { label: string; href: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="btn btn-ring group t-small inline-flex min-h-12 items-center gap-3 whitespace-nowrap rounded-none px-8 py-3 font-medium transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97]"
    >
      {label}
      <svg aria-hidden width="16" height="16" viewBox="0 0 14 14" fill="none" className="shrink-0 text-[#F7F9F8]">
        <path d="M3 11 11 3M5 3h6v6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
