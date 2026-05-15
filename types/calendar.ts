// types/calendar.ts

export type SlotStatus = "available" | "limited" | "full" | "blocked";

export interface WorkingHoursDay {
  start: string | null; // Format: "HH:mm" or null if not working
  end: string | null;   // Format: "HH:mm" or null if not working
}

export interface WorkingHours {
  mon: WorkingHoursDay;
  tue: WorkingHoursDay;
  wed: WorkingHoursDay;
  thu: WorkingHoursDay;
  fri: WorkingHoursDay;
  sat: WorkingHoursDay;
  sun: WorkingHoursDay;
}

export interface CalendarConfig {
  id: string;
  tenant_id: string;
  slot_capacity: number;
  working_hours: WorkingHours;
  slot_duration: number; // in minutes
  blocked_dates: string[]; // Array of date strings "YYYY-MM-DD"
}

export interface TimeSlot {
  time: string; // Format: "HH:mm"
  status: SlotStatus;
  available: number; // Number of available slots
  capacity: number; // Total capacity
  occupied: number; // Number of occupied slots
}

export interface AvailabilityResponse {
  date: string;
  tenant_id: string;
  is_working_day: boolean;
  is_blocked: boolean;
  slots: TimeSlot[];
  slot_duration: number;
}

export interface CalendarDayData {
  date: Date;
  hasAvailability: boolean;
  isBlocked: boolean;
}

export interface SlotSelection {
  date: Date;
  time: string;
}
