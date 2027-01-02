import type { Appointment } from '../../types/denhub';

export const AUTHORITATIVE_SLOTS = ['08:30', '09:30', '10:30', '13:30', '14:30', '15:30', '16:30', '18:00'];
export const VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh';

export interface SlotStatus {
  time: string;
  available: boolean;
}

/**
 * Returns today's calendar date (YYYY-MM-DD) in Asia/Ho_Chi_Minh timezone.
 */
export function getTodayVietnamDate(now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: VIETNAM_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback to UTC+7 offset arithmetic if Intl timezone lookup is unavailable
  }
  const vnTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return vnTime.toISOString().slice(0, 10);
}

export function isValidIsoDate(value: string | null | undefined): boolean {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/**
 * Shared authoritative appointment availability engine.
 * Synchronizes Smart Map, Search Results, Clinics, Clinic 360, Dentists, Services, Booking, and Clinic OS.
 * Never uses a hardcoded legacy date.
 */
export const DentalAvailabilityService = {
  getBranchSlots(appointments: Appointment[], branchId: string | undefined, date?: string): SlotStatus[] {
    const targetDate = isValidIsoDate(date) ? date! : getTodayVietnamDate();
    if (!branchId) {
      return AUTHORITATIVE_SLOTS.map((time) => ({ time, available: true }));
    }
    const branchApts = appointments.filter(
      (a) => a.branchId === branchId && a.date === targetDate && a.status !== 'cancelled' && a.status !== 'rescheduled',
    );
    return AUTHORITATIVE_SLOTS.map((time) => {
      const busyCount = branchApts.filter((a) => a.startTime === time).length;
      return { time, available: busyCount < 3 };
    });
  },
  getAvailableCount(appointments: Appointment[], branchId: string | undefined, date?: string): number {
    const targetDate = isValidIsoDate(date) ? date! : getTodayVietnamDate();
    return this.getBranchSlots(appointments, branchId, targetDate).filter((s) => s.available).length;
  },
  hasSlotConflict(
    appointments: Appointment[],
    input: { date: string; startTime: string; practitionerId: string; chairId: string; excludeId?: string },
  ): boolean {
    return appointments.some(
      (a) =>
        a.id !== input.excludeId &&
        a.status !== 'cancelled' &&
        a.status !== 'rescheduled' &&
        a.date === input.date &&
        a.startTime === input.startTime &&
        (a.practitionerId === input.practitionerId || a.chairId === input.chairId),
    );
  },
};
