export type Status = "AVAILABLE" | "MAINTENANCE";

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
};

export type Occupant = {
  tenancy_id: number;
  name: string;
  since: string;
} | null;

export type TreeSeat = {
  id: number;
  seat_number: string;
  rent: string;
  status: Status;
  notes: string;
  occupant: Occupant;
  available: boolean;
};

export type TreeRoom = {
  id: number;
  room_number: string;
  whole_rent: string | null;
  status: Status;
  occupant: Occupant;
  available: boolean;
  seats: TreeSeat[];
};

export type TreeFlat = {
  id: number;
  block: string;
  floor: number;
  unit_number: string;
  whole_rent: string | null;
  status: Status;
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

export type Overview = {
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
