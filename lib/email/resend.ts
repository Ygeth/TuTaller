// lib/email/resend.ts
import { Resend } from 'resend';

let resend: Resend | null = null;

export function getResendClient() {
  if (!resend) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error('RESEND_API_KEY environment variable is not set');
    }
    resend = new Resend(apiKey);
  }
  return resend;
}

export function getTenantFromEmail(slug: string): string {
  return `citas-${slug}@ricardomont.com`;
}
