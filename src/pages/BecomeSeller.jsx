import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { applySellerApi, getMySellerApplicationsApi } from "../services/api";
import { fetchProfile } from "../redux/slices/authSlice";
import Button from "../components/common/Button";
import Field from "../components/common/Field";
import Loader from "../components/common/Loader";

const MAX_MB = 5;
// Sample data so the form can be tested quickly. The button that uses it is shown only while developing (npm run dev).
const SAMPLE = {
  storeName: "Shree Health Pharmacy",
  phone: "9876543210",
  address: "Shop 12, Main Market, Sector 15, Noida, Uttar Pradesh 201301",
  drugLicenseNo: "UP-20B-123456",
  gstNo: "09ABCDE1234F1Z5",
  description: "Family-run pharmacy since 2012. We sell medicines, vitamins, baby care and health devices with home delivery.",
};

// makes a small picture so the licence upload can be tested without a real document
const makeSampleFile = () =>
  new Promise((resolve) => {
    const c = document.createElement("canvas");
    c.width = 600;
    c.height = 400;
    const g = c.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 600, 400);
    g.strokeStyle = "#0ea5e9";
    g.lineWidth = 6;
    g.strokeRect(10, 10, 580, 380);
    g.fillStyle = "#0f172a";
    g.font = "bold 28px sans-serif";
    g.fillText("SAMPLE DRUG LICENCE", 150, 120);
    g.font = "20px sans-serif";
    g.fillText("Licence No: UP-20B-123456", 170, 200);
    g.fillText("For testing only", 230, 260);
    c.toBlob((b) => resolve(new File([b], "sample-drug-licence.png", { type: "image/png" })), "image/png");
  });

const empty = { storeName: "", phone: "", address: "", drugLicenseNo: "", gstNo: "", description: "" };

