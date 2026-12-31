export default function SectionHeading({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-7 flex flex-col gap-3 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        {eyebrow && (
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C4C9D4]">
            {eyebrow}
          </p>
        )}
        <h2 className="font-serif text-2xl font-medium tracking-tight text-[#F5F6F8] sm:text-3xl md:text-[2.15rem] md:leading-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="max-w-xl text-sm text-[#8D94A1] sm:text-[15px]">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
