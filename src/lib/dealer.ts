import { formatIndianPhone } from "./phone";

export interface DealerContact {
  email: string;
  phone: string; // E.164
  phoneDisplay: string;
}

/** Server-only: reads env. Never import from a client component. */
export function getDealer(): DealerContact {
  const email = process.env.DEALER_EMAIL || "wearvaultclothing@gmail.com";
  const phone = process.env.DEALER_PHONE || "+918328541455";
  return { email, phone, phoneDisplay: formatIndianPhone(phone) };
}

export function whatsappUrl(phone: string, message: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
