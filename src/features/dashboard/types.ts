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
  kind: "seat" | "room" | "flat";
  label: string;
  building: string;
  block: string;
  floor: number;
  flat_number: string;
  room_number: string | null;
  seat_number: string | null;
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
  base_rent?: string | null;
  extra_bills_amount?: string | null;
  extra_bills_detail?: { name: string; amount: string }[];
  advance_covered?: boolean;
  paid: string | null;
  percent_paid: number;
  next_due_date: string;
  outstanding: string;
  due_day?: number;
  advance_months?: number;
  advance_remaining?: number;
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
  return t ? t.label : null;
}
