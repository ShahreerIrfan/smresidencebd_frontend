import type { User } from "@/lib/auth/types";

export type DashboardNotice = {
  id: number;
  title: string;
  body: string;
  published_at: string;
  is_read: boolean;
};

export type DashboardTenancy = {
  id: number;
  building: string;
  block: string;
  floor: number;
  room_number: string;
  room_type: "SEAT" | "ROOM" | "FULL_FLAT";
  capacity: number;
  shared_with: number;
  monthly_rent: string;
  security_deposit: string;
  due_day: number;
  start_date: string;
  end_date: string | null;
  cover_image: string | null;
  images: string[];
};

export type DashboardRent = {
  period: string | null;
  status: "NO_CHARGE" | "UNPAID" | "PARTIAL" | "PAID" | "OVERDUE";
  amount: string | null;
  paid: string | null;
  percent_paid: number;
  next_due_date: string;
  outstanding: string;
};

export type DashboardData = {
  user: Pick<User, "id" | "full_name" | "email" | "role"> & {
    avatar: string | null;
  };
  tenancy: DashboardTenancy | null;
  rent: DashboardRent | null;
  notices: DashboardNotice[];
  unread_notice_count: number;
};

export function roomLabel(t: DashboardTenancy | null): string | null {
  if (!t) return null;
  const block = t.block ? `ব্লক ${t.block} – ` : "";
  return `${block}রুম ${t.room_number}`;
}
