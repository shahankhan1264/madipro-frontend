import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getCategories, getProducts } from "../services/api";
import ProductList from "../components/product/ProductList";
import heroImg from "../assets/images/hero.jpg";

// ---------- small helpers ----------

// Fades + slides a section in the first time it scrolls into view
function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

const iconFor = (name = "") => {
  const n = name.toLowerCase();
  if (n.includes("pain")) return "💊";
  if (n.includes("vitamin")) return "🍊";
  if (n.includes("skin")) return "🧴";
  if (n.includes("baby")) return "🍼";
  if (n.includes("diab")) return "🩸";
  if (n.includes("first")) return "🩹";
  return "💊";
};

const popularSearches = ["Paracetamol", "Vitamin", "Baby", "Glucose"];

const trust = [
  { icon: "✅", title: "100% Genuine", text: "Medicines from verified sellers" },
  { icon: "🚚", title: "Fast Delivery", text: "Delivered to your doorstep" },
  { icon: "🛡️", title: "Verified Sellers", text: "Every seller is approved by us" },
  { icon: "📷", title: "AI Product Scan", text: "Snap a photo, know the product" },
];

const steps = [
  { n: "1", title: "Scan or search", text: "Take a photo of a product, or search for it." },
  { n: "2", title: "Learn about it", text: "AI explains what it is and why it is used." },
  { n: "3", title: "Get it delivered", text: "Your order reaches you quickly and safely." },
];

function ProductSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="card animate-pulse overflow-hidden">
          <div className="aspect-square bg-sky-100" />
          <div className="space-y-2 p-3">
            <div className="h-3 w-3/4 rounded bg-sky-100" />
            <div className="h-3 w-1/3 rounded bg-sky-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- page ----------

