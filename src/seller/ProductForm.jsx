import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  getCategories,
  getMyProducts,
  createProductApi,
  updateProductApi,
} from "../services/api";
import { assetUrl } from "../utils/assetUrl";
import Button from "../components/common/Button";
import Field from "../components/common/Field";
import Loader from "../components/common/Loader";
import DashboardNav, { sellerLinks } from "../components/dashboard/DashboardNav";

const empty = {
  name: "",
  brand: "",
  category: "",
  price: "",
  stock: "",
  unit: "",
  description: "",
  requiresPrescription: false,
  isActive: true,
};

const MAX_MB = 5;
const MAX_GALLERY = 4;
const OK_TYPES = ["image/png", "image/jpeg", "image/webp"];
const DESC_MAX = 1500;

/* ---------- small helpers ---------- */

// returns an error message, or "" if the file is fine
const checkFile = (f) => {
  if (!OK_TYPES.includes(f.type)) return `"${f.name}" is not a PNG, JPG or WEBP image`;
  if (f.size > MAX_MB * 1024 * 1024) return `"${f.name}" is bigger than ${MAX_MB} MB`;
  return "";
};

// makes temporary preview URLs for chosen files and cleans them up afterwards
function usePreviews(files) {
  const urls = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);
  return urls;
}

// Section card with a number badge
function Section({ step, title, subtitle, children }) {
  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
          {step}
        </span>
        <div>
          <h2 className="font-semibold text-gray-800">{title}</h2>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

// Styled "Choose file" button (the real input is hidden)
function FilePickerButton({ id, label, multiple = false, disabled = false, onPick }) {
  return (
    <>
      <input
        id={id}
        type="file"
        className="sr-only peer"
        accept={OK_TYPES.join(",")}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          onPick(Array.from(e.target.files));
          e.target.value = ""; // lets you pick the same file again later
        }}
      />
      <label
        htmlFor={id}
        className={`inline-flex items-center gap-2 rounded-lg border-2 border-dashed px-4 py-2.5 text-sm font-medium transition
          peer-focus-visible:ring-2 peer-focus-visible:ring-primary
          ${
            disabled
              ? "cursor-not-allowed border-gray-200 text-gray-400"
              : "cursor-pointer border-primary/50 bg-primary-soft text-primary-dark hover:border-primary hover:bg-primary-light"
          }`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4m0 0l-4 4m4-4l4 4" />
          <path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" />
        </svg>
        {label}
      </label>
    </>
  );
}

// On/off switch with an explanation underneath
function Toggle({ name, checked, onChange, title, text }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-sky-100 p-4 transition hover:bg-primary-soft">
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
        <span className="h-6 w-11 rounded-full bg-gray-300 transition peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
      <span>
        <span className="block font-medium text-gray-800">{title}</span>
        <span className="block text-sm text-gray-500">{text}</span>
      </span>
    </label>
  );
}

/* ---------- the form ---------- */

