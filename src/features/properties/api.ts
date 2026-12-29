import { API_BASE_URL } from "@/lib/api";

export type PublicRoom = {
  id: number;
  building: string;
  area: string;
  block: string;
  floor: number;
  room_number: string;
  room_type: "SEAT" | "ROOM" | "FULL_FLAT";
  capacity: number;
  available_seats: number;
  monthly_rent: string;
  description: string;
  cover_image: string | null;
};

export type PublicRoomDetail = PublicRoom & {
  images: { id: number; image: string; caption: string; is_cover: boolean }[];
};

export const roomTypeOptions = [
  { value: "", label: "সব" },
  { value: "SEAT", label: "সিট" },
  { value: "ROOM", label: "রুম" },
  { value: "FULL_FLAT", label: "ফুল ফ্ল্যাট" },
] as const;

export const roomTypeName: Record<string, string> = {
  SEAT: "সিট",
  ROOM: "রুম",
  FULL_FLAT: "ফুল ফ্ল্যাট",
};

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

/** `null` means the API could not be reached (not the same as "no rooms"). */
export function fetchRooms(roomType?: string) {
  const query = roomType ? `?room_type=${encodeURIComponent(roomType)}` : "";
  return getJson<PublicRoom[]>(`/properties/${query}`);
}

export function fetchRoom(id: string) {
  return getJson<PublicRoomDetail>(`/properties/${encodeURIComponent(id)}/`);
}
