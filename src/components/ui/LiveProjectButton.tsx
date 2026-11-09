/** Flat Royal Iris pill for the order action. Rendered as a link so it can open WhatsApp. */
export function LiveProjectButton({ label, href }: { label: string; href: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="t-small inline-flex min-h-12 items-center rounded-full bg-[#3A0CA3] px-8 py-3 font-medium text-[#F8F7F4] transition-[opacity,transform] duration-150 hover:opacity-85 active:scale-[0.97]"
    >
      {label}
    </a>
  );
}