// Used for both "Add product" (/seller/products/new) and "Edit product" (/seller/products/:id/edit)
function ProductFormInner() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(empty);
  const [categories, setCategories] = useState([]);
  const [image, setImage] = useState(null); // newly chosen main image
  const [gallery, setGallery] = useState([]); // newly chosen extra images
  const [existingImage, setExistingImage] = useState("");
  const [existingGallery, setExistingGallery] = useState([]);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  const mainPreview = usePreviews(useMemo(() => (image ? [image] : []), [image]))[0];
  const galleryPreviews = usePreviews(gallery);

  useEffect(() => {
    getCategories().then((r) => setCategories(r.data.categories)).catch(() => {});
    if (editing) {
      getMyProducts()
        .then((r) => {
          const p = r.data.products.find((x) => x._id === id);
          if (!p) {
            toast.error("Product not found");
            return navigate("/seller/products");
          }
          setForm({
            name: p.name,
            brand: p.brand || "",
            category: p.category?._id || "",
            price: p.price,
            stock: p.stock,
            unit: p.unit || "",
            description: p.description,
            requiresPrescription: p.requiresPrescription,
            isActive: p.isActive,
          });
          setExistingImage(p.image || "");
          setExistingGallery(p.images || []);
        })
        .finally(() => setLoading(false));
    }
  }, [id, editing, navigate]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const pickMain = (files) => {
    const f = files[0];
    if (!f) return;
    const err = checkFile(f);
    if (err) return toast.error(err);
    setImage(f);
  };

  const pickGallery = (files) => {
    const good = [];
    for (const f of files) {
      const err = checkFile(f);
      if (err) toast.error(err);
      else good.push(f);
    }
    const room = MAX_GALLERY - gallery.length;
    if (good.length > room) toast.info(`You can add only ${MAX_GALLERY} extra images`);
    setGallery([...gallery, ...good.slice(0, room)]);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.category) return toast.error("Please select a category");
    if (Number(form.price) < 0 || Number(form.stock) < 0) return toast.error("Price and stock cannot be negative");

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (image) fd.append("image", image);
    gallery.forEach((f) => fd.append("images", f));

    setSaving(true);
    try {
      if (editing) await updateProductApi(id, fd);
      else await createProductApi(fd);
      toast.success(editing ? "Product updated" : "Product added");
      navigate("/seller/products");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save product");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader size="lg" />;

  const shownMain = mainPreview || (existingImage ? assetUrl(existingImage) : "");

  return (
    <div className="page">
      <h1 className="text-2xl font-bold text-gray-800">{editing ? "Edit product" : "Add a new product"}</h1>
      <p className="mb-4 mt-1 text-sm text-gray-500">
        {editing
          ? "Change what you need and press “Save changes”."
          : "Fill in the details below. Fields marked * are required."}
      </p>
      <DashboardNav items={sellerLinks} />

      <form onSubmit={submit} className="mx-auto max-w-3xl space-y-5">
        {/* 1 */}
        <Section step="1" title="Basic information" subtitle="What is this product called and where does it belong?">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name *">
              <input className="input" name="name" value={form.name} onChange={onChange}
                placeholder="e.g. Paracetamol 500 mg" maxLength={120} required />
            </Field>
            <Field label="Brand / company">
              <input className="input" name="brand" value={form.brand} onChange={onChange}
                placeholder="e.g. Cipla" maxLength={80} />
            </Field>
            <Field label="Category *">
              <select className="input" name="category" value={form.category} onChange={onChange} required>
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Pack size" hint='e.g. "Strip of 10 tablets" or "100 ml bottle"'>
              <input className="input" name="unit" value={form.unit} onChange={onChange}
                placeholder="Strip of 10 tablets" maxLength={60} />
            </Field>
          </div>
        </Section>

        {/* 2 */}
        <Section step="2" title="Price & stock" subtitle="How much does it cost and how many do you have?">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price (₹) *" hint="Selling price for one pack">
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
                <input className="input pl-8" type="number" min="0" step="0.01" name="price"
                  value={form.price} onChange={onChange} placeholder="0.00" required />
              </div>
            </Field>
            <Field label="Stock *" hint="Number of packs available">
              <input className="input" type="number" min="0" step="1" name="stock"
                value={form.stock} onChange={onChange} placeholder="0" required />
            </Field>
          </div>
        </Section>

        {/* 3 */}
        <Section step="3" title="Description" subtitle="Help buyers understand the product.">
          <Field label="Description *">
            <textarea className="input" rows={6} name="description" value={form.description}
              onChange={onChange} maxLength={DESC_MAX} required
              placeholder={"Uses:\nDosage:\nIngredients:\nWarnings:"} />
            <span className="mt-1 block text-right text-xs text-gray-400">
              {form.description.length}/{DESC_MAX}
            </span>
          </Field>
        </Section>

        {/* 4 */}
        <Section step="4" title="Images" subtitle={`PNG, JPG or WEBP, up to ${MAX_MB} MB each. A clear, bright photo sells better.`}>
          {/* main image */}
          <p className="mb-2 text-sm font-medium text-gray-700">Main image</p>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-sky-100 bg-primary-soft">
              {shownMain ? (
                <img src={shownMain} alt="Main product" className="h-full w-full object-cover" />
              ) : (
                <span className="px-2 text-center text-xs text-gray-400">No image yet</span>
              )}
            </div>
            <div className="space-y-2">
              <FilePickerButton id="main-image" label={shownMain ? "Change image" : "Choose image"} onPick={pickMain} />
              {image && (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="max-w-[180px] truncate">{image.name}</span>
                  <button type="button" onClick={() => setImage(null)} className="font-medium text-red-500 hover:underline">
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* gallery */}
          <div className="mt-6 border-t border-sky-100 pt-5">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700">More images (optional)</p>
              <span className="text-xs text-gray-400">{gallery.length}/{MAX_GALLERY}</span>
            </div>

            {editing && existingGallery.length > 0 && gallery.length === 0 && (
              <div className="mb-3">
                <div className="flex flex-wrap gap-2">
                  {existingGallery.map((src) => (
                    <img key={src} src={assetUrl(src)} alt="" className="h-16 w-16 rounded-lg border border-sky-100 object-cover" />
                  ))}
                </div>
                <p className="mt-1 text-xs text-gray-500">Current gallery. Adding new images will replace these.</p>
              </div>
            )}

            {gallery.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-3">
                {galleryPreviews.map((src, i) => (
                  <div key={src} className="relative">
                    <img src={src} alt="" className="h-20 w-20 rounded-lg border border-sky-100 object-cover" />
                    <button
                      type="button"
                      aria-label="Remove image"
                      onClick={() => setGallery(gallery.filter((_, j) => j !== i))}
                      className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs text-white shadow hover:bg-red-600"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <FilePickerButton
              id="gallery-images"
              label={gallery.length ? "Add more images" : "Choose images"}
              multiple
              disabled={gallery.length >= MAX_GALLERY}
              onPick={pickGallery}
            />
          </div>
        </Section>

        {/* 5 */}
        <Section step="5" title="Settings">
          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle
              name="requiresPrescription"
              checked={form.requiresPrescription}
              onChange={onChange}
              title="Requires prescription"
              text="Shows an Rx label on this product."
            />
            <Toggle
              name="isActive"
              checked={form.isActive}
              onChange={onChange}
              title="Visible in store"
              text="Turn off to hide this product without deleting it."
            />
          </div>
        </Section>

        {/* actions */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={() => navigate("/seller/products")}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : editing ? "Save changes" : "Add product"}
          </Button>
        </div>
      </form>
    </div>
  );
}

// key={id} makes React build a fresh form whenever you switch between
// "Edit product" and "Add product" (or between two different products),
// so no old data is left behind.
export default function ProductForm() {
  const { id } = useParams();
  return <ProductFormInner key={id || "new"} />;
}
