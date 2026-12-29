import { PropertyTypeCard } from "./PropertyTypeCard";
import { PropertyTypesDecoration } from "./PropertyTypesDecoration";
import { PropertyTypesHeading } from "./PropertyTypesHeading";
import { propertyTypes } from "./property-types.data";
import s from "./property-types.module.css";

export function PropertyTypesSection() {
  return (
    <section
      id="properties"
      className={s.section}
      aria-labelledby="property-types-title"
    >
      <PropertyTypesDecoration />
      <div className={s.inner}>
        <PropertyTypesHeading />
        <div className={s.grid}>
          {propertyTypes.map((item) => (
            <PropertyTypeCard key={item.slug} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
