export type Status = "AVAILABLE" | "MAINTENANCE";

export type FlatType = "HOSTEL" | "WHOLE";

export const flatTypeInfo: Record<
  FlatType,
  { title: string; hint: string; unit: string }
> = {
  HOSTEL: {
    title: "হোস্টেল",
    hint: "রুমের ভেতরে সিট, প্রতি সিটে আলাদা ভাড়া",
    unit: "সিট ভিত্তিক",
  },
  WHOLE: {
    title: "পুরো ফ্ল্যাট",
    hint: "রুম বা সিট নেই, পুরো ফ্ল্যাট একসাথে ভাড়া",
    unit: "পুরো ফ্ল্যাট",
  },
};

export type Amenity = { id: number; name: string; icon: string };

export type Building = {
  id: number;
  name: string;
  address: string;
  area: string;
  landmark: string;
  map_lat: string | null;
  map_lng: string | null;
  total_floors: number | null;
  description: string;
  amenities: number[];
  is_active: boolean;
  flat_count?: number;
  room_count?: number;
  seat_count?: number;
};

export type Occupant = {
  tenancy_id: number;
  name: string;
  since: string;
  due?: string;
} | null;

export type ExtraBill = { name: string; amount: string };

export type TreeSeat = {
  id: number;
  seat_number: string;
  rent: string;
  extra_bills?: ExtraBill[];
  show_on_website?: boolean;
  size_sqft: number | null;
  attached_bath: boolean;
  balcony: boolean;
  ac: boolean;
  furnishing: "NONE" | "SEMI" | "FULL";
  status: Status;
  notes: string;
  occupant: Occupant;
  available: boolean;
};

export type TreeRoom = {
  id: number;
  room_number: string;
  whole_rent: string | null;
  extra_bills?: ExtraBill[];
  show_on_website?: boolean;
  status: Status;
  size_sqft: number | null;
  attached_bath: boolean;
  balcony: boolean;
  ac: boolean;
  furnishing: "NONE" | "SEMI" | "FULL";
  description: string;
  occupant: Occupant;
  available: boolean;
  seats: TreeSeat[];
};

export type TreeFlat = {
  id: number;
  block: string;
  floor: number;
  unit_number: string;
  hostel_name: string;
  description: string;
  flat_type: FlatType;
  whole_rent: string | null;
  extra_bills?: ExtraBill[];
  show_on_website?: boolean;
  status: Status;
  size_sqft: number | null;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  furnishing: "NONE" | "SEMI" | "FULL";
  occupant: Occupant;
  available: boolean;
  rooms: TreeRoom[];
};

export type Tree = { building: number; flats: TreeFlat[] };

export type Photo = {
  id: number;
  image: string;
  caption: string;
  is_cover: boolean;
};

export type MonthFinance = {
  month: string;
  expected: string;
  collected: string;
  due: string;
  pending: string;
  bills: number;
  paid_bills: number;
  total_due: string;
  owing_count: number;
  by_kind: Record<
    "SEAT" | "ROOM" | "FULL_FLAT",
    { expected: string; collected: string }
  >;
  top_dues: {
    id: number;
    name: string;
    mobile: string | null;
    location: string[];
    due: string;
  }[];
};

/** `due` is only sent by the occupancy map. */
export type OccupancyBuilding = {
  id: number;
  name: string;
  is_active: boolean;
  flats: TreeFlat[];
};

export type Overview = {
  finance: MonthFinance;
  totals: { buildings: number; flats: number; rooms: number; seats: number };
  rented: { seat: number; room: number; flat: number };
  available: { seat: number; room: number; flat: number };
  monthly_income: string | number;
  pending_applications: number;
  recent_applications: {
    id: number;
    applicant: string;
    kind: string;
    target: string | null;
    created_at: string;
  }[];
};
