export function SectionHeader({
  eyebrow,
  title,
  description
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div>
      {eyebrow ? <p className="text-xs font-semibold uppercase tracking-wide text-moss">{eyebrow}</p> : null}
      <h2 className="mt-1 text-lg font-semibold text-ink">{title}</h2>
      {description ? <p className="mt-1 text-sm leading-6 text-ink/60">{description}</p> : null}
    </div>
  );
}
