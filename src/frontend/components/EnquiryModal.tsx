"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { CheckCircle2, Loader2, Mail, MessageCircle, Phone, X } from "lucide-react";
import { enquirySchema, fieldErrors } from "@/lib/validation";

export interface EnquiryProduct { id: string; name: string; image?: string }
interface Dealer { email: string; phone: string; phoneDisplay: string; whatsappUrl: string }
type Errors = Partial<Record<"customerName" | "customerMobile" | "consent" | "form", string>>;

export function EnquiryModal({ product, onClose }: { product: EnquiryProduct; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [dealer, setDealer] = useState<Dealer | null>(null);

  useEffect(() => {
    setMounted(true);
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return; // blocks double submits

    const input = { productId: product.id, customerName: name, customerMobile: mobile, consent, website };
    const parsed = enquirySchema.safeParse(input);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error) as Errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) });
      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && data.fields) setErrors(data.fields);
      else if (!res.ok) setErrors({ form: data.error ?? "Something went wrong. Please try again." });
      else setDealer(data.dealer); // only revealed after the server confirms the enquiry is saved
    } catch {
      setErrors({ form: "Could not reach the server. Check your connection and try again." });
    } finally {
      setSubmitting(false);
    }
  }

  const err = (k: keyof Errors) => errors[k];

  if (!mounted) return null;

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-lg bg-paper text-charcoal shadow-2xl border border-sand-300">
        <div className="max-h-[90vh] overflow-y-auto p-6 sm:p-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 p-2 text-muted hover:text-charcoal hover:bg-sand-200 transition-colors"
          >
            <X size={22} />
          </button>

          <div className="flex items-center gap-4 pr-8">
            {product.image && (
              <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-sand-100 border border-sand-200">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="80px"
                  unoptimized={product.image.endsWith(".svg") || product.image.startsWith("/uploads/")}
                  className="object-cover"
                />
              </div>
            )}
            <div>
              <h2 id="enquiry-title" className="text-3xl leading-tight font-display">{dealer ? "Enquiry received" : product.name}</h2>
              {dealer && <p className="mt-1 text-sm text-muted">{product.name}</p>}
            </div>
          </div>

          {dealer ? (
            <div className="mt-6" role="status">
              <p className="flex items-start gap-3 leading-relaxed">
                <CheckCircle2 className="mt-1 shrink-0 text-accent" size={22} />
                Thank you for your interest! Your enquiry has been submitted successfully. Our team will contact you soon, or you can reach out directly:
              </p>
              <ul className="mt-6 divide-y divide-sand-200 border-y border-sand-200">
                <li>
                  <a href={`mailto:${dealer.email}?subject=${encodeURIComponent(`Enquiry: ${product.name}`)}`} className="flex items-center gap-3 py-4 hover:text-accent">
                    <Mail size={20} />
                    <span>
                      <span className="block text-sm text-muted">Dealer email</span>
                      <span className="break-all font-semibold">{dealer.email}</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a href={`tel:${dealer.phone}`} className="flex items-center gap-3 py-4 hover:text-accent">
                    <Phone size={20} />
                    <span>
                      <span className="block text-sm text-muted">Dealer mobile</span>
                      <span className="font-semibold">{dealer.phoneDisplay}</span>
                    </span>
                  </a>
                </li>
              </ul>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a href={dealer.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-accent flex-1">
                  <MessageCircle size={18} />
                  Chat on WhatsApp
                </a>
                <button type="button" onClick={onClose} className="btn btn-line flex-1">
                  Keep browsing
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-6">
              <p className="mb-6 leading-relaxed text-muted">Interested in this item? Enter your name and mobile number, and our dealer will get back to you with details.</p>

              <div className="mb-5">
                <label htmlFor="customerName" className="mb-1.5 block text-sm font-semibold">Full name</label>
                <input
                  id="customerName"
                  name="customerName"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={!!err("customerName")}
                  className={`field ${err("customerName") ? "field-error" : ""}`}
                  placeholder="Your full name"
                  maxLength={80}
                />
                {err("customerName") && <p id="name-err" className="mt-1.5 text-sm text-danger">{err("customerName")}</p>}
              </div>

              <div className="mb-5">
                <label htmlFor="customerMobile" className="mb-1.5 block text-sm font-semibold">Mobile number</label>
                <div className="flex">
                  <span className="flex items-center border border-r-0 border-sand-300 bg-sand-100 px-3.5 font-semibold text-charcoal" aria-hidden="true">+91</span>
                  <input
                    id="customerMobile"
                    name="customerMobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/[^\d\s]/g, ""))}
                    aria-invalid={!!err("customerMobile")}
                    className={`field ${err("customerMobile") ? "field-error" : ""}`}
                    placeholder="98765 43210"
                    maxLength={14}
                  />
                </div>
                {err("customerMobile") ? <p id="mobile-err" className="mt-1.5 text-sm text-danger">{err("customerMobile")}</p> : <p id="mobile-hint" className="mt-1.5 text-sm text-muted">10-digit Indian mobile number</p>}
              </div>

              {/* Honeypot: real visitors never see or fill this */}
              <div aria-hidden="true" className="absolute -left-[9999px]">
                <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
              </div>

              <div className="mb-6">
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    aria-invalid={!!err("consent")}
                    className="mt-1 h-4 w-4 shrink-0 accent-accent"
                  />
                  <span>I agree to share my name and mobile number so the dealer can contact me about this item.</span>
                </label>
                {err("consent") && <p className="mt-1.5 text-sm text-danger">{err("consent")}</p>}
              </div>

              {err("form") && <p role="alert" className="mb-4 border-l-4 border-danger bg-danger/10 px-3 py-2.5 text-sm text-danger">{err("form")}</p>}

              <button type="submit" disabled={submitting} className="btn btn-dark w-full">
                {submitting ? (<><Loader2 size={18} className="animate-spin" />Submitting…</>) : "Submit Interest"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
