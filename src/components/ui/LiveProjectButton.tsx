/** Flat violet button for the order action. Rendered as a link so it can open WhatsApp. */
export function LiveProjectButton({ label, href, icon }: { label: string; href: string; icon?: React.ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`btn-ring t-small inline-flex min-h-12 items-center justify-center gap-2 rounded-none bg-[#8F00FF] ${icon ? "px-4 sm:px-8" : "px-8"} py-3 whitespace-nowrap font-medium text-[#F7F9F8] transition-[background-color,color,transform] duration-150 hover:bg-[#6A00BF] hover:text-[#F7F9F8] active:bg-[#6A00BF] active:scale-[0.97]`}
    >
      {icon ? <span className="inline-flex shrink-0 [&>svg]:shrink-0">{icon}</span> : null}
      {label}
    </a>
  );
}
