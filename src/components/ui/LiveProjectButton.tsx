/** Flat violet button for the order action. Rendered as a link so it can open WhatsApp. */
export function LiveProjectButton({ label, href }: { label: string; href: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="t-small inline-flex min-h-12 items-center rounded-none bg-[#8F00FF] px-8 py-3 font-medium text-[#F7F9F8] transition-[background-color,color,transform] duration-150 hover:bg-[#6A00BF] hover:text-[#F7F9F8] active:bg-[#6A00BF] active:scale-[0.97]"
    >
      {label}
    </a>
  );
}
