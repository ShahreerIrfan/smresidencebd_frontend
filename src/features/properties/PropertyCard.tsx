import { Building2, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { formatMoney, toBn } from "@/lib/format";
import { roomTypeName, type PublicRoom } from "./api";
import s from "./properties.module.css";

export function PropertyCard({ room }: { room: PublicRoom }) {
  const place = [
    room.building,
    room.block ? `ব্লক ${room.block}` : null,
    `রুম ${room.room_number}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className={s.card}>
      <Link href={`/properties/${room.id}`} className={s.cardLink}>
        <div className={s.photo}>
          {room.cover_image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={room.cover_image} alt="" loading="lazy" />
          ) : (
            <Building2 size={44} strokeWidth={1.2} aria-hidden="true" />
          )}
          <span className={s.typeTag}>
            {roomTypeName[room.room_type] ?? room.room_type}
          </span>
        </div>
        <div className={s.cardBody}>
          <h2>{place}</h2>
          <p className={s.where}>
            <MapPin size={16} aria-hidden="true" /> {room.area}
          </p>
          <p className={s.seats}>
            <Users size={16} aria-hidden="true" /> খালি আছে{" "}
            {toBn(room.available_seats)}টি সিট
          </p>
          <p className={s.price}>
            {formatMoney(room.monthly_rent)} <span>/ মাস</span>
          </p>
        </div>
      </Link>
    </li>
  );
}
