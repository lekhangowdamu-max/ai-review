export default function SectionHeader({ eyebrow, title, description }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-500">{eyebrow}</p>
      <h2 className="text-2xl font-bold text-ink md:text-3xl">{title}</h2>
      <p className="max-w-2xl text-sm leading-7 text-slate-500 md:text-base">{description}</p>
    </div>
  );
}

