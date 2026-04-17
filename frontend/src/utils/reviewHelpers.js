export const sentimentClasses = {
  Positive: "bg-emerald-100 text-emerald-700",
  Neutral: "bg-amber-100 text-amber-700",
  Negative: "bg-rose-100 text-rose-700",
};

export const accuracyClasses = {
  Reliable: "bg-sky-100 text-sky-700",
  Suspicious: "bg-orange-100 text-orange-700",
};

export const highlightReviewText = (text, opinionWords) => {
  if (!opinionWords?.length) {
    return [{ text, highlighted: false }];
  }

  const escapedWords = opinionWords.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const matcher = new RegExp(`\\b(${escapedWords.join("|")})\\b`, "gi");
  const parts = text.split(matcher);

  return parts.filter(Boolean).map((part) => ({
    text: part,
    highlighted: opinionWords.some((word) => word.toLowerCase() === part.toLowerCase()),
  }));
};

