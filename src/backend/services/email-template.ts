import { escapeHtml, formatDateTimeIST } from "@/lib/utils";

export interface EnquiryPayload {
  enquiryId: string;
  customerName: string;
  customerMobile: string; // E.164
  productId: string | null;
  productName: string;
  productCategory: string;
  createdAt: Date;
}

export function renderEnquiryEmail(p: EnquiryPayload, storeName: string) {
  const when = formatDateTimeIST(p.createdAt);
  const subject = `New Customer Enquiry – ${p.productName}`;

  const text = `Hello,

You have received a new customer enquiry through your clothing store website.

Customer Details:
- Customer Name: ${p.customerName}
- Mobile Number: ${p.customerMobile}

Product Details:
- Product Name: ${p.productName}
- Product ID: ${p.productId ?? "n/a"}
- Product Category: ${p.productCategory}

Enquiry Information:
- Enquiry ID: ${p.enquiryId}
- Date and Time: ${when} (IST)

Please contact the customer regarding their interest in this product.

Thank you.`;

  const row = (label: string, value: string) =>
    `<tr><td style="padding:8px 0;color:#6E695F;width:150px;vertical-align:top">${label}</td><td style="padding:8px 0;color:#2B2C2F;font-weight:600">${escapeHtml(value)}</td></tr>`;
  const section = (title: string, rows: string) =>
    `<h2 style="font-family:Georgia,serif;font-size:18px;font-weight:normal;margin:28px 0 4px;color:#1E5B4B;border-bottom:1px solid #E2D9CA;padding-bottom:6px">${title}</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${rows}</table>`;

  const html = `<!doctype html><html><body style="margin:0;background:#EEE8DE;padding:24px 12px;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif">
<table role="presentation" align="center" width="100%" style="max-width:560px;background:#F7F4EE" cellpadding="0" cellspacing="0">
<tr><td style="background:#2B2C2F;padding:20px 28px;color:#F7F4EE;font-family:Georgia,serif;font-size:22px">${escapeHtml(storeName)}</td></tr>
<tr><td style="padding:28px">
<p style="margin:0 0 8px;font-size:15px;color:#2B2C2F">Hello,</p>
<p style="margin:0;font-size:15px;line-height:1.55;color:#2B2C2F">You have received a new customer enquiry through your clothing store website.</p>
${section("Customer Details", row("Customer Name", p.customerName) + row("Mobile Number", p.customerMobile))}
${section("Product Details", row("Product Name", p.productName) + row("Product ID", p.productId ?? "n/a") + row("Product Category", p.productCategory))}
${section("Enquiry Information", row("Enquiry ID", p.enquiryId) + row("Date and Time", `${when} (IST)`))}
<p style="margin:28px 0 20px;font-size:15px;line-height:1.55;color:#2B2C2F">Please contact the customer regarding their interest in this product.</p>
<a href="tel:${escapeHtml(p.customerMobile)}" style="display:inline-block;background:#1E5B4B;color:#fff;text-decoration:none;padding:12px 22px;font-size:14px;font-weight:600">Call ${escapeHtml(p.customerName)}</a>
<p style="margin:24px 0 0;font-size:15px;color:#2B2C2F">Thank you.</p>
</td></tr></table></body></html>`;

  return { subject, html, text };
}
