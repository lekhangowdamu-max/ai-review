import { accuracyClasses, highlightReviewText, sentimentClasses } from "../utils/reviewHelpers";


function AccuracyBar({ score }) {
  const barColor = score >= 65 ? "from-sky-500 to-emerald-400" : "from-orange-400 to-rose-500";
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
        <span>Authenticity Score</span>
        <span>{score}%</span>
      </div>
      <div className="h-3 rounded-full bg-slate-100">
        <div
          className={`h-3 rounded-full bg-gradient-to-r ${barColor} transition-all duration-500`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}


function ReviewCard({ review }) {
  const segments = highlightReviewText(review.review_text, review.strong_opinions);

  return (
    <article className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h4 className="text-lg font-semibold text-ink">{review.username}</h4>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              {review.rating}★ Rating
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${sentimentClasses[review.sentiment]}`}>
              {review.sentiment}
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${accuracyClasses[review.accuracy_label]}`}>
              {review.accuracy_label}
            </span>
          </div>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            {segments.map((segment, index) =>
              segment.highlighted ? (
                <mark key={`${segment.text}-${index}`} className="rounded-md bg-amber-200 px-1 text-ink">
                  {segment.text}
                </mark>
              ) : (
                <span key={`${segment.text}-${index}`}>{segment.text}</span>
              )
            )}
          </p>
        </div>

        <div className="min-w-56 space-y-4 rounded-3xl bg-white p-4">
          <AccuracyBar score={review.accuracy_score} />
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Detected Keywords</p>
            <div className="flex flex-wrap gap-2">
              {review.keywords.length ? (
                review.keywords.map((keyword) => (
                  <span key={keyword} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    {keyword}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-400">No strong keywords detected</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}


export default function ReviewList({ groupedReviews }) {
  return (
    <div className="space-y-6">
      {[5, 4, 3, 2, 1].map((rating) => {
        const reviews = groupedReviews?.[String(rating)] ?? [];

        return (
          <section key={rating} className="panel p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-ink">{rating} Star Reviews</h3>
                <p className="text-sm text-slate-500">{reviews.length} review(s) in this group</p>
              </div>
            </div>

            <div className="space-y-4">
              {reviews.length ? (
                reviews.map((review) => <ReviewCard key={review.id} review={review} />)
              ) : (
                <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-400">
                  No reviews available for this rating yet.
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

