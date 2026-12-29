import { Building2, MapPin } from "lucide-react";
import Link from "next/link";
import { formatMoney, toBn } from "@/lib/format";
import { kindName, offerTitle, type PublicOffer } from "./api";
import s from "./properties.module.css";

export function PropertyCard({ offer }: { offer: PublicOffer }) {
  return (
    <li className={s.card}>
      <Link
        href={`/properties/${offer.kind}/${offer.id}`}
        className={s.cardLink}
      >
        <div className={s.photo}>
          {offer.cover_image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={offer.cover_image} alt="" loading="lazy" />
          ) : (
            <Building2 size={44} strokeWidth={1.2} aria-hidden="true" />
          )}
          <span className={s.typeTag}>{kindName[offer.kind]}</span>
        </div>
        <div className={s.cardBody}>
          <h2>{offerTitle(offer)}</h2>
          <p className={s.where}>
            <MapPin size={16} aria-hidden="true" /> {offer.area} ·{" "}
            {toBn(offer.floor)} তলা
          </p>
          <p className={s.price}>
            {formatMoney(offer.rent)} <span>/ মাস</span>
          </p>
        </div>
      </Link>
    </li>
  );
}
