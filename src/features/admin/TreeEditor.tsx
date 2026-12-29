"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { formatDate, toBn } from "@/lib/format";
import { api } from "@/lib/auth/client";
import p from "../dashboard/pages/pages.module.css";
import { Field, Pill } from "../dashboard/pages/Ui";
import { errorText, orNull } from "./adminApi";
import s from "./admin.module.css";
import { PhotosPanel, type PhotoOwner } from "./PhotosPanel";
import {
  flatTypeInfo,
  type FlatType,
  type Occupant,
  type Status,
  type Tree,
  type TreeFlat,
  type TreeRoom,
  type TreeSeat,
} from "./types";

type Act = (fn: () => Promise<unknown>) => Promise<boolean>;

/** Rent box that saves when it loses focus and the value changed. */
function RentInput({
  value,
  label,
  required,
  onSave,
}: {
  value: string | null;
  label: string;
  required?: boolean;
  onSave: (v: string | null) => void;
}) {
  const initial = value === null ? "" : String(Number(value));
  const [text, setText] = useState(initial);
  return (
    <input
      className={s.rentInput}
      aria-label={label}
      inputMode="decimal"
      placeholder={required ? "ভাড়া" : "—"}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        if (text === initial) return;
        if (required && text.trim() === "") return setText(initial);
        onSave(orNull(text));
      }}
    />
  );
}

function StatusSelect({
  value,
  label,
  onChange,
}: {
  value: Status;
  label: string;
  onChange: (v: Status) => void;
}) {
  return (
    <select
      className={s.statusSelect}
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as Status)}
    >
      <option value="AVAILABLE">চালু</option>
      <option value="MAINTENANCE">রক্ষণাবেক্ষণ</option>
    </select>
  );
}

function StatePill({
  occupant,
  available,
  status,
  rentable,
  hostel,
}: {
  occupant: Occupant;
  available: boolean;
  status: Status;
  rentable: boolean;
  hostel?: boolean;
}) {
  if (occupant)
    return (
      <Pill tone="warn">
        ভাড়ায় আছেন: {occupant.name} ({formatDate(occupant.since)})
      </Pill>
    );
  if (status === "MAINTENANCE") return <Pill tone="bad">রক্ষণাবেক্ষণ</Pill>;
  if (available) return <Pill tone="good">খালি</Pill>;
  if (hostel) return null; // seats carry their own state
  return (
    <Pill tone="neutral">
      {rentable ? "অন্য অংশ ভাড়ায় আছে" : "আলাদা ভাড়া নেই"}
    </Pill>
  );
}

/** Small "+ add" form that expands in place. */
function AddInline({
  label,
  fields,
  onAdd,
}: {
  label: string;
  fields: { key: string; label: string; money?: boolean; optional?: boolean }[];
  onAdd: (values: Record<string, string>) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const ok = await onAdd(vals);
    setBusy(false);
    if (ok) {
      setVals({});
      setOpen(false);
    }
  }

  if (!open)
    return (
      <button
        type="button"
        className={s.addButton}
        onClick={() => setOpen(true)}
      >
        + {label}
      </button>
    );
  return (
    <form onSubmit={submit} className={s.addForm}>
      {fields.map((f) => (
        <Field key={f.key} label={f.label + (f.optional ? " (ঐচ্ছিক)" : "")}>
          <input
            value={vals[f.key] ?? ""}
            inputMode={f.money ? "decimal" : undefined}
            required={!f.optional}
            onChange={(e) =>
              setVals((v) => ({ ...v, [f.key]: e.target.value }))
            }
          />
        </Field>
      ))}
      <button className={p.button} disabled={busy}>
        যোগ করুন
      </button>
      <button type="button" className={p.ghost} onClick={() => setOpen(false)}>
        বাতিল
      </button>
    </form>
  );
}

function Photos({ owner }: { owner: PhotoOwner }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={s.linkButton}
        onClick={() => setOpen((x) => !x)}
      >
        {open ? "ছবি বন্ধ করুন" : "ছবি"}
      </button>
      {open && <PhotosPanel owner={owner} />}
    </>
  );
}

function Del({ what, path, act }: { what: string; path: string; act: Act }) {
  return (
    <button
      type="button"
      className={s.dangerButton}
      onClick={() => {
        if (confirm(`${what} মুছবেন? এটা ফেরানো যাবে না।`))
          void act(() => api.delete(path));
      }}
    >
      মুছুন
    </button>
  );
}

