import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Mail, Phone, Sparkles, X } from "lucide-react";
import PhoneInput from "./PhoneInput";
import { splitInternationalPhone } from "../lib/phone";
import { contactFields, normalizeField, validateContact, validateField } from "../lib/contact";

const QUICK_TOPICS = [
  "Interested in WhatsApp + Voice AI Receptionist for my business.",
  "Need a multilingual (English & Tamil) AI receptionist setup.",
  "Want a live demo customized for our clinic / service business.",
];

export default function DemoContactModal({ open, onClose, initialTopic = "" }) {
  const formRef = useRef(null);
  const submitting = useRef(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [messageValue, setMessageValue] = useState(initialTopic);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (open && initialTopic && !messageValue) {
      setMessageValue(initialTopic);
    }
  }, [open, initialTopic, messageValue]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSuccess(false);
    setSubmitError("");
    setTouched((prev) => ({ ...prev, [name]: true }));
    if (name === "message") setMessageValue(value);
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleBlur = (e) => {
    const normalized = normalizeField(e.target.name, e.target.value);
    e.target.value = normalized;
    handleInputChange(e);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting.current || !formRef.current) return;

    setSuccess(false);
    setSubmitError("");

    const data = new FormData(formRef.current);
    const internationalPhone = splitInternationalPhone(data.get("phone_no"));
    if (internationalPhone) {
      data.set("country_code", internationalPhone.countryCode);
      data.set("phone_no", internationalPhone.number);
    }

    const values = Object.fromEntries(
      contactFields.map((name) => {
        const value = normalizeField(name, data.get(name));
        const el = formRef.current.elements.namedItem(name);
        if (el) el.value = value;
        return [name, value];
      })
    );

    setMessageValue(values.message);
    const newErrors = validateContact(values);
    setErrors(newErrors);
    setTouched(Object.fromEntries(contactFields.map((name) => [name, true])));

    if (Object.keys(newErrors).length) {
      const firstKey = Object.keys(newErrors)[0];
      formRef.current.elements.namedItem(firstKey)?.focus();
      return;
    }

    submitting.current = true;
    setLoading(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) {
        throw new Error("Unable to send your message. Please try again shortly.");
      }
      setSuccess(true);
      formRef.current.reset();
      setErrors({});
      setTouched({});
      setMessageValue("");
    } catch {
      setSubmitError("Unable to send your request right now. Please try again or email revateai.org@gmail.com.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  const fieldClass = (name) => {
    const base =
      "contact-input w-full min-w-0 rounded-lg border bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 outline-none transition-colors";
    return errors[name] && touched[name]
      ? `${base} border-red-500 focus:border-red-500`
      : `${base} border-white/15 focus:border-blue-500`;
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-contact-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-blue-400/20 bg-[#070d1b] text-white shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-blue-500/20 blur-3xl"
        />

        <div className="relative flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-400">
              <Sparkles size={13} /> Custom Setup Request
            </p>
            <h2 id="demo-contact-title" className="mt-1 text-xl font-semibold tracking-tight text-white">
              Get this AI Receptionist for your business
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact popup"
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-white/15 bg-white/5 text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="relative max-h-[82dvh] overflow-y-auto px-6 py-5">
          {success ? (
            <div className="py-8 text-left" role="status" aria-live="polite">
              <span className="mb-5 grid size-12 place-items-center rounded-full border border-blue-400/30 bg-blue-500/15 text-blue-400">
                <Check size={24} />
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-400">
                Request received
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-white">
                Thanks! We&apos;ll reach out shortly.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">
                Your contact details and message have been sent to the Revate AI team.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setSuccess(false)}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                >
                  Send another
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
                >
                  Back to demo
                </button>
              </div>
            </div>
          ) : (
            <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="modal-from_name" className="mb-1.5 block text-xs font-medium text-white/80">
                    First name <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="modal-from_name"
                    name="from_name"
                    type="text"
                    placeholder="Ananya"
                    autoComplete="given-name"
                    maxLength={80}
                    required
                    disabled={loading}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={fieldClass("from_name")}
                  />
                  {errors.from_name && touched.from_name && (
                    <p className="mt-1 text-xs text-red-400">{errors.from_name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="modal-last_name" className="mb-1.5 block text-xs font-medium text-white/80">
                    Last name <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="modal-last_name"
                    name="last_name"
                    type="text"
                    placeholder="Sharma"
                    autoComplete="family-name"
                    maxLength={80}
                    required
                    disabled={loading}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={fieldClass("last_name")}
                  />
                  {errors.last_name && touched.last_name && (
                    <p className="mt-1 text-xs text-red-400">{errors.last_name}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="modal-email_id" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-white/80">
                  <Mail size={13} className="text-blue-400" /> Email address <span className="text-red-400">*</span>
                </label>
                <input
                  id="modal-email_id"
                  name="email_id"
                  type="email"
                  placeholder="you@business.com"
                  autoComplete="email"
                  maxLength={254}
                  required
                  disabled={loading}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={fieldClass("email_id")}
                />
                {errors.email_id && touched.email_id && (
                  <p className="mt-1 text-xs text-red-400">{errors.email_id}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-phone_no" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-white/80">
                  <Phone size={13} className="text-blue-400" /> Mobile number <span className="text-red-400">*</span>
                </label>
                <PhoneInput
                  disabled={loading}
                  errors={errors}
                  touched={touched}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                />
                {errors.country_code && touched.country_code && (
                  <p className="mt-1 text-xs text-red-400">{errors.country_code}</p>
                )}
                {errors.phone_no && touched.phone_no && (
                  <p className="mt-1 text-xs text-red-400">{errors.phone_no}</p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="modal-message" className="block text-xs font-medium text-white/80">
                    Message <span className="text-red-400">*</span>
                  </label>
                  <span className="text-[11px] text-white/45">{messageValue.length}/1000</span>
                </div>

                <div className="mb-2 flex flex-wrap gap-1.5">
                  {QUICK_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        setMessageValue(topic);
                        setTouched((prev) => ({ ...prev, message: true }));
                        setErrors((prev) => ({ ...prev, message: validateField("message", topic) }));
                      }}
                      className="cursor-pointer rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] text-white/75 transition-colors hover:border-blue-400/50 hover:text-white"
                    >
                      {topic.slice(0, 38)}…
                    </button>
                  ))}
                </div>

                <textarea
                  id="modal-message"
                  name="message"
                  rows={3}
                  required
                  disabled={loading}
                  value={messageValue}
                  placeholder="Tell us about your business, call volume, or WhatsApp booking flow..."
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={`${fieldClass("message")} resize-none`}
                />
                {errors.message && touched.message && (
                  <p className="mt-1 text-xs text-red-400">{errors.message}</p>
                )}
              </div>

              {submitError && (
                <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-blue-400 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(59,130,246,0.75)] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Sending..." : "Send Enquiry"}
                {!loading && <ArrowUpRight size={16} />}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
