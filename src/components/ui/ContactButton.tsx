/** Square emerald WhatsApp button with the ↗ arrow inside and a thick obsidian-black ring around it (see .contact-btn); arrow in raspberry pink. */
export function ContactButton({ label, href }: { label: string; href: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="contact-btn t-small inline-flex min-h-12 items-center gap-3 whitespace-nowrap rounded-none px-8 py-3 font-medium text-[#F7F9F8] transition-transform duration-150 ease-out active:scale-[0.97]"
      style={{ background: "#047857" }}
    >
      {label}
      <svg aria-hidden width="16" height="16" viewBox="0 0 14 14" fill="none" className="shrink-0 text-[#E25098]">
        <path d="M3 11 11 3M5 3h6v6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
