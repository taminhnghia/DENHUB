import type { Appointment } from '../../types/denhub';

export const AUTHORITATIVE_SLOTS = ['08:30', '09:30', '10:30', '13:30', '14:30', '15:30', '16:30', '18:00'];

export interface SlotStatus {
  time: string;
  available: boolean;
}

/**
 * Shared authoritative appointment availability engine.
 * Synchronizes Smart Map, Search Results, Clinics, Clinic 360, Dentists, Services, Booking, and Clinic OS.
 */
export const DentalAvailabilityService = {
  getBranchSlots(appointments: Appointment[], branchId: string | undefined, date: string): SlotStatus[] {
    if (!branchId) {
      return AUTHORITATIVE_SLOTS.map((time) => ({ time, available: true }));
    }
    const branchApts = appointments.filter(
      (a) => a.branchId === branchId && a.date === date && a.status !== 'cancelled' && a.status !== 'rescheduled',
    );
    return AUTHORITATIVE_SLOTS.map((time) => {
      const busyCount = branchApts.filter((a) => a.startTime === time).length;
      return { time, available: busyCount < 3 };
    });
  },
  getAvailableCount(appointments: Appointment[], branchId: string | undefined, date = '2026-12-26'): number {
    return this.getBranchSlots(appointments, branchId, date).filter((s) => s.available).length;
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
