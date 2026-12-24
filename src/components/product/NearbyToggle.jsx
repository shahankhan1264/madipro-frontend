import { useState } from "react";
import { toast } from "react-toastify";
import { requestLocation, saveLocation } from "../../utils/location";

// "Show nearby stores first" switch. `value` is {lat, lng} or null.
export default function NearbyToggle({ value, onChange }) {
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (value) {
      saveLocation(null);
      return onChange(null);
    }
    setBusy(true);
    try {
      const location = await requestLocation();
      saveLocation(location);
      onChange(location);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={Boolean(value)}
      className={`mb-4 rounded-full border px-4 py-1.5 text-sm font-medium transition disabled:opacity-50 ${
        value ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-sky-200 text-primary hover:bg-primary-soft"
      }`}
    >
      {busy ? "Finding you..." : value ? "📍 Nearby stores on · Turn off" : "📍 Show nearby stores first"}
    </button>
  );
}
