// Category chips; `categories` is the list from GET /api/categories
export default function ProductFilter({ categories = [], selected = "", onChange }) {
  const chip = (active) =>
    `whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${
      active ? "border-primary bg-primary text-white" : "border-sky-200 bg-white text-gray-600 hover:bg-primary-soft"
    }`;
  return (
    <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
      <button className={chip(!selected)} onClick={() => onChange("")}>All</button>
      {categories.map((c) => (
        <button key={c._id} className={chip(selected === c._id)} onClick={() => onChange(c._id)}>
          {c.name}
        </button>
      ))}
    </div>
  );
}
