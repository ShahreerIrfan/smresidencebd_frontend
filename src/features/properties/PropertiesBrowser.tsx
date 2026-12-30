"use client";

import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toBn } from "@/lib/format";
import { kindOptions, type PublicOffer } from "./api";
import { PropertyCard } from "./PropertyCard";
import s from "./properties.module.css";

type AvailabilityFilter = "all" | "available" | "occupied";
type SortMode = "rent-asc" | "rent-desc" | "floor-asc";

const RENT_PRESETS = [
  { label: "৳ ৫,০০০ পর্যন্ত", min: "", max: "5000" },
  { label: "৳ ৫,০০০ – ১০,০০০", min: "5000", max: "10000" },
  { label: "৳ ১০,০০০ – ২০,০০০", min: "10000", max: "20000" },
  { label: "৳ ২০,০০০+", min: "20000", max: "" },
];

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
          onClick={() => setMobileOpen((x) => !x)}
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          ফিল্টার {mobileOpen ? "বন্ধ করুন" : "দেখুন"}
        </button>
        <span className={s.resultCount}>
          মোট <b>{toBn(filtered.length)}</b>টি আবাসন
        </span>
      </div>

      <aside
        className={`${s.sidebar} ${mobileOpen ? s.sidebarOpen : ""}`}
        aria-label="আবাসন ফিল্টার"
      >
        <div className={s.sidebarHead}>
          <h2>
            <SlidersHorizontal size={17} aria-hidden="true" /> ফিল্টার
          </h2>
          <div className={s.sidebarHeadActions}>
            {hasActiveFilters && (
              <button
                type="button"
                className={s.resetBtn}
                onClick={resetAll}
              >
                <RotateCcw size={13} aria-hidden="true" /> রিসেট
              </button>
            )}
            <button
              type="button"
              className={s.mobileCloseBtn}
              aria-label="ফিল্টার বন্ধ করুন"
              onClick={() => setMobileOpen(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 1. Residence Type */}
        <section className={s.filterSection}>
          <h3>আবাসনের ধরন</h3>
          <div className={s.optionStack} role="radiogroup" aria-label="আবাসনের ধরন">
            {kindOptions.map((o) => (
              <button
                key={o.value || "all"}
                type="button"
                role="radio"
                aria-checked={kind === o.value}
                className={`${s.filterOption} ${kind === o.value ? s.filterOptionOn : ""}`}
                onClick={() => setKind(o.value)}
              >
                <span>{o.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* 2. Availability */}
        <section className={s.filterSection}>
          <h3>খালি আছে কিনা</h3>
          <div className={s.optionStack} role="radiogroup" aria-label="খালি আছে কিনা">
            {(
              [
                ["available", "শুধু খালি আছে"],
                ["all", "সব আবাসন"],
                ["occupied", "ভাড়ায় আছে"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                role="radio"
                aria-checked={availability === val}
                className={`${s.filterOption} ${availability === val ? s.filterOptionOn : ""}`}
                onClick={() => setAvailability(val)}
              >
                <span>{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* 3. Floor Number */}
        <section className={s.filterSection}>
          <label htmlFor="floor-select" className={s.filterHeadingLabel}>
            তলা নম্বর
          </label>
          <select
            id="floor-select"
            className={s.sidebarSelect}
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
        </section>

        {/* 4. Rent Range */}
        <section className={s.filterSection}>
          <h3>মাসিক ভাড়ার সীমা (৳)</h3>
          <div className={s.rangeInputs}>
            <label className={s.rangeField}>
              <span>সর্বনিম্ন</span>
              <input
                type="number"
                min={0}
                step={500}
                inputMode="numeric"
                placeholder="০"
                value={minRent}
                onChange={(e) => setMinRent(e.target.value)}
              />
            </label>
            <label className={s.rangeField}>
              <span>সর্বোচ্চ</span>
              <input
                type="number"
                min={0}
                step={500}
                inputMode="numeric"
                placeholder="যেকোনো"
                value={maxRent}
                onChange={(e) => setMaxRent(e.target.value)}
              />
            </label>
          </div>
          <div className={s.presetChips}>
            {RENT_PRESETS.map((p) => {
              const active = minRent === p.min && maxRent === p.max;
              return (
                <button
                  key={p.label}
                  type="button"
                  className={`${s.presetChip} ${active ? s.presetChipOn : ""}`}
                  onClick={() => {
                    if (active) {
                      setMinRent("");
                      setMaxRent("");
                    } else {
                      setMinRent(p.min);
                      setMaxRent(p.max);
                    }
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </section>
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
