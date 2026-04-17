const priorityClasses = {
  High: "bg-rose-100 text-rose-700",
  Medium: "bg-amber-100 text-amber-700",
  Low: "bg-emerald-100 text-emerald-700",
};


export default function DecisionSupportPanel({ decisionSupport }) {
  const recommendations = decisionSupport?.recommendations ?? [];
  const signals = decisionSupport?.signals ?? {};
  const priority = decisionSupport?.priority ?? "Low";
  const productLabel = decisionSupport?.product_label ?? "Product";

  return (
    <section className="panel p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-500">Decision Support</p>
          <h3 className="mt-2 text-2xl font-bold text-ink">What the team should do next for {productLabel}</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500">
            {decisionSupport?.summary ?? "Import reviews to generate recommended actions from customer feedback."}
          </p>
        </div>
        <div className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${priorityClasses[priority]}`}>
          Priority: {priority}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Negative Reviews</p>
          <p className="mt-3 text-3xl font-bold text-ink">{signals.negative_reviews ?? 0}</p>
        </div>
        <div className="rounded-3xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Positive Reviews</p>
          <p className="mt-3 text-3xl font-bold text-ink">{signals.positive_reviews ?? 0}</p>
        </div>
        <div className="rounded-3xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Suspicious Reviews</p>
          <p className="mt-3 text-3xl font-bold text-ink">{signals.suspicious_reviews ?? 0}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        {recommendations.map((recommendation) => (
          <article key={`${recommendation.title}-${recommendation.owner}`} className="rounded-3xl border border-slate-100 bg-white p-5">
            <div className="flex flex-wrap items-center gap-3">
              <h4 className="text-lg font-semibold text-ink">{recommendation.title}</h4>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityClasses[recommendation.priority]}`}>
                {recommendation.priority}
              </span>
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                Owner: {recommendation.owner}
              </span>
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-500">{recommendation.reason}</p>
            <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
              <span className="font-semibold text-slate-900">Recommended action:</span> {recommendation.action}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
