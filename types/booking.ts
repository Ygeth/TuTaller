// types/booking.ts

import { CatalogCategory } from "./index";

export type { CatalogCategory };

export interface CatalogItem {
  id: string;
  tenant_id: string;
  title: string;
  description: string | null;
  price: number;
  category: CatalogCategory;
  duration: number | null;
  image_url: string | null;
  included_items: string[] | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  catalog_item_id: string;
  title: string;
  description: string | null;
  price: number;
  category: CatalogCategory;
  quantity: number;
  image_url: string | null;
  duration: number | null;
}

export interface BookingFormData {
  // Contact info
  name: string;
  email: string;
  phone: string;
  // Vehicle info
  car_id: string | null;
  vehicle_info: string;
  // Notes
  notes?: string;
}

export type BookingStep = "services" | "datetime" | "contact" | "confirm";

export interface Appointment {
  id: string;
  tenant_id: string;
  user_id: string | null;
  booking_type: "registered" | "guest";
  status: "pending" | "confirmed" | "completed" | "cancelled";
  date_time: string;
  slot: string;
  car_id: string | null;
  car_info: string | null;
  guest_name: string | null;
  guest_email: string | null;
  guest_phone: string | null;
  cart_total: number;
  paid: boolean;
  payment_method: "cash" | "online";
  payment_intent_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppointmentItem {
  id: string;
  appointment_id: string;
  catalog_item_id: string | null;
  title: string;
  quantity: number;
  unit_price: number;
}

export interface CreateAppointmentRequest {
  tenant_id: string;
  user_id: string | null;
  booking_type: "registered" | "guest";
  date_time: string;
  slot: string;
  items: Omit<AppointmentItem, "id" | "appointment_id">[];
  guest_name?: string;
  guest_email?: string;
  guest_phone?: string;
  car_id?: string | null;
  car_info?: string;
  cart_total: number;
  payment_method: "cash" | "online";
  notes?: string;
}

export interface BookingState {
  step: BookingStep;
  selectedDate: Date | null;
  selectedSlot: string | null;
  formData: BookingFormData;
}
