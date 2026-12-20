import { Link } from "react-router-dom";

const values = [
  {
    icon: "✅",
    title: "Genuine medicines",
    text: "Every product on Madipro is listed by a seller who has been verified by our team.",
  },
  {
    icon: "📷",
    title: "AI product scan",
    text: "Take a photo of any product and our AI explains what it is and why it is used, then shows it if we sell it.",
  },
  {
    icon: "🚚",
    title: "Reliable & quick",
    text: "We focus on getting your healthcare essentials to you quickly and dependably.",
  },
  {
    icon: "🤝",
    title: "Trusted community",
    text: "Accounts that break our rules can be banned, which keeps the marketplace safe for everyone.",
  },
];

const roles = [
  {
    icon: "🛒",
    title: "For buyers",
    points: [
      "Search and browse medicines and health products",
      "Save favourites to your wishlist",
      "Scan a product photo to learn what it is and find it in our store",
    ],
  },
  {
    icon: "🏪",
    title: "For sellers",
    points: [
      "Accounts are created and approved by our admin team",
      "Add products with images, price and description",
      "Manage your own stock and listings",
    ],
  },
  {
    icon: "🛡️",
    title: "Our admin team",
    points: [
      "Verify sellers before they start selling",
      "Ban or remove accounts that break the rules",
    ],
  },
];

export default function About() {
  return (
    <div>
      {/* ---------- top banner ---------- */}
      <section className="bg-gradient-to-br from-primary-light via-white to-primary-soft">
        <div className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 sm:py-16">
          <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-dark shadow-sm">
            About us
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-gray-800 sm:text-4xl lg:text-5xl">
            About <span className="text-primary">Madipro</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-gray-600 sm:text-lg">
            Madipro is an online pharmacy platform delivering medicines and healthcare products reliably and
            quickly.
          </p>
        </div>
      </section>

      {/* ---------- mission ---------- */}
      <section className="page">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">Our mission</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-800 sm:text-3xl">
              Making healthcare easy to reach
            </h2>
            <p className="mt-3 text-gray-600">
              Getting the right medicine should not be a struggle. Madipro brings medicines, health supplements
              and everyday healthcare products together in one place, so you can search, compare and order from
              the comfort of your home.
            </p>
            <p className="mt-3 text-gray-600">
              We work with verified sellers because your health
              comes first.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="rounded-md bg-primary px-5 py-2.5 font-medium text-white hover:bg-primary-dark"
              >
                Browse products
              </Link>
              <Link
                to="/contact"
                className="rounded-md border border-primary px-5 py-2.5 font-medium text-primary hover:bg-primary-soft"
              >
                Contact us
              </Link>
            </div>
          </div>

          {/* simple brand card */}
          <div className="flex justify-center">
            <div className="w-full max-w-sm rounded-3xl border border-sky-100 bg-primary-soft p-8 text-center shadow-sm">
              <svg viewBox="0 0 64 64" className="mx-auto h-24 w-24 text-primary" aria-hidden="true">
                <rect width="64" height="64" rx="14" fill="currentColor" />
                <path d="M26 14h12v12h12v12H38v12H26V38H14V26h12z" fill="#fff" />
              </svg>
              <p className="mt-4 text-xl font-bold text-gray-800">
                Madi<span className="text-primary">Pro</span>
              </p>
              <p className="text-sm text-gray-500">Your Health · Our Priority</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- values ---------- */}
      <section className="bg-primary-soft">
        <div className="page">
          <h2 className="mb-6 text-center text-2xl font-bold text-gray-800">What we stand for</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div
                key={v.title}
                className="card p-5 text-center transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-3xl">
                  {v.icon}
                </span>
                <h3 className="mt-3 font-semibold text-gray-800">{v.title}</h3>
                <p className="mt-1 text-sm text-gray-500">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- how the platform works ---------- */}
      <section className="page">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-gray-800">How Madipro works</h2>
          <p className="mt-1 text-sm text-gray-500">Three groups of people keep the platform running smoothly.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {roles.map((r) => (
            <div key={r.title} className="card h-full p-6">
              <span className="text-3xl">{r.icon}</span>
              <h3 className="mt-2 text-lg font-semibold text-gray-800">{r.title}</h3>
              <ul className="mt-3 space-y-2 text-sm text-gray-600">
                {r.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className="mt-0.5 text-primary">✓</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- safety note + CTA ---------- */}
      <section className="page pt-0 sm:pt-0">
        <div className="rounded-2xl bg-gradient-to-r from-primary to-sky-400 p-6 text-center text-white shadow-lg sm:p-10">
          <h2 className="text-xl font-bold sm:text-2xl">Have a question? We're here to help.</h2>
          <p className="mx-auto mt-2 max-w-xl text-sky-50">
            Reach out to our team any time, and we'll get back to you as soon as we can.
          </p>
          <Link
            to="/contact"
            className="mt-5 inline-block rounded-md bg-white px-6 py-3 font-semibold text-primary-dark shadow transition hover:scale-105"
          >
            Get in touch
          </Link>
        </div>

        <p className="mt-6 rounded-lg bg-primary-soft p-4 text-center text-xs text-gray-500">
          Madipro is an online marketplace. Always follow your doctor's advice, and consult a qualified
          healthcare professional before taking any medicine.
        </p>
      </section>
    </div>
  );
}