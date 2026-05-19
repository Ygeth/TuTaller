-- Add notification_emails field to tenants table
ALTER TABLE tenants 
ADD COLUMN notification_emails TEXT[] DEFAULT '{}';

-- Add comment
COMMENT ON COLUMN tenants.notification_emails IS 'Array of email addresses to receive admin notifications (new bookings, cancellations, etc.)';
