"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDate, formatMoney, toBn } from "@/lib/format";
import s from "./OccupancyMap.module.css";
import type { OccupancyBuilding, Occupant, TreeFlat } from "./types";

export const seatStates = ["booked", "vacant", "off"] as const;
export type State = (typeof seatStates)[number];

export const stateInfo: Record<State, { label: string; color: string }> = {
  booked: { label: "ভাড়া হয়েছে", color: "#1f7a44" },
  vacant: { label: "খালি", color: "#eb6834" },
  off: { label: "বন্ধ / রক্ষণাবেক্ষণ", color: "#b7bdb9" },
};

type Block = {
  key: string;
  short: string;
  title: string;
  state: State;
  occupant: Occupant;
  hidden: boolean;
};

type Row = { label: string; blocks: Block[] };

const dueOf = (x: Block) => Number(x.occupant?.due ?? 0);

/** Flat -> rows of blocks. A whole-room or whole-flat rental books all below it. */
function rowsOf(building: OccupancyBuilding, flat: TreeFlat): Row[] {
  const flatName = `${building.name} → ফ্ল্যাট ${flat.unit_number}`;
  const open = building.is_active && flat.status === "AVAILABLE";
  const state = (occupant: Occupant, usable: boolean): State =>
    occupant ? "booked" : usable ? "vacant" : "off";

  if (flat.flat_type === "WHOLE" || flat.rooms.length === 0) {
    // A hostel flat with no rooms yet has nothing to rent.
    if (flat.flat_type !== "WHOLE" && !flat.occupant) return [];
    return [
      {
        label: "",
        blocks: [
          {
            key: `f${flat.id}`,
            short: "পুরো ফ্ল্যাট",
            title: flatName,
            state: state(flat.occupant, open),
            occupant: flat.occupant,
            hidden: flat.show_on_website === false,
          },
        ],
      },
    ];
  }

  return flat.rooms.map((room) => {
    const roomName = `${flatName} → রুম ${room.room_number}`;
    const roomOpen = open && room.status === "AVAILABLE";
    const above = flat.occupant ?? room.occupant;
    const blocks: Block[] = room.seats.map((seat) => ({
      key: `s${seat.id}`,
      short: seat.seat_number,
      title: `${roomName} → সিট ${seat.seat_number}`,
      state: state(
        above ?? seat.occupant,
        roomOpen && seat.status === "AVAILABLE",
      ),
      occupant: above ?? seat.occupant,
      hidden: flat.show_on_website === false || seat.show_on_website === false,
    }));
    if (blocks.length === 0)
      blocks.push({
        key: `r${room.id}`,
        short: "পুরো রুম",
        title: roomName,
        state: state(above, roomOpen),
        occupant: above,
        hidden: flat.show_on_website === false,
      });
    return { label: `রুম ${room.room_number}`, blocks };
  });
}

/** Seats only, for the summary chart. */
export function countSeats(
  buildings: OccupancyBuilding[],
): Record<State, number> {
  const totals = { booked: 0, vacant: 0, off: 0 };
  for (const b of buildings)
    for (const flat of b.flats)
      for (const row of rowsOf(b, flat))
        for (const x of row.blocks)
          if (x.key.startsWith("s")) totals[x.state] += 1;
  return totals;
}

export function OccupancyMap({
  buildings,
}: {
  buildings: OccupancyBuilding[];
}) {
  const [picked, setPicked] = useState<Block | null>(null);

  if (buildings.length === 0) return <p className={s.none}>কোনো বিল্ডিং নেই।</p>;

  return (
    <div className={s.map}>
      <ul className={s.legend}>
        {seatStates.map((state) => (
          <li key={state}>
            <i className={`${s.swatch} ${s[state]}`} />
            {state === "booked"
              ? "ভাড়া হয়েছে, বাকি নেই"
              : stateInfo[state].label}
          </li>
        ))}
        <li>
          <i className={`${s.swatch} ${s.owes}`} />
          ভাড়া হয়েছে, বাকি আছে (!)
        </li>
        <li className={s.hint}>বিস্তারিত দেখতে ব্লকে ক্লিক করুন</li>
      </ul>

      {buildings.map((b) => {
        const flats = b.flats.map((flat) => ({ flat, rows: rowsOf(b, flat) }));
        const all = flats.flatMap((f) => f.rows.flatMap((r) => r.blocks));
        const booked = all.filter((x) => x.state === "booked").length;
        const vacant = all.filter((x) => x.state === "vacant").length;
        const owing = all.filter((x) => dueOf(x) > 0).length;
        return (
          <article key={b.id} className={s.building}>
            <header>
              <h3>{b.name}</h3>
              <p>
                {toBn(booked)} ভাড়া · <strong>{toBn(vacant)} খালি</strong>
                {owing > 0 && (
                  <span className={s.owingCount}>
                    {" "}
                    · {toBn(owing)}টিতে বাকি
                  </span>
                )}
              </p>
            </header>
            <div className={s.flats}>
              {flats.map(({ flat, rows }) => (
                <div key={flat.id} className={s.flat}>
                  <h4>
                    ফ্ল্যাট {flat.unit_number}
                    {flat.block ? ` · ব্লক ${flat.block}` : ""}
                  </h4>
                  {rows.length === 0 && <p className={s.none}>কোনো রুম নেই</p>}
                  {rows.map((row, i) => (
                    <div key={i} className={s.row}>
                      {row.label && <span>{row.label}</span>}
                      <div>
                        {row.blocks.map((x) => (
                          <button
                            key={x.key}
                            type="button"
                            className={`${s.block} ${s[dueOf(x) > 0 ? "owes" : x.state]}`}
                            aria-pressed={picked?.key === x.key}
                            aria-label={`${x.title}: ${stateInfo[x.state].label}${dueOf(x) > 0 ? `, বাকি ${formatMoney(dueOf(x))}` : ""}`}
                            title={`${x.title}\n${x.occupant?.name ?? stateInfo[x.state].label}${dueOf(x) > 0 ? `\nবাকি ${formatMoney(dueOf(x))}` : ""}`}
                            onClick={() =>
                              setPicked(picked?.key === x.key ? null : x)
                            }
                          >
                            {/^\d+$/.test(x.short) ? toBn(x.short) : x.short}
                            {dueOf(x) > 0 && (
                              <i className={s.mark} aria-hidden="true">
                                !
                              </i>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </article>
        );
      })}

      {picked && (
        <div className={s.detail} role="status">
          <div>
            <p>{picked.title}</p>
            <span>
              {picked.occupant
                ? `${picked.occupant.name} · ${formatDate(picked.occupant.since)} থেকে`
                : stateInfo[picked.state].label}
              {picked.state === "vacant" && picked.hidden
                ? " · ওয়েবসাইটে লুকানো"
                : ""}
            </span>
          </div>
          {picked.occupant && (
            <strong className={s.amount}>
              {dueOf(picked) > 0
                ? `বাকি ${formatMoney(dueOf(picked))}`
                : "কোনো বাকি নেই"}
            </strong>
          )}
          {picked.occupant && (
            <Link href={`/admin/tenancies/${picked.occupant.tenancy_id}`}>
              ভাড়াটিয়া দেখুন
            </Link>
          )}
          <button type="button" onClick={() => setPicked(null)}>
            বন্ধ
          </button>
        </div>
      )}
    </div>
  );
}
