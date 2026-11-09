/** A flat name tile: one tone surface, the name in sentence case. Drawn in code; never a phone, price or buy text. */
export function BrandTile({ title, tone = "#E4E1D8", className = "", style }: { title: string; tone?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <div role="img" aria-label={title} className={`flex items-end p-5 sm:p-7 ${className}`} style={{ background: tone, ...style }}>
      <span aria-hidden className="t-title font-medium text-[#232629]" style={{ overflowWrap: "break-word" }}>
        {title}
      </span>
    </div>
  );
}
