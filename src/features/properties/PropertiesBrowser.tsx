"use client";

import {
  BedDouble,
  Building2,
  CalendarOff,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Coins,
  DoorOpen,
  Filter,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toBn } from "@/lib/format";
import { type PublicOffer } from "./api";
import { PropertyCard } from "./PropertyCard";
import s from "./properties.module.css";

type AvailabilityFilter = "all" | "available" | "occupied";
type SortMode = "rent-asc" | "rent-desc" | "floor-asc";

const KIND_CARDS = [
  { value: "seat", label: "সিট", icon: BedDouble },
  { value: "room", label: "রুম", icon: DoorOpen },
  { value: "flat", label: "ফ্ল্যাট", icon: Building2 },
] as const;

export function PropertiesBrowser({
  offers,
  initialKind,
}: {
  offers: PublicOffer[];
  initialKind: string;
}) {
  const [kind, setKind] = useState(initialKind);
  const [availability, setAvailability] =
    useState<AvailabilityFilter>("available");
  const [floor, setFloor] = useState<string>("all");
  const [minRent, setMinRent] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [sortBy, setSortBy] = useState<SortMode>("rent-asc");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [openSections, setOpenSections] = useState({
    kind: true,
    availability: true,
    floor: true,
    rent: true,
  });

  const toggleSection = (key: keyof typeof openSections) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const floors = useMemo(() => {
    const set = new Set<number>();
    for (const o of offers) set.add(o.floor);
    return Array.from(set).sort((a, b) => a - b);
  }, [offers]);

  const filtered = useMemo(() => {
    const min = minRent.trim() ? Number(minRent) : null;
    const max = maxRent.trim() ? Number(maxRent) : null;

    const list = offers.filter((o) => {
      if (kind && o.kind !== kind) return false;
      const isAvail = o.available !== false;
      if (availability === "available" && !isAvail) return false;
      if (availability === "occupied" && isAvail) return false;
      if (floor !== "all" && o.floor !== Number(floor)) return false;
      const rent = Number(o.rent);
      if (min !== null && !Number.isNaN(min) && rent < min) return false;
      if (max !== null && !Number.isNaN(max) && rent > max) return false;
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === "rent-desc") return Number(b.rent) - Number(a.rent);
      if (sortBy === "floor-asc")
        return a.floor - b.floor || Number(a.rent) - Number(b.rent);
      return Number(a.rent) - Number(b.rent);
    });

    return list;
  }, [offers, kind, availability, floor, minRent, maxRent, sortBy]);

  const hasActiveFilters =
    kind !== "" ||
    availability !== "available" ||
    floor !== "all" ||
    minRent !== "" ||
    maxRent !== "";

  function resetAll() {
    setKind("");
    setAvailability("available");
    setFloor("all");
    setMinRent("");
    setMaxRent("");
  }

  return (
    <div className={s.browser}>
      <div className={s.mobileFilterBar}>
        <button
          type="button"
          className={s.mobileFilterBtn}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(true)}
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          ফিল্টার করুন
        </button>
        <span className={s.resultCount}>
          মোট <b>{toBn(filtered.length)}</b>টি আবাসন
        </span>
      </div>

      {mobileOpen && (
        <div
          className={s.mobileBackdrop}
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`${s.sidebar} ${mobileOpen ? s.sidebarOpen : ""}`}
        aria-label="আবাসন ফিল্টার"
      >
        <div className={s.sidebarBanner}>
          <div className={s.bannerBg} aria-hidden="true" />
          <div className={s.bannerContent}>
            <div className={s.bannerIconBox}>
              <Filter size={20} strokeWidth={2} aria-hidden="true" />
            </div>
            <div>
              <h2>ফিল্টার</h2>
              <p>আপনার পছন্দ অনুযায়ী ফলাফল নির্ধারণ করুন</p>
            </div>
          </div>
          <button
            type="button"
            className={s.mobileCloseBtn}
            aria-label="ফিল্টার বন্ধ করুন"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className={s.sidebarBody}>
          {/* 1. Residence Type */}
          <section className={s.fSection}>
            <button
              type="button"
              className={s.fHead}
              aria-expanded={openSections.kind}
              onClick={() => toggleSection("kind")}
            >
              <span className={s.fHeadLeft}>
                <span className={s.fIconBadge}>
                  <Building2 size={16} aria-hidden="true" />
                </span>
                <span>আবাসনের ধরন</span>
              </span>
              {openSections.kind ? (
                <ChevronUp size={18} aria-hidden="true" />
              ) : (
                <ChevronDown size={18} aria-hidden="true" />
              )}
            </button>
            {openSections.kind && (
              <div
                className={s.kindGrid}
                role="radiogroup"
                aria-label="আবাসনের ধরন"
              >
                {KIND_CARDS.map((card) => {
                  const Icon = card.icon;
                  const active = kind === card.value;
                  return (
                    <button
                      key={card.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`${s.kindCard} ${active ? s.kindCardOn : ""}`}
                      onClick={() => setKind(active ? "" : card.value)}
                    >
                      {active && (
                        <span className={s.checkBadge} aria-hidden="true">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                      <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
                      <span>{card.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Availability */}
          <section className={s.fSection}>
            <button
              type="button"
              className={s.fHead}
              aria-expanded={openSections.availability}
              onClick={() => toggleSection("availability")}
            >
              <span className={s.fHeadLeft}>
                <span className={s.fIconBadge}>
                  <BedDouble size={16} aria-hidden="true" />
                </span>
                <span>খালি আছে কিনা</span>
              </span>
              {openSections.availability ? (
                <ChevronUp size={18} aria-hidden="true" />
              ) : (
                <ChevronDown size={18} aria-hidden="true" />
              )}
            </button>
            {openSections.availability && (
              <div
                className={s.availGrid}
                role="radiogroup"
                aria-label="খালি আছে কিনা"
              >
                {(
                  [
                    ["available", "শুধু খালি আছে", BedDouble],
                    ["occupied", "শুধু খালি নেই", CalendarOff],
                  ] as const
                ).map(([val, label, Icon]) => {
                  const active = availability === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`${s.availCard} ${active ? s.availCardOn : ""}`}
                      onClick={() =>
                        setAvailability(active ? "all" : val)
                      }
                    >
                      {active && (
                        <span className={s.checkBadge} aria-hidden="true">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                      <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3. Floor Number */}
          <section className={s.fSection}>
            <button
              type="button"
              className={s.fHead}
              aria-expanded={openSections.floor}
              onClick={() => toggleSection("floor")}
            >
              <span className={s.fHeadLeft}>
                <span className={s.fIconBadge}>
                  <Layers size={16} aria-hidden="true" />
                </span>
                <span>তলা নম্বর</span>
              </span>
              {openSections.floor ? (
                <ChevronUp size={18} aria-hidden="true" />
              ) : (
                <ChevronDown size={18} aria-hidden="true" />
              )}
            </button>
            {openSections.floor && (
              <div className={s.floorSelectWrap}>
                <Layers size={17} className={s.floorSelectIcon} aria-hidden="true" />
                <select
                  aria-label="তলা নম্বর"
                  className={s.floorSelect}
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                >
                  <option value="all">সব তলা</option>
                  {floors.map((f) => (
                    <option key={f} value={String(f)}>
                      {toBn(f)} তলা
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={17}
                  className={s.floorSelectChevron}
                  aria-hidden="true"
                />
              </div>
            )}
          </section>

          {/* 4. Rent Range */}
          <section className={s.fSection}>
            <button
              type="button"
              className={s.fHead}
              aria-expanded={openSections.rent}
              onClick={() => toggleSection("rent")}
            >
              <span className={s.fHeadLeft}>
                <span className={s.fIconBadge}>
                  <Coins size={16} aria-hidden="true" />
                </span>
                <span>মাসিক ভাড়ার সীমা (৳)</span>
              </span>
              {openSections.rent ? (
                <ChevronUp size={18} aria-hidden="true" />
              ) : (
                <ChevronDown size={18} aria-hidden="true" />
              )}
            </button>
            {openSections.rent && (
              <div className={s.rentGrid}>
                <label className={s.rentBox}>
                  <span>সর্বনিম্ন ভাড়া</span>
                  <div className={s.rentInputWrap}>
                    <span className={s.takaBadge} aria-hidden="true">
                      ৳
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      inputMode="numeric"
                      placeholder="০"
                      value={minRent}
                      onChange={(e) => setMinRent(e.target.value)}
                    />
                  </div>
                </label>
                <label className={s.rentBox}>
                  <span>সর্বোচ্চ ভাড়া</span>
                  <div className={s.rentInputWrap}>
                    <span className={s.takaBadge} aria-hidden="true">
                      ৳
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      inputMode="numeric"
                      placeholder="যেকোনো"
                      value={maxRent}
                      onChange={(e) => setMaxRent(e.target.value)}
                    />
                  </div>
                </label>
              </div>
            )}
          </section>

          <div className={s.sidebarFooter}>
            <button
              type="button"
              className={s.clearAllBtn}
              onClick={resetAll}
            >
              <RotateCcw size={15} aria-hidden="true" />
              সব মুছে ফেলুন
            </button>
            <button
              type="button"
              className={s.applyBtn}
              onClick={() => setMobileOpen(false)}
            >
              <Filter size={15} aria-hidden="true" />
              ফিল্টার প্রয়োগ করুন
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      <div className={s.mainCol}>
        <div className={s.resultsBar}>
          <p className={s.resultCountDesktop}>
            মোট <b>{toBn(filtered.length)}</b>টি আবাসন পাওয়া গেছে
          </p>
          <label className={s.sortControl}>
            <span>সাজান:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
            >
              <option value="rent-asc">কম ভাড়া থেকে বেশি</option>
              <option value="rent-desc">বেশি ভাড়া থেকে কম</option>
              <option value="floor-asc">তলা অনুযায়ী</option>
            </select>
          </label>
        </div>

        {filtered.length === 0 ? (
          <div className={s.message}>
            <p>আপনার নির্বাচিত ফিল্টার অনুযায়ী কোনো আবাসন পাওয়া যায়নি।</p>
            {hasActiveFilters && (
              <button
                type="button"
                className={s.resetInlineBtn}
                onClick={resetAll}
              >
                সব ফিল্টার রিসেট করুন
              </button>
            )}
          </div>
        ) : (
          <ul className={s.grid}>
            {filtered.map((offer) => (
              <PropertyCard key={`${offer.kind}-${offer.id}`} offer={offer} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
