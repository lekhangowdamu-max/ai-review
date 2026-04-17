import { motion } from "framer-motion";


const cards = [
  { key: "total_reviews", label: "Total Reviews", suffix: "" },
  { key: "average_rating", label: "Average Rating", suffix: "★" },
  { key: "positive_percentage", label: "Positive Reviews", suffix: "%" },
  { key: "negative_percentage", label: "Negative Reviews", suffix: "%" },
];


export default function SummaryCards({ summary }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, index) => (
        <motion.div
          key={card.key}
          className="panel p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.08 }}
        >
          <p className="text-sm text-slate-500">{card.label}</p>
          <div className="mt-4 flex items-end justify-between">
            <h3 className="text-3xl font-bold text-ink">
              {summary?.[card.key] ?? 0}
              <span className="ml-1 text-lg text-brand-500">{card.suffix}</span>
            </h3>
            <div className="h-12 w-12 rounded-2xl bg-brand-50" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

