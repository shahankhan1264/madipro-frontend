import { useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { updateProfile } from "../../redux/slices/authSlice";
import { changePasswordApi } from "../../services/api";
import { assetUrl } from "../../utils/assetUrl";
import Button from "./Button";
import Field from "./Field";
import { requestLocation } from "../../utils/location";

const roleStyle = {
  admin: "bg-red-50 text-red-600",
  seller: "bg-amber-50 text-amber-700",
  buyer: "bg-primary-light text-primary-dark",
};

// Shared profile card used by the buyer, seller and admin profile pages.
// `showAddress` / `showStore` switch on the role-specific fields.
export default function ProfileEditor({ user, showAddress = false, showStore = false }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
    bio: user.bio || "",
    storeName: user.storeName || "",
    street: user.address?.street || "",
    city: user.address?.city || "",
    state: user.address?.state || "",
    pincode: user.address?.pincode || "",
    ...(showStore && {
      storeLat: user.storeLocation?.lat ?? "",
      storeLng: user.storeLocation?.lng ?? "",
    }),
  });
  const [avatar, setAvatar] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [pwSaving, setPwSaving] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const useMyLocation = async () => {
    try {
      const { lat, lng } = await requestLocation();
      setForm((f) => ({ ...f, storeLat: lat, storeLng: lng }));
      toast.info("Location filled. Click Save changes.");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (avatar) fd.append("avatar", avatar);
    setSaving(true);
    const result = await dispatch(updateProfile(fd));
    setSaving(false);
    if (updateProfile.fulfilled.match(result)) {
      toast.success("Profile updated");
      setAvatar(null);
    } else {
      toast.error(result.payload);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwSaving(true);
    try {
      await changePasswordApi(pw);
      toast.success("Password changed");
      setPw({ currentPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not change password");
    } finally {
      setPwSaving(false);
    }
  };

  const initial = (user.name || "?").charAt(0).toUpperCase();

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Summary card */}
      <div className="card h-fit p-6 text-center">
        {user.avatar ? (
          <img src={assetUrl(user.avatar)} alt="" className="mx-auto h-24 w-24 rounded-full object-cover" />
        ) : (
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary text-4xl font-bold text-white">
            {initial}
          </div>
        )}
        <h2 className="mt-3 text-lg font-semibold text-gray-800">{user.name}</h2>
        <p className="break-all text-sm text-gray-500">{user.email}</p>
        <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase ${roleStyle[user.role]}`}>
          {user.role}
        </span>
        {showStore && user.storeName && <p className="mt-3 text-sm font-medium text-gray-700">{user.storeName}</p>}
        {user.createdAt && (
          <p className="mt-3 text-xs text-gray-400">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
        )}
      </div>

      <div className="space-y-6 lg:col-span-2">
        <form onSubmit={save} className="card space-y-4 p-5 sm:p-6">
          <h3 className="font-semibold text-gray-800">Edit details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <input className="input" name="name" value={form.name} onChange={onChange} required />
            </Field>
            <Field label="Phone">
              <input className="input" name="phone" value={form.phone} onChange={onChange} type="tel" />
            </Field>
            <Field label="Email" hint="Email can't be changed">
              <input className="input bg-gray-50" value={user.email} disabled />
            </Field>
            <Field label="Profile photo">
              <input
                className="input cursor-pointer p-1.5 text-gray-500 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-1.5 file:text-sm file:font-medium file:text-white file:transition hover:file:bg-primary-dark"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setAvatar(e.target.files[0])}
              />
            </Field>
          </div>

          {showStore && (
            <div className="grid gap-4">
              <Field label="Store name">
                <input className="input" name="storeName" value={form.storeName} onChange={onChange} />
              </Field>
              <Field label="About your store">
                <textarea className="input" rows={3} name="bio" value={form.bio} onChange={onChange} maxLength={500} />
              </Field>
              <div>
                <p className="mb-1 text-sm font-medium text-gray-700">Store location</p>
                <p className="mb-2 text-xs text-gray-500">
                  Buyers near you see your products first. Use the button while you are at the store, or paste the
                  numbers from Google Maps.
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="input" type="number" step="any" name="storeLat" value={form.storeLat} onChange={onChange} placeholder="Latitude" aria-label="Store latitude" />
                  <input className="input" type="number" step="any" name="storeLng" value={form.storeLng} onChange={onChange} placeholder="Longitude" aria-label="Store longitude" />
                </div>
                <Button variant="outline" className="mt-2" onClick={useMyLocation}>
                  📍 Use my current location
                </Button>
              </div>
            </div>
          )}

          {showAddress && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Delivery address">
                  <input className="input" name="street" value={form.street} onChange={onChange} placeholder="Street / house no." />
                </Field>
              </div>
              <Field label="City"><input className="input" name="city" value={form.city} onChange={onChange} /></Field>
              <Field label="State"><input className="input" name="state" value={form.state} onChange={onChange} /></Field>
              <Field label="Pincode"><input className="input" name="pincode" value={form.pincode} onChange={onChange} /></Field>
            </div>
          )}

          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
        </form>

        <form onSubmit={savePassword} className="card space-y-4 p-5 sm:p-6">
          <h3 className="font-semibold text-gray-800">Change password</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Current password">
              <input className="input" type="password" value={pw.currentPassword} required
                onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
            </Field>
            <Field label="New password">
              <input className="input" type="password" minLength={8} value={pw.newPassword} required
                onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
            </Field>
          </div>
          <Button type="submit" variant="outline" disabled={pwSaving}>
            {pwSaving ? "Updating..." : "Update password"}
          </Button>
        </form>
      </div>
    </div>
  );
}