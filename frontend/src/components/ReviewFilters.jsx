const filters = ["All", 5, 4, 3, 2, 1];


export default function ReviewFilters({ activeFilter, onChange }) {
  return (
    <div className="flex flex-wrap gap-3">
      {filters.map((filter) => {
        const isActive = activeFilter === filter;
        return (
          <button
            key={filter}
            type="button"
            onClick={() => onChange(filter)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              isActive ? "bg-brand-600 text-white" : "bg-white text-slate-600 shadow-sm"
            }`}
          >
            {filter === "All" ? "All Ratings" : `${filter} Stars`}
          </button>
        );
      })}
    </div>
  );
}

