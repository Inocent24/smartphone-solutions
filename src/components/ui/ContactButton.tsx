export function ContactButton({ label, href }: { label: string; href: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="contact-btn t-small inline-flex min-h-12 items-center whitespace-nowrap rounded-full px-10 py-3 font-medium text-[#F8F7F4] transition-transform duration-150 ease-out active:scale-[0.97]"
      style={{ background: "#6A00FA" }}
    >
      {label}
    </a>
  );
}
