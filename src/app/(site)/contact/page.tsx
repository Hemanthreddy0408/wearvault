export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { store } from "@/config/store";
import { getDealer, whatsappUrl } from "@/lib/dealer";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const d = getDealer();
  const rows = [
    { Icon: Phone, label: "Call the dealer", value: d.phoneDisplay, href: `tel:${d.phone}` },
    { Icon: MessageCircle, label: "WhatsApp", value: "Start a chat", href: whatsappUrl(d.phone, `Hello ${store.name}, I would like to know more about your collection.`), external: true },
    { Icon: Mail, label: "Email", value: d.email, href: `mailto:${d.email}` },
    ...(store.social.instagram
      ? [
          {
            Icon: Instagram,
            label: "Instagram",
            value: "@wear_vault._",
            href: store.social.instagram,
            external: true,
          },
        ]
      : []),
  ];
  return (
    <div className="container-page py-12 sm:py-16">
      <h1 className="text-6xl sm:text-7xl">Contact</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">The quickest way to reach us is to tap Interested on a piece you like. You can also contact us or check out our updates on Instagram.</p>
      <ul className="mt-12 grid max-w-4xl gap-px border border-sand-200 bg-sand-200 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map(({ Icon, label, value, href, external }) => (
          <li key={label} className="bg-paper">
            <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="block h-full p-7 transition-colors hover:bg-sand-100">
              <Icon size={26} className="text-accent" />
              <p className="mt-6 text-sm text-muted">{label}</p>
              <p className="mt-1 break-words text-lg font-semibold">{value}</p>
            </a>
          </li>
        ))}
      </ul>
      {store.address && <p className="mt-8 flex max-w-4xl gap-3 text-lg"><MapPin className="mt-1 shrink-0 text-accent" size={20} />{store.address}</p>}
    </div>
  );
}
