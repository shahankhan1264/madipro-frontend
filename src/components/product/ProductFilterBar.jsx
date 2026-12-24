import { useEffect, useState } from "react";

const SORTS = [
  { v: "newest", label: "Newest first" },
  { v: "priceLow", label: "Price: low to high" },
  { v: "priceHigh", label: "Price: high to low" },
  { v: "rating", label: "Top rated" },
  { v: "nameAZ", label: "Name: A to Z" },
];

const RATINGS = [
  { v: "", label: "Any rating" },
  { v: "4", label: "4 ★ and up" },
  { v: "3", label: "3 ★ and up" },
  { v: "2", label: "2 ★ and up" },
];

// values: { minPrice, maxPrice, minRating, inStock, sort }   (all strings)
// onChange(patch) merges the patch into the filters, onClear() resets them
export default function ProductFilterBar({ values, onChange, onClear, total, nearby = false }) {
  const [open, setOpen] = useState(false);
  const [minPrice, setMinPrice] = useState(values.minPrice);
  const [maxPrice, setMaxPrice] = useState(values.maxPrice);

  // keep the two boxes in step when the filters change from outside (e.g. "Clear filters")
  useEffect(() => {
    setMinPrice(values.minPrice);
    setMaxPrice(values.maxPrice);
  }, [values.minPrice, values.maxPrice]);

  const activeCount = [values.minPrice || values.maxPrice, values.minRating, values.inStock].filter(Boolean).length;

  const applyPrice = (e) => {
    e.preventDefault();
    let lo = minPrice;
    let hi = maxPrice;
    // if someone types a bigger number in "Min", swap them
    if (lo !== "" && hi !== "" && Number(lo) > Number(hi)) [lo, hi] = [hi, lo];
    onChange({ minPrice: lo, maxPrice: hi });
  };

  return (
    <div className="mb-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              open || activeCount
                ? "border-primary bg-primary-soft text-primary-dark"
                : "border-sky-200 bg-white text-gray-600 hover:bg-primary-soft"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 5h18M6 12h12M10 19h4" />
            </svg>
            Filters
            {activeCount > 0 && (
              <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">
                {activeCount}
              </span>
            )}
          </button>
          {typeof total === "number" && (
            <span className="text-sm text-gray-500">
              {total} product{total === 1 ? "" : "s"}
            </span>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-600">
          <span className="hidden sm:inline">Sort by</span>
          <select
            className="input !w-auto !py-1.5"
            value={values.sort || "newest"}
            onChange={(e) => onChange({ sort: e.target.value === "newest" ? "" : e.target.value })}
          >
            {SORTS.map((s) => (
              <option key={s.v} value={s.v}>
                {nearby && s.v === "newest" ? "Nearest first" : s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {open && (
        <div className="card mt-3 grid gap-5 p-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* price */}
          <form onSubmit={applyPrice}>
            <p className="mb-2 text-sm font-semibold text-gray-700">Price (₹)</p>
            <div className="flex items-center gap-2">
              <input
                className="input"
                type="number"
                min="0"
                inputMode="numeric"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <span className="text-gray-400">–</span>
              <input
                className="input"
                type="number"
                min="0"
                inputMode="numeric"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="mt-2 rounded-full bg-primary px-4 py-1 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Apply
            </button>
          </form>

          {/* rating */}
          <div>
            <p className="mb-2 text-sm font-semibold text-gray-700">Customer rating</p>
            <select
              className="input"
              value={values.minRating}
              onChange={(e) => onChange({ minRating: e.target.value })}
            >
              {RATINGS.map((r) => (
                <option key={r.v} value={r.v}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {/* availability */}
          <div>
            <p className="mb-2 text-sm font-semibold text-gray-700">Availability</p>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                className="h-4 w-4 accent-sky-500"
                checked={values.inStock === "true"}
                onChange={(e) => onChange({ inStock: e.target.checked ? "true" : "" })}
              />
              In stock only
            </label>
          </div>

          {/* clear */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={onClear}
              disabled={!activeCount}
              className="rounded-full border border-sky-200 px-4 py-1.5 text-sm font-medium text-gray-600 hover:bg-primary-soft disabled:opacity-40"
            >
              Clear filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}