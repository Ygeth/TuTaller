// lib/email/new-booking-notification.ts
import { getResendClient, getTenantFromEmail } from './resend';
import { generateEmailTemplate, formatDateTime, formatCurrency, TenantEmailData } from './templates';
import type { AppointmentEmailData } from './booking-confirmation';

export async function sendNewBookingNotificationEmail(
  tenant: TenantEmailData,
  appointment: AppointmentEmailData,
  customerEmail: string,
  customerName: string,
  notificationEmails: string[]
) {
  try {
    const resend = getResendClient();
    const fromEmail = getTenantFromEmail(tenant.slug);

    if (!notificationEmails || notificationEmails.length === 0) {
      console.log('No notification emails configured for tenant', tenant.slug);
      return { success: true, skipped: true };
    }

    // Generate items list HTML
    const itemsHtml = appointment.items
      .map(
        (item) => `
        <tr>
          <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6;">
            <span style="font-weight: 500; color: #1f2937;">${item.title}</span>
            ${item.quantity > 1 ? `<span style="color: #6b7280; font-size: 14px;"> x${item.quantity}</span>` : ''}
          </td>
          <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; text-align: right; color: #6b7280;">
            ${formatCurrency(item.unit_price * item.quantity)}
          </td>
        </tr>
      `
      )
      .join('');

    const content = `
      <h2 style="margin: 0 0 16px 0; font-size: 20px; color: #1f2937;">🔔 Nueva reserva recibida</h2>
      <p style="margin: 0 0 24px 0; font-size: 15px; color: #4b5563; line-height: 1.6;">
        Has recibido una nueva reserva en <strong>${tenant.name}</strong>. Aquí están los detalles:
      </p>

      <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #6b7280; font-size: 14px; width: 120px;">👤 Cliente</td>
            <td style="padding: 8px 0; color: #1f2937; font-weight: 500;">${customerName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">✉️ Email</td>
            <td style="padding: 8px 0; color: #1f2937; font-weight: 500;">${customerEmail}</td>
          </tr>
          ${appointment.guest_phone ? `
          <tr>
            <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">📞 Teléfono</td>
            <td style="padding: 8px 0; color: #1f2937; font-weight: 500;">${appointment.guest_phone}</td>
          </tr>
          ` : ''}
          <tr>
            <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">📅 Fecha y hora</td>
            <td style="padding: 8px 0; color: #1f2937; font-weight: 500;">${formatDateTime(appointment.date_time)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">🔢 Franja</td>
            <td style="padding: 8px 0; color: #1f2937; font-weight: 500;">${appointment.slot}</td>
          </tr>
          ${appointment.car_info ? `
          <tr>
            <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">🚗 Vehículo</td>
            <td style="padding: 8px 0; color: #1f2937; font-weight: 500;">${appointment.car_info}</td>
          </tr>
          ` : ''}
        </table>
      </div>

      <h3 style="margin: 0 0 12px 0; font-size: 16px; color: #1f2937;">Servicios reservados</h3>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
        ${itemsHtml}
        ${appointment.cart_total ? `
        <tr>
          <td style="padding: 12px 0; font-weight: 600; color: #1f2937;">Total</td>
          <td style="padding: 12px 0; text-align: right; font-weight: 600; color: #1f2937; font-size: 18px;">
            ${formatCurrency(appointment.cart_total)}
          </td>
        </tr>
        ` : ''}
      </table>

      ${appointment.payment_method ? `
      <div style="background-color: #eff6ff; padding: 16px; border-radius: 8px; margin-bottom: 24px; border-left: 4px solid #3b82f6;">
        <p style="margin: 0; font-size: 14px; color: #1e40af;">
          <strong>Método de pago:</strong> ${appointment.payment_method === 'cash' ? 'Efectivo' : 'Online'}
        </p>
      </div>
      ` : ''}

      ${appointment.notes ? `
      <div style="background-color: #fef3c7; padding: 16px; border-radius: 8px; margin-bottom: 24px; border-left: 4px solid #f59e0b;">
        <p style="margin: 0; font-size: 14px; color: #92400e;">
          <strong>Notas del cliente:</strong> ${appointment.notes}
        </p>
      </div>
      ` : ''}

      <div style="background-color: #ecfdf5; padding: 16px; border-radius: 8px; margin-bottom: 24px; border-left: 4px solid #10b981;">
        <p style="margin: 0; font-size: 14px; color: #065f46;">
          <strong>ID de reserva:</strong> ${appointment.id}
        </p>
      </div>

      <p style="margin: 0; font-size: 15px; color: #4b5563; line-height: 1.6;">
        Recuerda confirmar la disponibilidad y contactar al cliente si es necesario.
      </p>
    `;

    const html = generateEmailTemplate({
      tenant,
      subject: 'Nueva reserva recibida',
      previewText: `Nueva reserva de ${customerName} para el ${formatDateTime(appointment.date_time)}`,
      content,
      footerText: 'ID de reserva: ' + appointment.id,
    });

    // Send to all notification emails
    const sendPromises = notificationEmails.map((email) =>
      resend.emails.send({
        from: fromEmail,
        to: email,
        subject: `Nueva reserva recibida - ${tenant.name}`,
        html,
      })
    );

    await Promise.all(sendPromises);

    console.log(
      `New booking notification emails sent to ${notificationEmails.join(', ')} for appointment ${appointment.id}`
    );
    return { success: true };
  } catch (error) {
    console.error('Error sending new booking notification email:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}
