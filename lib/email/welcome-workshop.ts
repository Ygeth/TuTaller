// lib/email/welcome-workshop.ts
// Send welcome email to new workshops with onboarding guide

import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWelcomeEmail(tenantName: string, tenantEmail: string, tenantSlug: string) {
  const subject = "¡Bienvenido a TuTaller! 🚀";
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bienvenido a TuTaller</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { text-align: center; padding: 40px 0; border-bottom: 1px solid #e5e5e5; }
    .logo { font-size: 32px; font-weight: bold; color: #f97316; }
    .content { padding: 40px 0; }
    .section { margin-bottom: 30px; }
    .section-title { font-size: 20px; font-weight: bold; margin-bottom: 15px; color: #111; }
    .step { display: flex; align-items: flex-start; margin-bottom: 15px; }
    .step-number { background: #f97316; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; margin-right: 12px; flex-shrink: 0; }
    .cta-button { display: inline-block; background: #f97316; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
    .footer { text-align: center; padding: 20px; border-top: 1px solid #e5e5e5; color: #666; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">TuTaller</div>
    </div>
    
    <div class="content">
      <h1 style="font-size: 28px; margin-bottom: 20px;">¡Bienvenido a TuTaller! 🚀</h1>
      
      <p style="font-size: 16px; color: #555; margin-bottom: 30px;">
        Hola ${tenantName},
      </p>
      
      <p style="font-size: 16px; color: #555; margin-bottom: 30px;">
        ¡Enhorabuena! Tu taller ya está configurado en TuTaller. Estamos emocionados de tenerte con nosotros y ayudarte a digitalizar tu negocio.
      </p>
      
      <div class="section">
        <div class="section-title">📋 Tu guía de primeros pasos</div>
        
        <div class="step">
          <div class="step-number">1</div>
          <div>
            <strong>Completa tu perfil</strong>
            <p style="color: #666; margin: 5px 0 0 0;">Añade tu logo, fotos del taller y más detalles sobre tus servicios.</p>
          </div>
        </div>
        
        <div class="step">
          <div class="step-number">2</div>
          <div>
            <strong>Configura tu calendario</strong>
            <p style="color: #666; margin: 5px 0 0 0;">Define tus horarios de trabajo y días disponibles para recibir reservas.</p>
          </div>
        </div>
        
        <div class="step">
          <div class="step-number">3</div>
          <div>
            <strong>Añade más servicios</strong>
            <p style="color: #666; margin: 5px 0 0 0;">Crea tu catálogo completo de servicios con precios y duraciones.</p>
          </div>
        </div>
        
        <div class="step">
          <div class="step-number">4</div>
          <div>
            <strong>Comparte tu perfil</strong>
            <p style="color: #666; margin: 5px 0 0 0;">Comparte el enlace de tu perfil con tus clientes para empezar a recibir reservas.</p>
          </div>
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">🔗 Tu perfil público</div>
        <p style="color: #555; margin-bottom: 15px;">
          Los clientes pueden encontrar tu taller en: <br>
          <a href="https://tutaller.es/t/${tenantSlug}" style="color: #f97316; text-decoration: none;">https://tutaller.es/t/${tenantSlug}</a>
        </p>
      </div>
      
      <div class="section">
        <div class="section-title">💡 Tips para tener éxito</div>
        <ul style="color: #555; padding-left: 20px;">
          <li style="margin-bottom: 10px;">Mantén tu calendario actualizado para evitar conflictos</li>
          <li style="margin-bottom: 10px;">Responde rápidamente a las reservas nuevas</li>
          <li style="margin-bottom: 10px;">Añade fotos de alta calidad de tu taller</li>
          <li style="margin-bottom: 10px;">Solicita reseñas a tus clientes satisfechos</li>
        </ul>
      </div>
      
      <a href="https://tutaller.es/admin" class="cta-button">Ir a tu Panel de Control</a>
      
      <div class="section">
        <p style="color: #555; margin-bottom: 10px;">
          ¿Necesitas ayuda? Estamos aquí para ti:
        </p>
        <ul style="color: #555; padding-left: 20px;">
          <li style="margin-bottom: 5px;">📧 Email: soporte@tutaller.es</li>
          <li style="margin-bottom: 5px;">💬 Chat: Disponible en tu panel de control</li>
          <li>📚 Guías: <a href="https://tutaller.es/docs" style="color: #f97316; text-decoration: none;">Documentación completa</a></li>
        </ul>
      </div>
    </div>
    
    <div class="footer">
      <p>© 2026 TuTaller. Todos los derechos reservados.</p>
      <p style="margin-top: 10px;">
        <a href="https://tutaller.es/privacidad" style="color: #666; text-decoration: none;">Privacidad</a> • 
        <a href="https://tutaller.es/terminos" style="color: #666; text-decoration: none;">Términos</a>
      </p>
    </div>
  </div>
</body>
</html>
  `;

  try {
    await resend.emails.send({
      from: "TuTaller <noreply@tutaller.es>",
      to: tenantEmail,
      subject,
      html,
    });

    return { success: true };
  } catch (error) {
    console.error("Error sending welcome email:", error);
    return { success: false, error };
  }
}
