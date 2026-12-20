// Simple Madipro mark (medical cross) + wordmark, sky-blue on white
export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#0ea5e9" />
        <path d="M26 14h12v12h12v12H38v12H26V38H14V26h12z" fill="#fff" />
      </svg>
      <span className="text-xl font-extrabold tracking-tight text-gray-800">
        Madi<span className="text-primary">Pro</span>
      </span>
    </span>
  );
}
