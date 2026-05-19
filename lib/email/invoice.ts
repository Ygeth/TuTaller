// lib/email/invoice.ts
import { getResendClient, getTenantFromEmail } from "./resend";
import { generateEmailTemplate, formatCurrency, TenantEmailData } from "./templates";

export interface SendInvoiceEmailParams {
  tenant: TenantEmailData;
  invoice: {
    id: string;
    invoice_number: string;
    issue_date: string;
    client_name: string;
    client_email: string;
    subtotal: number;
    tax_rate: number;
    tax_amount: number;
    total: number;
    status: string;
  };
  items: Array<{
    title: string;
    quantity: number;
    unit_price: number;
  }>;
  pdfUrl: string;
}

export async function sendInvoiceEmail(params: SendInvoiceEmailParams) {
  const resend = getResendClient();
  const { tenant, invoice, items, pdfUrl } = params;

  const itemsHtml = items
    .map(
      (item) => `
    <tr>
      <td style="padding: 8px 12px; border-bottom: 1px solid #f3f4f6; font-size: 14px; color: #374151;">
        ${item.title}
      </td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #f3f4f6; font-size: 14px; color: #374151; text-align: center;">
        ${item.quantity}
      </td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #f3f4f6; font-size: 14px; color: #374151; text-align: right;">
        ${formatCurrency(item.unit_price)}
      </td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #f3f4f6; font-size: 14px; font-weight: 600; color: #111827; text-align: right;">
        ${formatCurrency(item.quantity * item.unit_price)}
      </td>
    </tr>
  `
    )
    .join("");

  const content = `
    <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 700; color: #111827;">
      Factura ${invoice.invoice_number}
    </h2>
    <p style="margin: 0 0 24px 0; font-size: 14px; color: #6b7280;">
      Fecha de emisión: ${new Date(invoice.issue_date).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })}
    </p>

    <p style="margin: 0 0 8px 0; font-size: 14px; color: #6b7280;">Estimado/a <strong>${invoice.client_name}</strong>,</p>
    <p style="margin: 0 0 24px 0; font-size: 14px; color: #374151;">
      Adjuntamos la factura por los servicios realizados en <strong>${tenant.name}</strong>. Puede descargarla usando el botón a continuación.
    </p>

    <!-- Services table -->
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <thead>
        <tr style="background-color: #f9fafb;">
          <th style="padding: 10px 12px; text-align: left; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em;">Servicio</th>
          <th style="padding: 10px 12px; text-align: center; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em;">Cant.</th>
          <th style="padding: 10px 12px; text-align: right; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em;">Precio unit.</th>
          <th style="padding: 10px 12px; text-align: right; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>

    <!-- Totals -->
    <div style="background-color: #f9fafb; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
        <span style="font-size: 14px; color: #6b7280;">Subtotal</span>
        <span style="font-size: 14px; color: #374151;">${formatCurrency(invoice.subtotal)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
        <span style="font-size: 14px; color: #6b7280;">IVA (${invoice.tax_rate}%)</span>
        <span style="font-size: 14px; color: #374151;">${formatCurrency(invoice.tax_amount)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; border-top: 2px solid #e5e7eb; padding-top: 8px; margin-top: 8px;">
        <span style="font-size: 16px; font-weight: 700; color: #111827;">Total</span>
        <span style="font-size: 16px; font-weight: 700; color: #f97316;">${formatCurrency(invoice.total)}</span>
      </div>
    </div>

    <!-- CTA -->
    <div style="text-align: center; margin-bottom: 8px;">
      <a
        href="${pdfUrl}"
        style="display: inline-block; padding: 12px 28px; background-color: #f97316; color: white; text-decoration: none; border-radius: 8px; font-size: 14px; font-weight: 600;"
      >
        Descargar factura PDF
      </a>
    </div>
  `;

  const html = generateEmailTemplate({
    tenant,
    subject: `Factura ${invoice.invoice_number} — ${tenant.name}`,
    previewText: `Tu factura ${invoice.invoice_number} de ${tenant.name} está lista`,
    content,
    footerText: `Si tienes alguna pregunta sobre esta factura, no dudes en contactarnos.`,
  });

  const { data, error } = await resend.emails.send({
    from: getTenantFromEmail(tenant.slug),
    to: [invoice.client_email],
    subject: `Factura ${invoice.invoice_number} — ${tenant.name}`,
    html,
  });

  if (error) throw new Error("Error enviando email: " + error.message);

  return data;
}