export default function Home() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const role = user?.role;
  const canOrder = !role || role === "buyer"; // visitors and buyers

  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [activeCat, setActiveCat] = useState("");
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const catRow = useRef(null);

  useEffect(() => {
    getCategories()
      .then((r) => setCategories(r.data.categories))
      .catch(() => {});
  }, []);

  // reload the product list whenever a category tab is picked
  useEffect(() => {
    let ignore = false;
    setLoadingProducts(true);
    getProducts({ limit: 10, category: activeCat || undefined })
      .then((r) => !ignore && setProducts(r.data.products))
      .catch(() => !ignore && setProducts([]))
      .finally(() => !ignore && setLoadingProducts(false));
    return () => {
      ignore = true;
    };
  }, [activeCat]);

  const search = (text) => {
    const q = (text ?? query).trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  };

  const scrollCats = (dir) => catRow.current?.scrollBy({ left: dir * 280, behavior: "smooth" });

  const tab = (active) =>
    `whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition ${
      active
        ? "border-primary bg-primary text-white shadow-sm"
        : "border-sky-200 bg-white text-gray-600 hover:bg-primary-soft"
    }`;

  return (
    <div>
      {/* ================= HERO ================= */}
      <section
        className="relative min-h-[460px] bg-sky-100 bg-cover bg-center lg:min-h-[560px]"
        style={{ backgroundImage: `url(${heroImg})`, backgroundPosition: "75% 25%" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/60 to-transparent" />

        <div className="relative mx-auto grid min-h-[inherit] max-w-7xl items-center gap-8 px-4 py-12 pb-20 sm:px-6 md:grid-cols-5 lg:py-16 lg:pb-24">
          {/* left: message + search */}
          <div className="md:col-span-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-primary-dark shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Trusted online pharmacy
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-gray-800 sm:text-4xl lg:text-5xl">
              Your health, <span className="text-primary">our priority.</span>
            </h1>
            <p className="mt-3 max-w-lg text-gray-600 sm:text-lg">
              Genuine medicines and healthcare essentials from verified sellers, delivered fast.
            </p>

            {/* search */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                search();
              }}
              className="mt-6 flex max-w-xl overflow-hidden rounded-full border border-sky-200 bg-white shadow-md focus-within:ring-2 focus-within:ring-primary/30"
            >
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicines, vitamins, baby care..."
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-base outline-none sm:text-sm"
                aria-label="Search products"
              />
              <button
                type="submit"
                className="bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-dark sm:px-7"
              >
                Search
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-gray-500">Popular:</span>
              {popularSearches.map((p) => (
                <button
                  key={p}
                  onClick={() => search(p)}
                  className="rounded-full border border-sky-200 bg-white/90 px-3 py-1 text-gray-600 transition hover:bg-primary hover:text-white"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* role-based buttons */}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="rounded-md bg-primary px-5 py-2.5 font-medium text-white shadow-sm transition hover:bg-primary-dark"
              >
                Shop now
              </Link>
              {canOrder && (
                <Link
                  to="/scan-product"
                  className="rounded-md border border-primary bg-white/80 px-5 py-2.5 font-medium text-primary transition hover:bg-white"
                >
                  Scan a product
                </Link>
              )}
              {role === "admin" && (
                <Link to="/admin" className="rounded-md border border-primary bg-white/80 px-5 py-2.5 font-medium text-primary hover:bg-white">
                  Open admin 
                </Link>
              )}
              {role === "seller" && (
                <Link to="/seller" className="rounded-md border border-primary bg-white/80 px-5 py-2.5 font-medium text-primary hover:bg-white">
                  Open seller 
                </Link>
              )}
            </div>
          </div>

          {/* right: how-it-works card (visitors + buyers, desktop) */}
          {canOrder && (
            <div className="hidden md:col-span-2 md:block">
              <div className="ml-auto max-w-sm rounded-2xl border border-white/60 bg-white/85 p-6 shadow-xl backdrop-blur">
                <p className="text-sm font-semibold uppercase tracking-wide text-primary">Have a product photo?</p>
                <h2 className="mt-1 text-xl font-bold text-gray-800">Order in 3 easy steps</h2>
                <ol className="mt-4 space-y-3">
                  {steps.map((s) => (
                    <li key={s.n} className="flex gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                        {s.n}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{s.title}</p>
                        <p className="text-xs text-gray-500">{s.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <Link
                  to="/scan-product"
                  className="mt-5 block rounded-md bg-primary py-2.5 text-center text-sm font-semibold text-white transition hover:bg-primary-dark"
                >
                  Scan now
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================= TRUST STRIP ================= */}
      <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-sky-100 bg-white p-3 shadow-lg sm:p-4 lg:grid-cols-4">
          {trust.map((t) => (
            <div key={t.title} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-primary-soft sm:p-3">
              <span className="text-2xl sm:text-3xl">{t.icon}</span>
              <div>
                <p className="text-sm font-semibold text-gray-800">{t.title}</p>
                <p className="hidden text-xs text-gray-500 sm:block">{t.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="page">
        <Reveal>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800 sm:text-2xl">Shop by category</h2>
            <div className="hidden gap-2 md:flex">
              <button onClick={() => scrollCats(-1)} aria-label="Scroll left" className="h-9 w-9 rounded-full border border-sky-200 text-primary hover:bg-primary-soft">
                ‹
              </button>
              <button onClick={() => scrollCats(1)} aria-label="Scroll right" className="h-9 w-9 rounded-full border border-sky-200 text-primary hover:bg-primary-soft">
                ›
              </button>
            </div>
          </div>

          <div
            ref={catRow}
            className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((c) => (
              <Link
                key={c._id}
                to={`/products?category=${c._id}`}
                className="card group flex w-36 shrink-0 flex-col items-center gap-2 p-4 text-center transition hover:-translate-y-1 hover:border-primary hover:shadow-md sm:w-44"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-3xl transition group-hover:scale-110 group-hover:bg-primary-light">
                  {iconFor(c.name)}
                </span>
                <span className="text-sm font-medium text-gray-700">{c.name}</span>
              </Link>
            ))}
            {!categories.length && <p className="text-sm text-gray-400">Categories will appear here.</p>}
          </div>
        </Reveal>
      </section>

      {/* ================= PRODUCTS ================= */}
      <section className="page pt-0 sm:pt-0">
        <Reveal>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-gray-800 sm:text-2xl">Latest products</h2>
            <Link to="/products" className="text-sm font-medium text-primary hover:underline">
              View all →
            </Link>
          </div>

          {/* category tabs filter the list below */}
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button className={tab(!activeCat)} onClick={() => setActiveCat("")}>
              All
            </button>
            {categories.map((c) => (
              <button key={c._id} className={tab(activeCat === c._id)} onClick={() => setActiveCat(c._id)}>
                {c.name}
              </button>
            ))}
          </div>

          {loadingProducts ? <ProductSkeleton /> : <ProductList products={products} />}
        </Reveal>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="bg-primary-soft">
        <div className="page">
          <Reveal>
            <h2 className="mb-6 text-center text-xl font-bold text-gray-800 sm:text-2xl">How Madipro works</h2>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 120}>
                <div className="card h-full p-6 text-center transition hover:-translate-y-1 hover:shadow-md">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">
                    {s.n}
                  </span>
                  <h3 className="mt-3 font-semibold text-gray-800">{s.title}</h3>
                  <p className="mt-1 text-sm text-gray-500">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= AI SCAN BANNER ================= */}
      {canOrder && (
        <section className="page">
          <Reveal>
            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-primary to-sky-400 p-6 text-center text-white shadow-lg sm:flex-row sm:p-10 sm:text-left">
              <div>
                <h2 className="text-xl font-bold sm:text-2xl">Not sure what a product is?</h2>
                <p className="mt-1 text-sky-50">Take a photo and our AI will explain it and find it in our store.</p>
              </div>
              <Link
                to="/scan-product"
                className="shrink-0 rounded-md bg-white px-6 py-3 font-semibold text-primary-dark shadow transition hover:scale-105"
              >
                Scan a product
              </Link>
            </div>
          </Reveal>
        </section>
      )}
    </div>
  );
}