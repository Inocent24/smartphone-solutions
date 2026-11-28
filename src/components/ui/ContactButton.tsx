/** Square WhatsApp button with the ↗ arrow inside and a violet ring around it (see .btn / .btn-ring in globals.css). Obsidian fill with light text on light sections, light fill with obsidian text on .on-dark ones; arrow in raspberry pink. On hover the fill turns violet with white text; the arrow stays pink. Keyboard focus turns the ring raspberry (owner, 2026-11-28). */
export function ContactButton({ label, href }: { label: string; href: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="btn btn-ring group t-small inline-flex min-h-12 items-center gap-3 whitespace-nowrap rounded-none px-8 py-3 font-medium transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97]"
    >
      {label}
      <svg aria-hidden width="16" height="16" viewBox="0 0 14 14" fill="none" className="shrink-0 text-[#E25098]">
        <path d="M3 11 11 3M5 3h6v6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
