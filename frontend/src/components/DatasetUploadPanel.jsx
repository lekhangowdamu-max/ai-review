import { useState } from "react";
import { motion } from "framer-motion";


const productOptions = [
  { value: "earbuds", label: "Earbuds" },
  { value: "battery", label: "Battery" },
  { value: "phone", label: "Phone" },
];


export default function DatasetUploadPanel({ onImport, isImporting, importProductType, onImportProductTypeChange }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [replaceExisting, setReplaceExisting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("replace_existing", String(replaceExisting));
    formData.append("product_type", importProductType);

    const importSucceeded = await onImport(formData);
    if (importSucceeded) {
      setSelectedFile(null);
      event.target.reset();
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="panel space-y-6 p-6"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div>
        <h3 className="text-xl font-semibold text-ink">Import Kaggle Review Dataset</h3>
        <p className="mt-1 text-sm text-slate-500">
          Upload a CSV you already downloaded from Kaggle, and ReviewInsight will analyze the full dataset automatically.
        </p>
      </div>

      <label className="block space-y-2 text-sm font-medium text-slate-700">
        Product Category
        <select
          value={importProductType}
          onChange={(event) => onImportProductTypeChange(event.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-400"
        >
          {productOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="rounded-3xl border border-dashed border-brand-200 bg-brand-50/60 p-5">
        <label className="block space-y-3 text-sm font-medium text-slate-700">
          Dataset File
          <input
            required
            type="file"
            accept=".csv"
            onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
            className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-700"
          />
        </label>

        <div className="mt-4 rounded-2xl bg-white p-4 text-sm text-slate-500">
          <p className="font-semibold text-slate-700">Expected CSV columns</p>
          <p className="mt-2">Review text: `review_text`, `review`, `text`, `content`, or `review_body`</p>
          <p>Rating: `rating`, `stars`, `score`, or `overall`</p>
          <p>Username is optional: `username`, `user`, `reviewer`, or `profile_name`</p>
          <p className="mt-3 text-slate-600">
            Amazon-style files also work: `reviewText`, `overall`, and `reviewerName`
          </p>
        </div>
      </div>

      <label className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={replaceExisting}
          onChange={(event) => setReplaceExisting(event.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        />
        Replace only the existing {importProductType} dataset with this upload
      </label>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Source</p>
          <p className="mt-2 text-sm font-semibold text-slate-700">Kaggle CSV for {importProductType}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Processing</p>
          <p className="mt-2 text-sm font-semibold text-slate-700">Bulk NLP + authenticity scan</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Result</p>
          <p className="mt-2 text-sm font-semibold text-slate-700">Live charts update after import</p>
        </div>
      </div>

      <button
        type="submit"
        disabled={isImporting || !selectedFile}
        className="inline-flex items-center rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isImporting ? "Importing Dataset..." : "Upload and Analyze Dataset"}
      </button>
    </motion.form>
  );
}
