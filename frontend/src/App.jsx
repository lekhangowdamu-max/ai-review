import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import AnalyticsCharts from "./components/AnalyticsCharts";
import DecisionSupportPanel from "./components/DecisionSupportPanel";
import DatasetUploadPanel from "./components/DatasetUploadPanel";
import ProductSwitcher from "./components/ProductSwitcher";
import ReviewFilters from "./components/ReviewFilters";
import ReviewList from "./components/ReviewList";
import SectionHeader from "./components/SectionHeader";
import SummaryCards from "./components/SummaryCards";
import { getAnalyticsByProduct, getReviews, importDataset } from "./services/api";


export default function App() {
  const [reviews, setReviews] = useState([]);
  const [groupedReviews, setGroupedReviews] = useState({});
  const [analytics, setAnalytics] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [viewProductType, setViewProductType] = useState("earbuds");
  const [importProductType, setImportProductType] = useState("earbuds");
  const [isImporting, setIsImporting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadData = async (ratingFilter = activeFilter, productType = viewProductType) => {
    try {
      setError("");
      setLoading(true);
      const [reviewResponse, analyticsResponse] = await Promise.all([
        getReviews(ratingFilter, productType),
        getAnalyticsByProduct(productType),
      ]);

      setReviews(reviewResponse.reviews);
      setGroupedReviews(reviewResponse.grouped_reviews);
      setAnalytics(analyticsResponse);
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to load review insights.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFilterChange = async (filter) => {
    setActiveFilter(filter);
    await loadData(filter, viewProductType);
  };

  const handleViewProductTypeChange = async (productType) => {
    setViewProductType(productType);
    setActiveFilter("All");
    await loadData("All", productType);
  };

  const handleDatasetImport = async (formData) => {
    try {
      setIsImporting(true);
      setError("");
      const response = await importDataset(formData);
      setSuccessMessage(
        `Imported ${response.imported_count} ${response.product_type} reviews${response.skipped_count ? ` and skipped ${response.skipped_count} invalid row(s)` : ""}.`
      );
      await loadData(activeFilter, viewProductType);
      return true;
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to import dataset.");
      return false;
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-hero-glow">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.header
          className="panel mb-8 overflow-hidden p-8"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-5">
              <span className="inline-flex rounded-full bg-brand-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">
                ReviewInsight Dashboard
              </span>
              <div>
                <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-ink md:text-5xl">
                  Smart customer review analysis for product teams that need fast signal, not guesswork.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-8 text-slate-500">
                  Track sentiment, catch suspicious reviews, surface repeated complaints, and turn raw feedback into product actions.
                </p>
                <p className="mt-3 inline-flex rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
                  Viewing product: {analytics?.product_context?.product_label ?? viewProductType}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-brand-600 p-5 text-white">
                <p className="text-sm uppercase tracking-[0.2em] text-brand-100">Live Insights</p>
                <p className="mt-6 text-3xl font-bold">{analytics?.summary?.total_reviews ?? 0}</p>
                <p className="mt-2 text-sm text-brand-100">Reviews analyzed with sentiment and authenticity scoring</p>
              </div>
              <div className="rounded-3xl bg-slate-900 p-5 text-white">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-300">Issue Detection</p>
                <p className="mt-6 text-3xl font-bold">{analytics?.repeated_issues?.[0]?.issue ?? "None"}</p>
                <p className="mt-2 text-sm text-slate-300">Most common complaint theme right now</p>
              </div>
            </div>
          </div>
        </motion.header>

        {error ? (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div>
        ) : null}

        {successMessage ? (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {successMessage}
          </div>
        ) : null}

        <section className="mb-8">
          <SectionHeader
            eyebrow="Manager Summary"
            title="Product feedback at a glance"
            description="Upload all three product datasets, then switch between earbuds, battery, and phone to review their analytics separately."
          />
          <div className="mt-6">
            <ProductSwitcher activeProductType={viewProductType} onChange={handleViewProductTypeChange} />
          </div>
          <div className="mt-6">
            <SummaryCards summary={analytics?.summary} />
          </div>
        </section>

        <section className="mb-8 grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
          <DatasetUploadPanel
            onImport={handleDatasetImport}
            isImporting={isImporting}
            importProductType={importProductType}
            onImportProductTypeChange={setImportProductType}
          />
          <div className="space-y-6">
            <SectionHeader
              eyebrow="Analytics"
              title={`Visualize sentiment and recurring complaints for ${analytics?.product_context?.product_label ?? viewProductType}`}
              description="Charts update automatically after each dataset import, helping teams spot satisfaction changes and problem clusters immediately."
            />
            <AnalyticsCharts analytics={analytics} />
          </div>
        </section>

        <section className="mb-8">
          <DecisionSupportPanel decisionSupport={analytics?.decision_support} />
        </section>

        <section className="space-y-6">
          <SectionHeader
            eyebrow="Review Explorer"
            title={`Sort ${analytics?.product_context?.product_label ?? viewProductType} reviews by star rating`}
            description="Browse grouped reviews from 5 stars down to 1 star, or apply a quick filter to focus on a single rating band."
          />
          <ReviewFilters activeFilter={activeFilter} onChange={handleFilterChange} />
          {loading ? (
            <div className="panel p-10 text-center text-slate-500">Loading review intelligence...</div>
          ) : (
            <ReviewList groupedReviews={groupedReviews} reviews={reviews} />
          )}
        </section>
      </div>
    </div>
  );
}
