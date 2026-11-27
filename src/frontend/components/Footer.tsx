import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { navLinks, store } from "@/config/store";
import { getDealer } from "@/lib/dealer";

export function Footer() {
  const dealer = getDealer();
  const socials = [
    { href: store.social.instagram, label: "Instagram", Icon: Instagram },
    { href: store.social.facebook, label: "Facebook", Icon: Facebook },
    { href: store.social.youtube, label: "YouTube", Icon: Youtube },
  ].filter((s) => s.href);

  return (
    <footer className="mt-28 bg-charcoal text-sand-200">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-4xl text-paper">{store.name}</p>
          <p className="mt-4 max-w-sm leading-relaxed text-sand-300">
            Everyday and occasion clothing, chosen for fabric and fit. Tell us what you like and we will call you.
          </p>
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-4">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="block border border-sand-300/40 p-2.5 transition-colors hover:border-paper hover:text-paper">
                    <Icon size={18} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Footer" className="md:col-span-3">
          <p className="mb-4 font-semibold text-paper">Explore</p>
          <ul className="space-y-2.5">
            {navLinks.map((l) => (
              <li key={l.href}><Link href={l.href} className="transition-colors hover:text-paper">{l.label}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="mb-4 font-semibold text-paper">Contact the dealer</p>
          <ul className="space-y-3">
            <li className="flex gap-3"><Phone size={18} className="mt-0.5 shrink-0" /><a href={`tel:${dealer.phone}`} className="hover:text-paper">{dealer.phoneDisplay}</a></li>
            <li className="flex gap-3"><Mail size={18} className="mt-0.5 shrink-0" /><a href={`mailto:${dealer.email}`} className="break-all hover:text-paper">{dealer.email}</a></li>
            {store.address && <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0" /><span>{store.address}</span></li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-sand-300/20">
        <p className="container-page py-6 text-sm text-sand-300">© {new Date().getFullYear()} {store.name}. All rights reserved.</p>
      </div>
    </footer>
  );
}
