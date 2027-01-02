import { API_BASE_URL } from "@/lib/api";

export type OfferKind = "seat" | "room" | "flat";

export type PublicOffer = {
  kind: OfferKind;
  id: number;
  building: string;
  area: string;
  block: string;
  floor: number;
  flat_number: string;
  room_number: string | null;
  seat_number: string | null;
  rent: string;
  extra_bills?: { name: string; amount: string }[];
  cover_image: string | null;
  available?: boolean;
  size_sqft?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  attached_bath?: boolean | null;
  ac?: boolean | null;
  balcony?: boolean | null;
  furnishing?: "NONE" | "SEMI" | "FULL";
};

export type PublicOfferDetail = PublicOffer & {
  address: string;
  landmark: string;
  map_lat: string | null;
  map_lng: string | null;
  size_sqft: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  attached_bath: boolean | null;
  ac: boolean | null;
  balcony: boolean | null;
  furnishing: "NONE" | "SEMI" | "FULL";
  description: string;
  amenities: string[];
  images: string[];
};

export const kindOptions = [
  { value: "", label: "সব" },
  { value: "seat", label: "সিট" },
  { value: "room", label: "রুম" },
  { value: "flat", label: "ফুল ফ্ল্যাট" },
] as const;

export const kindName: Record<string, string> = {
  seat: "সিট",
  room: "রুম",
  flat: "ফুল ফ্ল্যাট",
};

export const furnishingName: Record<string, string> = {
  NONE: "আসবাব ছাড়া",
  SEMI: "আংশিক আসবাবসহ",
  FULL: "সম্পূর্ণ আসবাবসহ",
};

/** "Building · ব্লক বি · ফ্ল্যাট ২ · রুম ২০৮ · সিট ১" */
export function offerTitle(o: PublicOffer): string {
  return [
    o.building,
    o.block ? `ব্লক ${o.block}` : null,
    `ফ্ল্যাট ${o.flat_number}`,
    o.room_number ? `রুম ${o.room_number}` : null,
    o.seat_number ? `সিট ${o.seat_number}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/** `null` means the API could not be reached (not the same as "nothing free"). */
export function fetchOffers(kind?: string, includeUnavailable = false) {
  const params = new URLSearchParams();
  if (kind) params.set("kind", kind);
  if (includeUnavailable) params.set("include_unavailable", "1");
  const qs = params.toString();
  return getJson<PublicOffer[]>(`/properties/${qs ? `?${qs}` : ""}`);
}

export function fetchOffer(kind: string, id: string) {
  return getJson<PublicOfferDetail>(
    `/properties/${encodeURIComponent(kind)}/${encodeURIComponent(id)}/`,
  );
}
