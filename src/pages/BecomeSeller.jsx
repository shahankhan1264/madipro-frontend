import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { applySellerApi, getMySellerApplicationsApi } from "../services/api";
import { fetchProfile } from "../redux/slices/authSlice";
import Button from "../components/common/Button";
import Field from "../components/common/Field";
import Loader from "../components/common/Loader";

const MAX_MB = 5;
const empty = { storeName: "", phone: "", address: "", drugLicenseNo: "", gstNo: "", description: "" };

export default function BecomeSeller() {
  const dispatch = useDispatch();
  const [list, setList] = useState(null); // null = loading
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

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
      <h1 className="mb-1 text-2xl font-bold text-gray-800">Become a seller</h1>
      <p className="mb-6 text-sm text-gray-500">
        Sell your medicines and health products on Madipro. Send your shop details and drug licence. An admin will check them.
      </p>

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
        <form onSubmit={submit} className="card space-y-4 p-5 sm:p-6">
          <Field label="Store name *">
            <input className="input" name="storeName" value={form.storeName} onChange={change} minLength={3} maxLength={80} required />
          </Field>
          <Field label="Store phone *">
            <input className="input" name="phone" value={form.phone} onChange={change} required />
          </Field>
          <Field label="Store address *">
            <textarea className="input" name="address" rows={2} maxLength={300} value={form.address} onChange={change} required />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Drug licence number *">
              <input className="input" name="drugLicenseNo" value={form.drugLicenseNo} onChange={change} maxLength={40} required />
            </Field>
            <Field label="GST number" hint="Optional, 15 characters">
              <input className="input" name="gstNo" value={form.gstNo} onChange={change} maxLength={15} />
            </Field>
          </div>
          <Field label="Drug licence photo or PDF *" hint={`JPG, PNG, WEBP or PDF, up to ${MAX_MB} MB`}>
            <input className="input" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={pick} required />
          </Field>
          <Field label="About your store" hint="Optional, max 500 characters">
            <textarea className="input" name="description" rows={3} maxLength={500} value={form.description} onChange={change} />
          </Field>
          <Button type="submit" disabled={saving} className="w-full sm:w-auto">
            {saving ? "Sending..." : "Send application"}
          </Button>
        </form>
      )}
    </div>
  );
}