function SeatRow({ seat, act }: { seat: TreeSeat; act: Act }) {
  const patch = (body: object) =>
    act(() => api.patch(`/admin/seats/${seat.id}/`, body));
  return (
    <div className={s.row}>
      <span className={s.rowName}>সিট {seat.seat_number}</span>
      <label className={s.rentLabel}>
        ভাড়া ৳
        <RentInput
          key={seat.rent}
          value={seat.rent}
          label={`সিট ${seat.seat_number} এর ভাড়া`}
          required
          onSave={(v) => void patch({ rent: v })}
        />
      </label>
      <StatusSelect
        value={seat.status}
        label={`সিট ${seat.seat_number} এর অবস্থা`}
        onChange={(v) => void patch({ status: v })}
      />
      <StatePill
        occupant={seat.occupant}
        available={seat.available}
        status={seat.status}
        rentable
      />
      <Del
        what={`সিট ${seat.seat_number}`}
        path={`/admin/seats/${seat.id}/`}
        act={act}
      />
    </div>
  );
}

function RoomBlock({
  room,
  type,
  act,
}: {
  room: TreeRoom;
  type: FlatType;
  act: Act;
}) {
  const hostel = type === "HOSTEL";
  const patch = (body: object) =>
    act(() => api.patch(`/admin/rooms/${room.id}/`, body));
  return (
    <div className={s.room}>
      <div className={s.row}>
        <strong className={s.rowName}>রুম {room.room_number}</strong>
        {!hostel && (
          <label className={s.rentLabel}>
            রুমের ভাড়া ৳
            <RentInput
              key={room.whole_rent ?? "none"}
              value={room.whole_rent}
              label={`রুম ${room.room_number} এর ভাড়া`}
              required
              onSave={(v) => void patch({ whole_rent: v })}
            />
          </label>
        )}
        <StatusSelect
          value={room.status}
          label={`রুম ${room.room_number} এর অবস্থা`}
          onChange={(v) => void patch({ status: v })}
        />
        <StatePill
          occupant={room.occupant}
          available={room.available}
          status={room.status}
          rentable={room.whole_rent !== null}
          hostel={hostel}
        />
        <Photos owner={{ kind: "room", id: room.id }} />
        <Del
          what={`রুম ${room.room_number}`}
          path={`/admin/rooms/${room.id}/`}
          act={act}
        />
      </div>
      {hostel && (
      <div className={s.seats}>
        {room.seats.map((seat) => (
          <SeatRow key={seat.id} seat={seat} act={act} />
        ))}
        <AddInline
          label="সিট"
          fields={[
            { key: "seat_number", label: "সিট নম্বর" },
            { key: "rent", label: "ভাড়া (৳)", money: true },
          ]}
          onAdd={(v) =>
            act(() =>
              api.post("/admin/seats/", {
                room: room.id,
                seat_number: v.seat_number.trim(),
                rent: v.rent,
              }),
            )
          }
        />
      </div>
      )}
    </div>
  );
}