export default function BecomeSeller() {
  const dispatch = useDispatch();
  const [list, setList] = useState(null); // null = loading
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileInput = useRef(null);

  const load = () =>
    getMySellerApplicationsApi()
      .then((r) => setList(r.data.applications))
      .catch(() => setList([]));

  useEffect(() => {
    load();
  }, []);

  const latest = list?.[0];

  // approved while the person was away: refresh the login so the seller menu appears
  useEffect(() => {
    if (latest?.status === "approved") dispatch(fetchProfile());
  }, [latest?.status, dispatch]);

  const fillSample = async () => {
    setForm(SAMPLE);
    const f = await makeSampleFile();
    setFile(f);
    // also show it inside the file box
    if (fileInput.current) {
      const dt = new DataTransfer();
      dt.items.add(f);
      fileInput.current.files = dt.files;
    }
    toast.info("Sample data filled");
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const pick = (e) => {
    const f = e.target.files[0];
    if (f && f.size > MAX_MB * 1024 * 1024) {
      toast.error(`File is too big (max ${MAX_MB} MB)`);
      e.target.value = "";
      return;
    }
    setFile(f || null);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return toast.error("Please attach your drug licence");
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    data.append("document", file);
    setSaving(true);
    try {
      await applySellerApi(data);
      toast.success("Application sent. We will review it soon.");
      setForm(empty);
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send the application");
    } finally {
      setSaving(false);
    }
  };

  if (!list) return <Loader />;

  const showForm = !latest || latest.status === "rejected";

  return (
    <div className="page max-w-2xl">
      <div className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-primary-dark p-6 text-white shadow-md">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-3xl">🏪</span>
          <div>
            <h1 className="text-2xl font-bold">Become a seller</h1>
            <p className="mt-1 text-sm text-white/90">
              Sell your medicines and health products on Madipro. Send your shop details and drug licence. An admin will check them.
            </p>
          </div>
        </div>
        <ol className="mt-5 grid gap-2 text-xs sm:grid-cols-3">
          {["Fill the shop details", "Upload your drug licence", "Admin reviews and approves"].map((t, i) => (
            <li key={t} className="flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-primary-dark">
                {i + 1}
              </span>
              {t}
            </li>
          ))}
        </ol>
      </div>

      {latest?.status === "pending" && (
        <div className="card mb-6 border-amber-200 bg-amber-50 p-5">
          <p className="font-semibold text-amber-800">⏳ Your application is under review</p>
          <p className="mt-1 text-sm text-amber-700">
            "{latest.storeName}" was sent on {new Date(latest.createdAt).toLocaleDateString()}. You will get a notification and an
            email when it is decided. You can not send another one until then.
          </p>
        </div>
      )}

      {latest?.status === "approved" && (
        <div className="card mb-6 border-emerald-200 bg-emerald-50 p-5">
          <p className="font-semibold text-emerald-800">🎉 You are approved as a seller</p>
          <p className="mt-1 text-sm text-emerald-700">
            Log out and log in again, then open the Seller menu to add your products.
          </p>
        </div>
      )}

      {latest?.status === "rejected" && (
        <div className="card mb-6 border-red-200 bg-red-50 p-5">
          <p className="font-semibold text-red-700">Your last application was rejected</p>
          <p className="mt-1 text-sm text-red-600">Reason: {latest.adminRemark || "Not given"}</p>
          <p className="mt-1 text-xs text-red-500">You can fix this and apply again below.</p>
        </div>
      )}

      {showForm && (
        <form onSubmit={submit} className="card space-y-6 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-gray-800">Application form</h2>
            {import.meta.env.DEV && (
              <button
                type="button"
                onClick={fillSample}
                className="rounded-md border border-dashed border-primary px-3 py-1 text-xs font-medium text-primary hover:bg-primary-soft"
              >
                ✨ Fill sample data
              </button>
            )}
          </div>

          <section className="space-y-4">
            <h3 className="border-b border-sky-100 pb-1 text-xs font-semibold uppercase tracking-wide text-primary-dark">
              🏬 Store details
            </h3>
            <Field label="Store name *">
              <input className="input" name="storeName" value={form.storeName} onChange={change} minLength={3} maxLength={80} placeholder="e.g. Shree Health Pharmacy" required />
            </Field>
            <Field label="Store phone *">
              <input className="input" name="phone" type="tel" value={form.phone} onChange={change} placeholder="e.g. 9876543210" required />
            </Field>
            <Field label="Store address *">
              <textarea className="input" name="address" rows={2} maxLength={300} value={form.address} onChange={change} placeholder="Shop no, street, city, state, pincode" required />
            </Field>
          </section>

          <section className="space-y-4">
            <h3 className="border-b border-sky-100 pb-1 text-xs font-semibold uppercase tracking-wide text-primary-dark">
              📄 Licence details
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Drug licence number *">
                <input className="input" name="drugLicenseNo" value={form.drugLicenseNo} onChange={change} maxLength={40} placeholder="e.g. UP-20B-123456" required />
              </Field>
              <Field label="GST number" hint="Optional, 15 characters">
                <input className="input uppercase" name="gstNo" value={form.gstNo} onChange={change} maxLength={15} placeholder="e.g. 09ABCDE1234F1Z5" />
              </Field>
            </div>
            <Field label="Drug licence photo or PDF *" hint={`JPG, PNG, WEBP or PDF, up to ${MAX_MB} MB`}>
              <input
                ref={fileInput}
                className="input cursor-pointer file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-primary-dark"
                type="file"
                accept="image/png,image/jpeg,image/webp,application/pdf"
                onChange={pick}
                required
              />
              {file && (
                <p className="mt-1 text-xs text-emerald-600">
                  ✔ {file.name} ({(file.size / 1024).toFixed(0)} KB)
                </p>
              )}
            </Field>
          </section>

          <section className="space-y-4">
            <h3 className="border-b border-sky-100 pb-1 text-xs font-semibold uppercase tracking-wide text-primary-dark">
              📝 About
            </h3>
            <Field label="About your store" hint="Optional, max 500 characters">
              <textarea className="input" name="description" rows={3} maxLength={500} value={form.description} onChange={change} placeholder="What do you sell? How long have you been running the store?" />
              <p className="mt-1 text-right text-[11px] text-gray-400">{form.description.length}/500</p>
            </Field>
          </section>

          <Button type="submit" disabled={saving} className="w-full sm:w-auto">
            {saving ? "Sending..." : "Send application"}
          </Button>
        </form>
      )}
    </div>
  );
}