import {
  Bath,
  BedDouble,
  Building2,
  Layers,
  MapPin,
  Maximize2,
  Sofa,
  Wind,
} from "lucide-react";
import Link from "next/link";
import { formatMoney, toBn } from "@/lib/format";
import {
  furnishingName,
  kindName,
  offerTitle,
  type PublicOffer,
} from "./api";
import s from "./properties.module.css";

function highlightSpec(offer: PublicOffer) {
  if (offer.kind === "flat") {
    if (offer.bedrooms) {
      const bath = offer.bathrooms ? ` · ${toBn(offer.bathrooms)} বাথ` : "";
      return {
        icon: BedDouble,
        text: `${toBn(offer.bedrooms)} বেড${bath}`,
      };
    }
    if (offer.size_sqft) {
      return { icon: Maximize2, text: `${toBn(offer.size_sqft)} বর্গফুট` };
    }
    return { icon: Building2, text: "পুরো ফ্ল্যাট" };
  }
  if (offer.ac) return { icon: Wind, text: "এসি রুম" };
  if (offer.attached_bath) return { icon: Bath, text: "এটাচড বাথ" };
  if (offer.size_sqft) {
    return { icon: Maximize2, text: `${toBn(offer.size_sqft)} বর্গফুট` };
  }
  return { icon: BedDouble, text: offer.balcony ? "বারান্দাসহ" : "আবাসিক রুম" };
}

export function PropertyCard({ offer }: { offer: PublicOffer }) {
  const isAvailable = offer.available !== false;
  const spec = highlightSpec(offer);
  const SpecIcon = spec.icon;
  const furnishing =
    furnishingName[offer.furnishing ?? "NONE"] ?? furnishingName.NONE;

  const content = (
    <>
      <div className={s.photo}>
        {offer.cover_image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={offer.cover_image} alt="" loading="lazy" />
        ) : (
          <Building2 size={44} strokeWidth={1.2} aria-hidden="true" />
        )}
      </div>
      <div className={s.cardBody}>
        <div className={s.cardBadges}>
          <span className={s.typeTagInline}>{kindName[offer.kind]}</span>
          <span
            className={`${s.availTagInline} ${isAvailable ? s.availYes : s.availNo}`}
          >
            {isAvailable ? "খালি আছে" : "বুকড"}
          </span>
        </div>

        <h2>{offerTitle(offer)}</h2>

        <ul className={s.infoList} aria-label="আবাসনের সংক্ষিপ্ত তথ্য">
          <li className={s.infoItem}>
            <MapPin size={16} aria-hidden="true" />
            <span>{offer.area}</span>
          </li>
          <li className={s.infoItem}>
            <Layers size={16} aria-hidden="true" />
            <span>{toBn(offer.floor)} তলা</span>
          </li>
          <li className={s.infoItem}>
            <Sofa size={16} aria-hidden="true" />
            <span>{furnishing}</span>
          </li>
          <li className={s.infoItem}>
            <SpecIcon size={16} aria-hidden="true" />
            <span>{spec.text}</span>
          </li>
        </ul>

        <div className={s.cardFoot}>
          <p className={s.price}>
            {formatMoney(offer.rent)} <span>/ মাস</span>
          </p>
          {isAvailable && <span className={s.cardCta}>বিস্তারিত →</span>}
        </div>
      </div>
    </>
  );

  return (
    <li className={`${s.card} ${isAvailable ? "" : s.cardBooked}`}>
      {isAvailable ? (
        <Link
          href={`/properties/${offer.kind}/${offer.id}`}
          className={s.cardLink}
        >
          {content}
        </Link>
      ) : (
        <div className={s.cardLink} aria-disabled="true">
          {content}
        </div>
      )}
    </li>
  );
}
