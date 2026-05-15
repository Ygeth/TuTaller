// lib/calendar/availability.ts
import { createClient } from "@/lib/supabase/server";
import { 
  CalendarConfig, 
  TimeSlot, 
  SlotStatus, 
  AvailabilityResponse,
  WorkingHoursDay 
} from "@/types/calendar";
import { format, parse, addMinutes, isSameDay, parseISO } from "date-fns";

/**
 * Get calendar configuration for a tenant
 */
export async function getCalendarConfig(tenantId: string): Promise<CalendarConfig | null> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("calendar_config")
    .select("*")
    .eq("tenant_id", tenantId)
    .single();

  if (error) {
    console.error("Error fetching calendar config:", error);
    return null;
  }

  return data as CalendarConfig;
}

/**
 * Generate time slots from working hours for a specific day
 */
export function generateTimeSlots(dayConfig: WorkingHoursDay, slotDuration: number): string[] {
  const slots: string[] = [];
  
  if (!dayConfig.start || !dayConfig.end) {
    return slots; // Return empty array if day is not working
  }
  
  const startTime = parse(dayConfig.start, "HH:mm", new Date());
  const endTime = parse(dayConfig.end, "HH:mm", new Date());
  
  let currentTime = startTime;
  
  while (currentTime < endTime) {
    slots.push(format(currentTime, "HH:mm"));
    currentTime = addMinutes(currentTime, slotDuration);
  }
  
  return slots;
}

/**
 * Get existing appointments for a specific date and tenant
 */
export async function getAppointmentsForDate(
  tenantId: string,
  date: string
): Promise<{ slot: string }[]> {
  const supabase = await createClient();
  
  // Get the start and end of the day for the date
  const dayStart = `${date}T00:00:00`;
  const dayEnd = `${date}T23:59:59`;
  
  const { data, error } = await supabase
    .from("appointments")
    .select("slot")
    .eq("tenant_id", tenantId)
    .gte("date_time", dayStart)
    .lte("date_time", dayEnd)
    .in("status", ["pending", "confirmed"]); // Only count active appointments

  if (error) {
    console.error("Error fetching appointments:", error);
    return [];
  }

  return data;
}

/**
 * Calculate availability for a specific slot
 */
export function calculateSlotStatus(
  occupied: number,
  capacity: number
): SlotStatus {
  const available = capacity - occupied;
  const percentage = (available / capacity) * 100;
  
  if (available <= 0) return "full";
  if (percentage < 30) return "full";
  if (percentage < 70) return "limited";
  return "available";
}

/**
 * Get day of week key from date
 */
export function getDayKey(date: Date): keyof WorkingHoursDay {
  const days: (keyof WorkingHoursDay)[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  return days[date.getDay()];
}

/**
 * Calculate availability for a specific date
 */
export async function getAvailabilityForDate(
  tenantId: string,
  date: string
): Promise<AvailabilityResponse> {
  // Get calendar config
  const config = await getCalendarConfig(tenantId);
  
  if (!config) {
    throw new Error("Calendar configuration not found for tenant");
  }

  // Parse the date
  const dateObj = parseISO(date);
  const dayKey = getDayKey(dateObj);
  const dayConfig = (config.working_hours as any)[dayKey] as WorkingHoursDay;

  // Check if date is blocked
  const isBlocked = config.blocked_dates.includes(date);

  // Check if it's a working day (has working hours)
  const isWorkingDay = !!(dayConfig && dayConfig.start && dayConfig.end);

  if (!isWorkingDay || isBlocked) {
    return {
      date,
      tenant_id: tenantId,
      is_working_day: isWorkingDay,
      is_blocked: isBlocked,
      slots: [],
      slot_duration: config.slot_duration,
    };
  }

  // Generate time slots
  const timeSlots = generateTimeSlots(dayConfig, config.slot_duration);

  // Get existing appointments
  const appointments = await getAppointmentsForDate(tenantId, date);

  // Count appointments per slot
  const slotCounts: Record<string, number> = {};
  appointments.forEach((apt) => {
    slotCounts[apt.slot] = (slotCounts[apt.slot] || 0) + 1;
  });

  // Create slot objects with availability
  const slots: TimeSlot[] = timeSlots.map((time) => {
    const occupied = slotCounts[time] || 0;
    const available = config.slot_capacity - occupied;
    const status = calculateSlotStatus(occupied, config.slot_capacity);

    return {
      time,
      status,
      available: Math.max(0, available),
      capacity: config.slot_capacity,
      occupied,
    };
  });

  return {
    date,
    tenant_id: tenantId,
    is_working_day: true,
    is_blocked: false,
    slots,
    slot_duration: config.slot_duration,
  };
}

/**
 * Get availability for multiple dates (for calendar month view)
 */
export async function getAvailabilityForDateRange(
  tenantId: string,
  startDate: string,
  endDate: string
): Promise<AvailabilityResponse[]> {
  const responses: AvailabilityResponse[] = [];
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  
  let currentDate = start;
  while (currentDate <= end) {
    const dateStr = format(currentDate, "yyyy-MM-dd");
    const availability = await getAvailabilityForDate(tenantId, dateStr);
    responses.push(availability);
    currentDate = addMinutes(currentDate, 24 * 60); // Add 1 day
  }
  
  return responses;
}
