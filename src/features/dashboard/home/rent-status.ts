import type { DashboardRent } from "../types";

export const rentStatusLabel: Record<DashboardRent["status"], string> = {
  PAID: "পরিশোধিত",
  UNPAID: "বাকি আছে",
  PARTIAL: "আংশিক পরিশোধিত",
  OVERDUE: "বিলম্বিত",
  NO_CHARGE: "বিল তৈরি হয়নি",
};

export type RentTone = "good" | "warn" | "bad" | "neutral";

export const rentStatusTone: Record<DashboardRent["status"], RentTone> = {
  PAID: "good",
  UNPAID: "warn",
  PARTIAL: "warn",
  OVERDUE: "bad",
  NO_CHARGE: "neutral",
};

export const roomTypeLabel: Record<string, string> = {
  SEAT: "সিট",
  ROOM: "রুম",
  FULL_FLAT: "ফুল ফ্ল্যাট",
};
