export type Person = {
  id: number;
  name: string;
  email: string;
  mobile: string | null;
};

export type TargetRef = {
  kind: "seat" | "room" | "flat";
  id: number;
  label: string;
};

export type AdminApplication = {
  id: number;
  applicant: Person;
  room_type: string;
  target: TargetRef | null;
  desired_move_in: string | null;
  message: string;
  status: "SUBMITTED" | "APPROVED" | "REJECTED";
  admin_note: string;
  created_at: string;
};

export type AdminTenancy = {
  id: number;
  resident: Person;
  target: TargetRef;
  building: string;
  start_date: string;
  end_date: string | null;
  monthly_rent: string;
  security_deposit: string;
  due_day: number;
  status: "ACTIVE" | "ENDED" | "PENDING";
};

export type Resident = {
  id: number;
  full_name: string;
  email: string;
  mobile: string | null;
  has_active_tenancy: boolean;
};

export type AdminCharge = {
  id: number;
  tenancy: number;
  resident: Person;
  target: string;
  period: string;
  amount: string;
  paid_amount: string;
  balance: string;
  due_date: string;
  status: "UNPAID" | "PARTIAL" | "PAID" | "OVERDUE";
};

export type AdminPayment = {
  id: number;
  charge: number;
  resident: Person;
  period: string;
  amount: string;
  method: string;
  transaction_id: string;
  paid_at: string;
  status: "PENDING" | "CONFIRMED" | "REJECTED";
  note: string;
};

export type AdminNotice = {
  id: number;
  title: string;
  body: string;
  audience: "ALL" | "BUILDING" | "FLAT" | "ROOM";
  building: number | null;
  flat: number | null;
  room: number | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
};

export type AdminServiceRequest = {
  id: number;
  resident: Person;
  place: string | null;
  kind: string;
  category: string;
  title: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  admin_note: string;
  created_at: string;
};
