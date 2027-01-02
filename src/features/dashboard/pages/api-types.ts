export type Charge = {
  id: number;
  period: string;
  amount: string;
  base_rent?: string;
  extra_bills_amount?: string;
  extra_bills_detail?: { name: string; amount: string }[];
  advance_covered?: boolean;
  paid_amount: string;
  balance: string;
  due_date: string;
  status: string;
};

export type Payment = {
  id: number;
  period: string;
  amount: string;
  method: string;
  transaction_id: string;
  paid_at: string;
  status: string;
};

export type ServiceRequest = {
  id: number;
  kind: string;
  category: string;
  title: string;
  description: string;
  status: string;
  admin_note: string;
  created_at: string;
};

export type NoticeItem = {
  id: number;
  title: string;
  body: string;
  published_at: string;
  is_read: boolean;
};

export type Application = {
  id: number;
  room_type: string;
  building: number | null;
  flat: number | null;
  room: number | null;
  seat: number | null;
  desired_move_in: string | null;
  message: string;
  status: string;
  admin_note: string;
  created_at: string;
};

export type Profile = {
  id: number;
  email: string;
  full_name: string;
  mobile: string | null;
  role: string;
  avatar: string | null;
  customer_profile: {
    rental_preference: string;
    document_type: string;
    document_number_masked: string;
    permanent_address: string;
    permanent_upazila: string;
    permanent_district: string;
    current_address: string;
    current_upazila: string;
    current_district: string;
    occupation_type: string;
    institution: string;
    emergency_contact_name: string;
    emergency_contact_relationship: string;
    emergency_contact_mobile: string;
  } | null;
};
