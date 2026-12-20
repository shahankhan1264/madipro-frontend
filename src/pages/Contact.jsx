import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { sendContactApi, startConversationApi } from "../services/api";
import Button from "../components/common/Button";
import Field from "../components/common/Field";

// edit these with your real details
const SUPPORT_EMAIL = "support@madipro.com";
const HOURS = "Mon – Sat, 9:00 AM – 9:00 PM";

const topics = [
  "General question",
  "Order help",
  "Seller / account",
  "Report a problem",
  "Other",
];

const faqs = [
  {
    q: "How do I scan a product?",
    a: "Log in with your buyer account and open “Scan Product” from the menu. Take a photo or upload one and our AI will tell you what the product is, why it is used, and show it if we sell it.",
  },
  {
    q: "Which products are marked Rx?",
    a: "Products marked “Rx” are normally taken on a doctor's advice. Please check with your doctor or pharmacist.",
  },
  {
    q: "How can I become a seller?",
    a: "Seller accounts are created by our admin team after verification. Send us a message with your store details and we will get in touch.",
  },
  {
    q: "My account was banned. What now?",
    a: "Write to us using the form with your registered email and we will look into it.",
  },
];

const MAX = 2000;

export default function Contact() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const viaChat = !!user && user.role !== "admin"; // chat messages are limited to 1000 characters
  const limit = viaChat ? 900 : MAX;
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: topics[0],
    message: "",
    website: "", // honeypot: must stay empty
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  // pre-fill for logged-in users (the profile loads a moment after the page)
  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name || "", email: f.email || user.email || "" }));
  }, [user]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 10) return toast.error("Please write at least 10 characters");
    setSending(true);
    try {
      // logged-in buyers and sellers talk to the admin in the in-app chat, so the admin can reply there
      if (user && user.role !== "admin") {
        const text = `[${form.subject}] ${form.message.trim()}`.slice(0, 1000);
        const res = await startConversationApi({ toAdmin: true, text });
        navigate(`/messages?c=${res.data.conversationId}`);
        return;
      }
      await sendContactApi(form);
      setSent(true);
      setForm((f) => ({ ...f, phone: "", subject: topics[0], message: "" }));
    } catch (err) {
      const status = err.response?.status || 0;
      // If the chat itself is unavailable (route missing on an old server, server error, no admin account yet,
      // network problem), send the same message through the contact form so it still reaches the admin.
      const chatUnavailable = user && user.role !== "admin" && (status === 0 || status === 404 || status >= 500);
      if (chatUnavailable) {
        try {
          await sendContactApi(form);
          setSent(true);
          setForm((f) => ({ ...f, phone: "", subject: topics[0], message: "" }));
          toast.info("Your message was sent to the admin. The reply will come to your email.");
          return;
        } catch (err2) {
          toast.error(err2.response?.data?.message || "Could not send your message. Please try again.");
          return;
        }
      }
      toast.error(err.response?.data?.message || "Could not send your message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      {/* banner */}
      <section className="bg-gradient-to-br from-primary-light via-white to-primary-soft">
        <div className="mx-auto max-w-5xl px-4 py-10 text-center sm:px-6 sm:py-14">
          <h1 className="text-3xl font-extrabold text-gray-800 sm:text-4xl">
            Contact <span className="text-primary">us</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-gray-600">
            Questions about an order, a product or your account? Send us a message and we will reply{user && user.role !== "admin" ? " in your Messages" : " by email"}.
          </p>
        </div>
      </section>

      <section className="page">
        <div className="grid gap-6 lg:grid-cols-5">
          {/* left: contact details */}
          <div className="space-y-4 lg:col-span-2">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-2xl">
                ✉️
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Email us</p>
                <p className="break-words font-medium text-primary-dark">{SUPPORT_EMAIL}</p>
              </div>
            </a>

            <div className="card flex items-center gap-4 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-2xl">
                🕘
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Support hours</p>
                <p className="font-medium text-gray-700">{HOURS}</p>
              </div>
            </div>

            <p className="rounded-xl bg-primary-soft p-4 text-sm text-gray-600">
              For a medical emergency, please contact a doctor or your nearest hospital. We cannot give medical
              advice through this form.
            </p>
          </div>

          {/* right: form */}
          <div className="lg:col-span-3">
            {user?.role === "admin" ? (
              <div className="card p-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-3xl">
                  📥
                </div>
                <h2 className="mt-4 text-xl font-bold text-gray-800">You are the admin</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Chats from buyers and sellers are in Messages. Contact-form emails from visitors are in the Contact inbox.
                </p>
                <Link to="/messages" className="mt-5 mr-2 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark">
                  Open chats
                </Link>
                <Link to="/admin/messages" className="mt-5 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark">
                  Contact inbox
                </Link>
              </div>
            ) : sent ? (
              <div className="card p-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-3xl">
                  ✅
                </div>
                <h2 className="mt-4 text-xl font-bold text-gray-800">Message sent!</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Thank you for contacting us. We will reply to your email soon.
                </p>
                <Button onClick={() => setSent(false)} variant="outline" className="mt-5">
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} className="card space-y-4 p-5 sm:p-6">
                <h2 className="text-lg font-semibold text-gray-800">Send us a message</h2>

                {/* honeypot: hidden from people, bots fill it in */}
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={onChange}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Your name *">
                    <input className="input" name="name" value={form.name} onChange={onChange} maxLength={100} required />
                  </Field>
                  <Field label="Email *">
                    <input className="input" type="email" name="email" value={form.email} onChange={onChange} maxLength={150} required />
                  </Field>
                  <Field label="Phone (optional)">
                    <input className="input" type="tel" name="phone" value={form.phone} onChange={onChange} maxLength={20} />
                  </Field>
                  <Field label="Topic">
                    <select className="input" name="subject" value={form.subject} onChange={onChange}>
                      {topics.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field label="Message *">
                  <textarea
                    className="input"
                    rows={6}
                    name="message"
                    value={form.message}
                    onChange={onChange}
                    maxLength={limit}
                    placeholder="How can we help you?"
                    required
                  />
                  <span className="mt-1 block text-right text-xs text-gray-400">
                    {form.message.length}/{limit}
                  </span>
                </Field>

                <Button type="submit" disabled={sending} className="w-full sm:w-auto">
                  {sending ? "Sending..." : "Send message"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-primary-soft">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <h2 className="mb-5 text-center text-xl font-bold text-gray-800 sm:text-2xl">Quick answers</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="card group p-4 open:shadow-md">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-gray-800">
                  {f.q}
                  <span className="text-primary transition-transform group-open:rotate-45">＋</span>
                </summary>
                <p className="mt-2 text-sm text-gray-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}