function FlatCard({ flat, act }: { flat: TreeFlat; act: Act }) {
  const patch = (body: object) =>
    act(() => api.patch(`/admin/flats/${flat.id}/`, body));
  const name = `ফ্ল্যাট ${flat.block ? `${flat.block}-` : ""}${flat.unit_number}`;
  const info = flatTypeInfo[flat.flat_type];
  const whole = flat.flat_type === "WHOLE";
  return (
    <section className={s.flat}>
      <div className={s.row}>
        <h3 className={s.flatTitle}>
          {name} <small>{toBn(flat.floor)} তলা</small>
        </h3>
        <Pill tone="neutral">{info.title}</Pill>
        {whole && (
          <label className={s.rentLabel}>
            ফ্ল্যাটের ভাড়া ৳
            <RentInput
              key={flat.whole_rent ?? "none"}
              value={flat.whole_rent}
              label={`${name} এর ভাড়া`}
              required
              onSave={(v) => void patch({ whole_rent: v })}
            />
          </label>
        )}
        <StatusSelect
          value={flat.status}
          label={`${name} এর অবস্থা`}
          onChange={(v) => void patch({ status: v })}
        />
        {whole && (
          <StatePill
            occupant={flat.occupant}
            available={flat.available}
            status={flat.status}
            rentable
          />
        )}
        <Photos owner={{ kind: "flat", id: flat.id }} />
        <Del what={name} path={`/admin/flats/${flat.id}/`} act={act} />
      </div>
      {!whole && flat.rooms.length === 0 && (
        <p className={p.muted}>
          এখন &quot;+ রুম&quot; চেপে প্রথম রুমটি যোগ করুন
          {flat.flat_type === "HOSTEL" ? ", তারপর রুমের ভেতরে সিট।" : "।"}
        </p>
      )}
      {flat.rooms.map((room) => (
        <RoomBlock key={room.id} room={room} type={flat.flat_type} act={act} />
      ))}
      {!whole && (
        <AddInline
          label="রুম"
          fields={
            flat.flat_type === "ROOMS"
              ? [
                  { key: "room_number", label: "রুম নম্বর" },
                  { key: "whole_rent", label: "রুমের ভাড়া (৳)", money: true },
                ]
              : [{ key: "room_number", label: "রুম নম্বর" }]
          }
          onAdd={(v) =>
            act(() =>
              api.post("/admin/rooms/", {
                unit: flat.id,
                room_number: v.room_number.trim(),
                whole_rent:
                  flat.flat_type === "ROOMS"
                    ? orNull(v.whole_rent ?? "")
                    : null,
              }),
            )
          }
        />
      )}
    </section>
  );
}

/** Add a flat: pick its type first, then only the fields that type needs. */
function AddFlat({ buildingId, act }: { buildingId: number; act: Act }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<FlatType | null>(null);
  const [v, setV] = useState({
    unit_number: "",
    block: "",
    floor: "1",
    whole_rent: "",
    rooms: "2",
    roomRent: "",
    seats: "4",
    seatRent: "",
  });
  const [problem, setProblem] = useState<string | null>(null);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) =>
    setV((x) => ({ ...x, [k]: e.target.value }));

  function close() {
    setOpen(false);
    setType(null);
    setProblem(null);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!type) return;
    const rooms = type === "WHOLE" ? 0 : Number(v.rooms) || 0;
    const seats = type === "HOSTEL" ? Number(v.seats) || 0 : 0;
    if (type === "WHOLE" && !(Number(v.whole_rent) > 0))
      return setProblem("ফ্ল্যাটের ভাড়া দিন।");
    if (type === "ROOMS" && rooms > 0 && !(Number(v.roomRent) > 0))
      return setProblem("প্রতি রুমের ভাড়া দিন।");
    if (type === "HOSTEL" && seats > 0 && !(Number(v.seatRent) > 0))
      return setProblem("প্রতি সিটের ভাড়া দিন।");
    setProblem(null);
    const ok = await act(() =>
      api.post("/admin/flats/quick-create/", {
        building: buildingId,
        flat_type: type,
        block: v.block.trim(),
        floor: Number(v.floor) || 0,
        unit_number: v.unit_number.trim(),
        whole_rent: type === "WHOLE" ? orNull(v.whole_rent) : null,
        rooms: Array.from({ length: rooms }, (_, i) => ({
          room_number: String(i + 1),
          whole_rent: type === "ROOMS" ? orNull(v.roomRent) : null,
          seats: Array.from({ length: seats }, (_, j) => ({
            seat_number: String(j + 1),
            rent: v.seatRent,
          })),
        })),
      }),
    );
    if (ok) close();
  }

  if (!open)
    return (
      <button type="button" className={p.button} onClick={() => setOpen(true)}>
        + ফ্ল্যাট যোগ করুন
      </button>
    );
  return (
    <form onSubmit={submit} className={`${p.panel} ${p.form}`}>
      <h3 className={p.panelTitle}>নতুন ফ্ল্যাট</h3>
      <p className={p.muted}>১. ফ্ল্যাটটি কীভাবে ভাড়া দেবেন?</p>
      <div className={s.typeCards} role="radiogroup" aria-label="ফ্ল্যাটের ধরন">
        {(Object.keys(flatTypeInfo) as FlatType[]).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={type === k}
            className={`${s.typeCard} ${type === k ? s.typeCardOn : ""}`}
            onClick={() => setType(k)}
          >
            <strong>{flatTypeInfo[k].title}</strong>
            <span>{flatTypeInfo[k].hint}</span>
          </button>
        ))}
      </div>
      {type && (
        <>
          <p className={p.muted}>২. ফ্ল্যাটের তথ্য</p>
          {problem && <p className={p.formError}>{problem}</p>}
          <div className={p.grid2}>
            <Field label="ফ্ল্যাট নম্বর">
              <input
                value={v.unit_number}
                onChange={set("unit_number")}
                required
              />
            </Field>
            <Field label="তলা">
              <input
                type="number"
                min={0}
                value={v.floor}
                onChange={set("floor")}
              />
            </Field>
            <Field label="ব্লক (ঐচ্ছিক)">
              <input value={v.block} onChange={set("block")} />
            </Field>
            {type === "WHOLE" && (
              <Field label="ফ্ল্যাটের মাসিক ভাড়া (৳)">
                <input
                  inputMode="decimal"
                  value={v.whole_rent}
                  onChange={set("whole_rent")}
                />
              </Field>
            )}
            {type !== "WHOLE" && (
              <Field label="কয়টি রুম">
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={v.rooms}
                  onChange={set("rooms")}
                />
              </Field>
            )}
            {type === "ROOMS" && (
              <Field label="প্রতি রুমের মাসিক ভাড়া (৳)">
                <input
                  inputMode="decimal"
                  value={v.roomRent}
                  onChange={set("roomRent")}
                />
              </Field>
            )}
            {type === "HOSTEL" && (
              <>
                <Field label="প্রতি রুমে কয়টি সিট">
                  <input
                    type="number"
                    min={0}
                    max={12}
                    value={v.seats}
                    onChange={set("seats")}
                  />
                </Field>
                <Field label="প্রতি সিটের মাসিক ভাড়া (৳)">
                  <input
                    inputMode="decimal"
                    value={v.seatRent}
                    onChange={set("seatRent")}
                  />
                </Field>
              </>
            )}
          </div>
          {type !== "WHOLE" && (
            <p className={p.muted}>
              রুম{type === "HOSTEL" ? " ও সিট" : ""} ১, ২, ৩… নম্বরে তৈরি হবে। পরে
              নম্বর, ভাড়া ও অবস্থা আলাদা করে বদলাতে এবং আরও যোগ করতে পারবেন।
            </p>
          )}
          <div className={s.actions}>
            <button className={p.button}>ফ্ল্যাট তৈরি করুন</button>
            <button type="button" className={p.ghost} onClick={close}>
              বাতিল
            </button>
          </div>
        </>
      )}
      {!type && (
        <div className={s.actions}>
          <button type="button" className={p.ghost} onClick={close}>
            বাতিল
          </button>
        </div>
      )}
    </form>
  );
}

