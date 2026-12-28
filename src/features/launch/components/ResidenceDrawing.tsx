import Image from "next/image";
import drawing from "../../../../public/images/residence.webp";

export function ResidenceDrawing() {
  return (
    <figure className="drawing">
      <div className="draft-stage">
        <Image
          src={drawing}
          alt="পোড়ামাটির রঙের সূর্যের সামনে গাছঘেরা বারান্দাওয়ালা বাড়ির স্থাপত্যচিত্র"
          sizes="(max-width: 760px) 90vw, 52vw"
          preload
        />
      </div>
      <figcaption>
        স্থাপত্যের খসড়া <span aria-hidden="true">/</span> আবাসিক ভবন
      </figcaption>
    </figure>
  );
}
