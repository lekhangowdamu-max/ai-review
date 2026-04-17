const productOptions = [
  { value: "earbuds", label: "Earbuds" },
  { value: "battery", label: "Battery" },
  { value: "phone", label: "Phone" },
];


export default function ProductSwitcher({ activeProductType, onChange }) {
  return (
    <div className="flex flex-wrap gap-3">
      {productOptions.map((option) => {
        const isActive = activeProductType === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              isActive ? "bg-brand-600 text-white" : "bg-white text-slate-600 shadow-sm"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