export function TreeEditor({
  buildingId,
  tree,
  onChanged,
}: {
  buildingId: number;
  tree: Tree;
  onChanged: () => Promise<unknown> | void;
}): ReactNode {
  const [message, setMessage] = useState<string | null>(null);

  const act: Act = async (fn) => {
    setMessage(null);
    try {
      await fn();
      await onChanged();
      return true;
    } catch (err) {
      setMessage(errorText(err));
      await onChanged(); // put inline edits back to the saved value
      return false;
    }
  };

  const totalSeats = tree.flats.reduce(
    (n, f) => n + f.rooms.reduce((m, r) => m + r.seats.length, 0),
    0,
  );

  return (
    <div className={p.stack}>
      <div className={s.treeHead}>
        <h2 className={p.panelTitle}>
          ফ্ল্যাট ({toBn(tree.flats.length)}টি ফ্ল্যাট, {toBn(totalSeats)}
          টি সিট)
        </h2>
        <p className={p.muted}>
          ভাড়ার ঘরে লিখে বাইরে ক্লিক করলেই সংরক্ষণ হয়।
        </p>
      </div>
      {message && (
        <p className={p.formError} role="alert">
          {message}
        </p>
      )}
      <AddFlat buildingId={buildingId} act={act} />
      {tree.flats.length === 0 && (
        <p className={p.empty}>
          এই বিল্ডিংয়ে এখনো কোনো ফ্ল্যাট নেই। উপরের বোতাম চেপে প্রথম ফ্ল্যাটটি
          যোগ করুন।
        </p>
      )}
      {tree.flats.map((flat) => (
        <FlatCard key={flat.id} flat={flat} act={act} />
      ))}
    </div>
  );
}
