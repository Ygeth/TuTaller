// lib/email/templates.ts
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export interface TenantEmailData {
  name: string;
  slug: string;
  logo_url?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  province?: string | null;
}

export interface EmailTemplateProps {
  tenant: TenantEmailData;
  subject: string;
  previewText: string;
  content: string;
  footerText?: string;
}

export function generateEmailTemplate({
  tenant,
  subject,
  previewText,
  content,
  footerText = 'Si no solicitaste este email, puedes ignorarlo.',
}: EmailTemplateProps): string {
  const logoHtml = tenant.logo_url
    ? `<img src="${tenant.logo_url}" alt="${tenant.name}" style="max-height: 48px; max-width: 200px; margin: 0 auto; display: block;" />`
    : `<h1 style="margin: 0; font-size: 24px; font-weight: bold; color: #1f2937;">${tenant.name}</h1>`;

  const contactInfo = `
    ${tenant.phone ? `<p style="margin: 4px 0; font-size: 14px; color: #6b7280;">📞 ${tenant.phone}</p>` : ''}
    ${tenant.email ? `<p style="margin: 4px 0; font-size: 14px; color: #6b7280;">✉️ ${tenant.email}</p>` : ''}
    ${tenant.address ? `<p style="margin: 4px 0; font-size: 14px; color: #6b7280;">📍 ${tenant.address}${tenant.city ? `, ${tenant.city}` : ''}${tenant.province ? ` (${tenant.province})` : ''}</p>` : ''}
  `;

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif; background-color: #f3f4f6;">
  <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <!-- Header -->
    <div style="background-color: white; padding: 24px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); margin-bottom: 16px; text-align: center;">
      ${logoHtml}
    </div>

    <!-- Content -->
    <div style="background-color: white; padding: 32px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); margin-bottom: 16px;">
      ${content}
    </div>

    <!-- Footer -->
    <div style="background-color: white; padding: 24px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); text-align: center;">
      <p style="margin: 0 0 16px 0; font-size: 14px; color: #374151; font-weight: 600;">${tenant.name}</p>
      ${contactInfo}
      <hr style="margin: 16px 0; border: none; border-top: 1px solid #e5e7eb;" />
      <p style="margin: 0; font-size: 12px; color: #9ca3af;">${footerText}</p>
    </div>
  </div>
</body>
</html>
  `;
}

export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return format(date, "EEEE, d 'de' MMMM 'de' yyyy 'a las' HH:mm", { locale: es });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}
