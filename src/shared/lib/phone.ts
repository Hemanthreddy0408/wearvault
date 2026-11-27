/**
 * Indian mobile numbers: 10 digits starting 6-9, optionally prefixed by +91, 91 or 0.
 * Returns the bare 10-digit number, or null when invalid.
 */
export function normalizeIndianMobile(input: string): string | null {
  const cleaned = input.replace(/[\s\-().]/g, "");
  const match = cleaned.match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  if (!match) return null;
  const ten = match[1];
  if (/^(\d)\1{9}$/.test(ten)) return null; // 9999999999 etc.
  return ten;
}

export const toE164 = (tenDigits: string) => `+91${tenDigits}`;

/** "+918074179519" -> "+91 80741 79519" */
export function formatIndianPhone(e164: string): string {
  const d = e164.replace(/\D/g, "").replace(/^91/, "");
  return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : e164;
}
