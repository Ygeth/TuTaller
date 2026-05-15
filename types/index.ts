export type { Database } from "./database.types";

export type TenantPlan = "listed" | "starter" | "professional" | "enterprise";

export type UserRole = "superadmin" | "customer";

export type TenantMemberRole = "admin" | "staff";

export type BookingType = "registered" | "guest";

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type PaymentMethod = "cash" | "online";

export type CatalogCategory = "service" | "extra" | "material" | "package";

export type InvoiceStatus = "draft" | "issued" | "cancelled";

export type SubscriptionStatus = "active" | "cancelled" | "past_due";
