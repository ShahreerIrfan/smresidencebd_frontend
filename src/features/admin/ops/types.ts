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
  building_id?: number;
  due_amount?: string;
  start_date: string;
  end_date: string | null;
  monthly_rent: string;
  security_deposit: string;
  advance_months?: number;
  advance_remaining?: number;
  due_day: number;
  status: "ACTIVE" | "ENDED" | "PENDING";
};

export type AdminTenancyDetail = AdminTenancy & {
  customer_profile: {
    date_joined: string;
    is_active: boolean;
    avatar: string | null;
    rental_preference: string;
    document_type: string;
    document_number: string;
    permanent_address: string;
    permanent_upazila: string;
    permanent_district: string;
    current_address: string;
    current_upazila: string;
    current_district: string;
    same_as_permanent: boolean;
    occupation_type: string;
    institution: string;
    emergency_contact_name: string;
    emergency_contact_relationship: string;
    emergency_contact_mobile: string;
    terms_accepted_at: string | null;
    privacy_accepted_at: string | null;
  };
  charges: {
    id: number;
    period: string;
    amount: string;
    paid_total: string;
    due_date: string;
    status: "UNPAID" | "PARTIAL" | "PAID" | "OVERDUE";
  }[];
};

export type Resident = {
  id: number;
  full_name: string;
  email: string;
  mobile: string | null;
  has_active_tenancy: boolean;
};

type BillLines = {
  extra_bills_amount: string;
  extra_bills_detail: { name: string; amount: string | number }[];
  advance_covered: boolean;
};

export type AdminCharge = BillLines & {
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
  target: string;
  location: string[];
  by_admin: boolean;
  bill: BillLines & { amount: string; balance: string };
  period: string;
  amount: string;
  method: string;
  transaction_id: string;
  paid_at: string;
  status: "PENDING" | "CONFIRMED" | "REJECTED";
  note: string;
};

export type PaymentSummary = Record<
  AdminPayment["status"],
  { count: number; total: string }
>;

export type ResidentDues = {
  current_period: string;
  pending_amount: string;
  charges: AdminCharge[];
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

export type MealHostel = {
  id: number;
  hostel_name: string;
  unit_number: string;
  block: string;
  floor: number;
  status: "AVAILABLE" | "MAINTENANCE";
  building_id: number;
  building_name: string;
  area: string;
  room_count: number;
  seat_count: number;
  occupied_seats: number;
};

export type MealMember = {
  id: number;
  name: string;
  mobile: string | null;
  seat_label: string;
};

export type MealSheet = {
  hostel: {
    id: number;
    hostel_name: string;
    unit_number: string;
    block: string;
    floor: number;
    building_id: number;
    building_name: string;
    area: string;
  };
  month: string;
  meal_price: string;
  members: MealMember[];
  dates: string[];
  entries: Record<string, Record<string, number>>;
};
