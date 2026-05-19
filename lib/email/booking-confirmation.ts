// lib/email/booking-confirmation.ts
import { getResendClient, getTenantFromEmail } from './resend';
import { generateEmailTemplate, formatDateTime, formatCurrency, TenantEmailData } from './templates';

export interface AppointmentEmailData {
  id: string;
  date_time: string;
  slot: string;
  car_info: string | null;
  guest_name: string | null;
  guest_email: string | null;
  guest_phone: string | null;
  cart_total: number | null;
  payment_method: 'cash' | 'online' | null;
  notes: string | null;
  items: Array<{
    title: string;
    quantity: number;
    unit_price: number;
  }>;
}

export async function sendBookingConfirmationEmail(
  tenant: TenantEmailData,
  appointment: AppointmentEmailData,
  customerEmail: string,
  customerName: string
) {
  try {
    const resend = getResendClient();
    const fromEmail = getTenantFromEmail(tenant.slug);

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
      <h2 style="margin: 0 0 16px 0; font-size: 20px; color: #1f2937;">✅ Tu reserva ha sido confirmada</h2>
      <p style="margin: 0 0 24px 0; font-size: 15px; color: #4b5563; line-height: 1.6;">
        Hola ${customerName},<br />
        Tu cita en <strong>${tenant.name}</strong> ha sido confirmada con éxito. Aquí están los detalles:
      </p>

      <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #6b7280; font-size: 14px; width: 120px;">📅 Fecha y hora</td>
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
          ${appointment.payment_method === 'cash' ? '<br />Pagarás en el taller el día de la cita.' : ''}
        </p>
      </div>
      ` : ''}

      ${appointment.notes ? `
      <div style="background-color: #fef3c7; padding: 16px; border-radius: 8px; margin-bottom: 24px; border-left: 4px solid #f59e0b;">
        <p style="margin: 0; font-size: 14px; color: #92400e;">
          <strong>Notas:</strong> ${appointment.notes}
        </p>
      </div>
      ` : ''}

      <p style="margin: 0 0 16px 0; font-size: 15px; color: #4b5563; line-height: 1.6;">
        Si necesitas modificar o cancelar tu cita, por favor contacta con el taller directamente.
      </p>

      <p style="margin: 0; font-size: 15px; color: #4b5563; line-height: 1.6;">
        ¡Gracias por confiar en ${tenant.name}!
      </p>
    `;

    const html = generateEmailTemplate({
      tenant,
      subject: 'Tu reserva ha sido confirmada',
      previewText: `Reserva confirmada en ${tenant.name} para el ${formatDateTime(appointment.date_time)}`,
      content,
      footerText: 'ID de reserva: ' + appointment.id,
    });

    await resend.emails.send({
      from: fromEmail,
      to: customerEmail,
      subject: `Tu reserva ha sido confirmada - ${tenant.name}`,
      html,
    });

    console.log(`Booking confirmation email sent to ${customerEmail} for appointment ${appointment.id}`);
    return { success: true };
  } catch (error) {
    console.error('Error sending booking confirmation email:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}
