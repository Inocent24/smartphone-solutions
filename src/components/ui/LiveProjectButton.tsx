/** Flat button for the order action (colours from .btn / .btn-ring in globals.css: REPAIRS-green fill with a black ring on light sections and a white ring on .on-dark ones such as the footer, violet on hover (white on violet 5.8:1), violet ring on keyboard focus; owner, 2026-11-28). Rendered as a link so it can open WhatsApp. */
export function LiveProjectButton({ label, href, icon }: { label: string; href: string; icon?: React.ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`btn btn-ring t-small inline-flex min-h-12 items-center justify-center gap-2 rounded-none ${icon ? "px-4 sm:px-8" : "px-8"} py-3 whitespace-nowrap font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.97]`}
    >
      {icon ? <span className="inline-flex shrink-0 [&>svg]:shrink-0">{icon}</span> : null}
      {label}
    </a>
  );
}
