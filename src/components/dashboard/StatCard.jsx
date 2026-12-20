export default function StatCard({ label, value, tone = "sky" }) {
  const tones = {
    sky: "bg-primary-soft text-primary-dark",
    red: "bg-red-50 text-red-600",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-emerald-50 text-emerald-600",
  };
  return (
    <div className="card p-4 sm:p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className={`mt-2 inline-block rounded-lg px-3 py-1 text-2xl font-bold ${tones[tone]}`}>{value ?? "–"}</p>
    </div>
  );
}
