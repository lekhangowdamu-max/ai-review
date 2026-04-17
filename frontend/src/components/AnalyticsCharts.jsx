import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";


const sentimentColors = {
  Positive: "#10b981",
  Neutral: "#f59e0b",
  Negative: "#f43f5e",
};


export default function AnalyticsCharts({ analytics }) {
  const complaintData = analytics?.repeated_issues ?? [];
  const sentimentData = analytics?.sentiment_distribution ?? [];
  const ratingData = analytics?.rating_distribution ?? [];

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <div className="panel p-6">
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-ink">Most Repeated Complaints</h3>
          <p className="text-sm text-slate-500">Negative reviews are mined for recurring issue keywords.</p>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={complaintData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="issue" tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <Tooltip />
              <Bar dataKey="count" radius={[10, 10, 0, 0]} fill="#1976d2" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-6">
        <div className="panel p-6">
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-ink">Sentiment Distribution</h3>
            <p className="text-sm text-slate-500">A live breakdown of positive, neutral, and negative reviews.</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sentimentData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>
                  {sentimentData.map((entry) => (
                    <Cell key={entry.name} fill={sentimentColors[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel p-6">
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-ink">Rating Distribution</h3>
            <p className="text-sm text-slate-500">See how customers are scoring the product.</p>
          </div>
          <div className="space-y-4">
            {ratingData.map((item) => (
              <div key={item.rating}>
                <div className="mb-2 flex items-center justify-between text-sm text-slate-500">
                  <span>{item.rating} Stars</span>
                  <span>{item.count} reviews</span>
                </div>
                <div className="h-3 rounded-full bg-slate-100">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-brand-400 to-accent transition-all duration-500"
                    style={{ width: `${Math.min(100, item.count * 12.5)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

