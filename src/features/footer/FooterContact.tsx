import { Headset, Mail, MapPin, Phone } from "lucide-react";
import { footerContact } from "./footer.data";
import s from "./footer.module.css";

const digits = (value: string) => value.replace(/[^\d+]/g, "");

export function FooterContact() {
  const { phone, email, location, emergencyPhone, emergencyAllDay } =
    footerContact;

  return (
    <div>
      <h2 className={s.colTitle}>যোগাযোগ</h2>
      <ul className={s.contactList}>
        {phone && (
          <li>
            <Phone size={20} strokeWidth={1.7} aria-hidden="true" />
            <a href={`tel:${digits(phone)}`}>{phone}</a>
          </li>
        )}
        {email && (
          <li>
            <Mail size={20} strokeWidth={1.7} aria-hidden="true" />
            <a href={`mailto:${email}`}>{email}</a>
          </li>
        )}
        {location && (
          <li>
            <MapPin size={20} strokeWidth={1.7} aria-hidden="true" />
            <span>{location}</span>
          </li>
        )}
      </ul>

      {emergencyPhone && (
        <a href={`tel:${digits(emergencyPhone)}`} className={s.emergency}>
          <Headset size={32} strokeWidth={1.5} aria-hidden="true" />
          <span>
            <strong>জরুরি সহায়তা{emergencyAllDay ? " (২৪/৭)" : ""}</strong>
            {emergencyPhone}
          </span>
        </a>
      )}
    </div>
  );
}
