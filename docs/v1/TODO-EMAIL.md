# Email Notifications - Deferred Tasks

This document tracks email notification tasks that were deferred from the initial implementation (E1.7).

## Completed Tasks ✅

- [x] T1.7.1: Configure Resend: API key, verified domain
- [x] T1.7.2: Create base email template (customizable per workshop: logo, colors, name)
- [x] T1.7.3: Email: booking confirmation to customer
- [x] T1.7.4: Email: new booking notification to workshop admin
- [x] T1.5.3: Admin configuration UI for notification emails

## Pending Tasks 📋

### T1.7.5 — Status Change Email to Customer
**Priority:** Medium  
**Description:** Send email to customer when appointment status changes (pending → confirmed, confirmed → completed, etc.)

**Implementation:**
- Create `lib/email/status-change.ts`
- Add trigger in `lib/appointments/actions.ts` `updateAppointmentStatus` function
- Template should include:
  - New status
  - Appointment details (date, time, services)
  - Action required (if any)
- Handle different status transitions with appropriate messaging

**Files to modify:**
- `lib/appointments/actions.ts` - Add email trigger after status update
- `lib/email/status-change.ts` - New file

---

### T1.7.6 — Cancellation Email
**Priority:** Medium  
**Description:** Send cancellation notification to both customer and admin when appointment is cancelled

**Implementation:**
- Create `lib/email/cancellation.ts`
- Add trigger in `lib/appointments/actions.ts` when status changes to "cancelled"
- Send to:
  - Customer: Notification of cancellation
  - Admin: Notification of cancellation with reason
- Template should include:
  - Cancellation reason (if provided)
  - Original appointment details
  - Next steps (reschedule, refund policy)

**Files to modify:**
- `lib/appointments/actions.ts` - Add email trigger after cancellation
- `lib/email/cancellation.ts` - New file

---

### T1.7.7 — Appointment Reminder Edge Function
**Priority:** Low  
**Description:** Send reminder email to customer 24 hours before appointment

**Implementation:**
- Create Supabase Edge Function: `send-reminder`
- Schedule via Supabase cron or pg_cron extension
- Query appointments in the next 24 hours
- Send reminder email to customer
- Template should include:
  - Appointment details (date, time, services)
  - Location/map link
  - Contact information
  - Cancellation policy
- Handle timezone differences correctly

**Files to create:**
- `supabase/functions/send-reminder/index.ts`
- `supabase/functions/send-reminder/deno.json`

**Database setup:**
- Consider adding `reminder_sent` boolean to appointments table to avoid duplicate reminders
- Or use pg_cron to query appointments where `date_time` is between now and now+24h

---

## Future Enhancements 🚀

### Email Template Customization
**Priority:** Low  
**Description:** Allow admins to customize email templates per tenant

**Implementation:**
- Add `email_templates` JSONB column to tenants table
- Store custom HTML templates for each email type
- Add UI in admin configuration for template editing
- Provide default templates with option to override

**Files to modify:**
- `supabase/migrations/` - Add migration for email_templates column
- `app/admin/configuracion/page.tsx` - Add template editing UI
- `lib/email/templates.ts` - Use custom templates if available

---

### Email Analytics
**Priority:** Low  
**Description:** Track email delivery, open rates, and click rates

**Implementation:**
- Use Resend's built-in analytics dashboard
- Or create custom tracking via webhooks
- Add email logs table to track sent emails
- Display email statistics in admin dashboard

**Files to create:**
- `supabase/migrations/` - Add email_logs table
- `lib/admin/analytics.ts` - Email statistics functions

---

### Email Scheduling Queue
**Priority:** Low  
**Description:** Implement a queue system for reliable email delivery

**Implementation:**
- Use Supabase Edge Functions with queue
- Or use external service like AWS SQS / Redis
- Handle retries for failed emails
- Add rate limiting to avoid spam filters

---

### Multi-language Emails
**Priority:** Low  
**Description:** Support email templates in multiple languages

**Implementation:**
- Detect user's preferred language
- Load appropriate email template
- Store templates per language in database
- Add language selector in admin config

---

## Notes

- All email sending should use try-catch blocks to prevent failures from breaking core functionality
- Email failures should be logged for debugging
- Consider adding a "test email" button in admin config to verify email setup
- Email templates should be responsive and work well on mobile devices
