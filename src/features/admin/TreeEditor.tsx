"use client";

import {
  ChevronDown,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { formatDate, formatMoney, toBn } from "@/lib/format";
import { api } from "@/lib/auth/client";
import p from "../dashboard/pages/pages.module.css";
import { Field, Pill } from "../dashboard/pages/Ui";
import { errorText, orNull, useApi } from "./adminApi";
import s from "./admin.module.css";
import { CustomerSelect } from "./CustomerSelect";
import { ExtraBillsEditor } from "./ExtraBillsEditor";
import { PhotosPanel } from "./PhotosPanel";
import type { Resident } from "./ops/types";
import {
  flatTypeInfo,
  type ExtraBill,
  type FlatType,
  type Occupant,
  type Status,
  type Tree,
  type TreeFlat,
  type TreeRoom,
  type TreeSeat,
} from "./types";

type Act = (fn: () => Promise<unknown>) => Promise<boolean>;
type AssignCustomer = (
  kind: "seat" | "room" | "flat",
  id: number,
  residentId: number,
) => Promise<boolean>;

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
  withBills,
  onAdd,
}: {
  label: string;
  fields: {
    key: string;
    label: string;
    money?: boolean;
    number?: boolean;
    optional?: boolean;
    defaultValue?: string;
    options?: { value: string; label: string }[];
  }[];
  withBills?: boolean;
  onAdd: (values: Record<string, string>, bills: ExtraBill[]) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const initialVals = () =>
    Object.fromEntries(fields.map((f) => [f.key, f.defaultValue ?? ""]));
  const [vals, setVals] = useState<Record<string, string>>(initialVals);
  const [bills, setBills] = useState<ExtraBill[]>([]);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const cleanBills = bills.filter((b) => b.name.trim() && b.amount !== "");
    const ok = await onAdd(vals, cleanBills);
    setBusy(false);
    if (ok) {
      setVals(initialVals());
      setBills([]);
      setOpen(false);
    }
  }

  if (!open)
    return (
      <button
        type="button"
        className={s.addButton}
        onClick={() => {
          setVals(initialVals());
          setOpen(true);
        }}
      >
        + {label}
      </button>
    );
  return (
    <form onSubmit={submit} className={s.addForm}>
      <div className={s.editFields}>
        {fields.map((f) => (
          <Field key={f.key} label={f.label + (f.optional ? " (ঐচ্ছিক)" : "")}>
            {f.options ? (
              <select
                value={vals[f.key] ?? f.defaultValue ?? ""}
                onChange={(e) =>
                  setVals((v) => ({ ...v, [f.key]: e.target.value }))
                }
              >
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={vals[f.key] ?? ""}
                type={f.number ? "number" : "text"}
                min={f.number ? 0 : undefined}
                inputMode={f.money ? "decimal" : undefined}
                required={!f.optional}
                onChange={(e) =>
                  setVals((v) => ({ ...v, [f.key]: e.target.value }))
                }
              />
            )}
          </Field>
        ))}
      </div>
      {withBills && <ExtraBillsEditor bills={bills} onChange={setBills} />}
      <div className={s.editActions}>
        <button className={p.button} disabled={busy}>
          যোগ করুন
        </button>
        <button
          type="button"
          className={p.ghost}
          onClick={() => setOpen(false)}
        >
          বাতিল
        </button>
      </div>
    </form>
  );
}

function PhotosButton({
  open,
  onClick,
}: {
  open: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`${s.photoBtn} ${open ? s.photoBtnOn : ""}`}
      aria-expanded={open}
      onClick={onClick}
    >
      <ImageIcon size={14} aria-hidden />
      {open ? "ছবি বন্ধ" : "ছবি"}
    </button>
  );
}

function Del({ what, path, act }: { what: string; path: string; act: Act }) {
  return (
    <button
      type="button"
      className={s.iconDeleteBtn}
      aria-label={`${what} মুছুন`}
      title={`${what} মুছুন`}
      onClick={() => {
        if (confirm(`${what} মুছবেন? এটা ফেরানো যাবে না।`))
          void act(() => api.delete(path));
      }}
    >
      <Trash2 size={15} aria-hidden />
    </button>
  );
}

type EditField = {
  key: string;
  label: string;
  value: string;
  options?: { value: string; label: string }[];
  number?: boolean;
  multiline?: boolean;
  optional?: boolean;
};

function EditButton({ onClick, open }: { onClick: () => void; open: boolean }) {
  return (
    <button
      type="button"
      className={s.editButton}
      aria-expanded={open}
      onClick={onClick}
    >
      <Pencil size={14} aria-hidden /> {open ? "বন্ধ করুন" : "এডিট"}
    </button>
  );
}

/** Inline edit form for names / numbers. */
function EditForm({
  fields,
  withBills,
  initialBills,
  onSave,
  onClose,
}: {
  fields: EditField[];
  withBills?: boolean;
  initialBills?: ExtraBill[];
  onSave: (v: Record<string, string>, bills: ExtraBill[]) => Promise<boolean>;
  onClose: () => void;
}) {
  const [vals, setVals] = useState(
    Object.fromEntries(fields.map((f) => [f.key, f.value])),
  );
  const [bills, setBills] = useState<ExtraBill[]>(initialBills ?? []);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const cleanBills = bills.filter((b) => b.name.trim() && b.amount !== "");
    const ok = await onSave(vals, cleanBills);
    setBusy(false);
    if (ok) onClose();
  }
  return (
    <form onSubmit={submit} className={s.editForm}>
      <div className={s.editFields}>
        {fields.map((f) => (
          <div key={f.key} className={f.multiline ? s.editWide : undefined}>
            <Field label={f.label + (f.optional ? " (ঐচ্ছিক)" : "")}>
              {f.options ? (
                <select
                  value={vals[f.key]}
                  onChange={(e) =>
                    setVals((v) => ({ ...v, [f.key]: e.target.value }))
                  }
                >
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : f.multiline ? (
                <textarea
                  rows={3}
                  value={vals[f.key]}
                  onChange={(e) =>
                    setVals((v) => ({ ...v, [f.key]: e.target.value }))
                  }
                />
              ) : (
                <input
                  value={vals[f.key]}
                  type={f.number ? "number" : "text"}
                  min={f.number ? 0 : undefined}
                  required={!f.optional}
                  onChange={(e) =>
                    setVals((v) => ({ ...v, [f.key]: e.target.value }))
                  }
                />
              )}
            </Field>
          </div>
        ))}
      </div>
      {withBills && <ExtraBillsEditor bills={bills} onChange={setBills} />}
      <div className={s.editActions}>
        <button className={p.button} disabled={busy}>
          সংরক্ষণ করুন
        </button>
        <button type="button" className={p.ghost} onClick={onClose}>
          বাতিল
        </button>
      </div>
    </form>
  );
}

function summaryOf(flat: TreeFlat): string {
  if (flat.flat_type === "WHOLE")
    return flat.occupant
      ? "ভাড়ায় আছে"
      : flat.available
        ? "খালি"
        : "ভাড়া দেওয়া যাচ্ছে না";
  const rooms = flat.rooms;
  const seats = rooms.flatMap((r) => r.seats);
  const free = seats.filter((x) => x.available).length;
  return `${toBn(rooms.length)}টি রুম · ${toBn(seats.length)}টি সিট · ${toBn(free)}টি খালি`;
}

function billsBadge(bills?: ExtraBill[]): string | null {
  if (!bills || bills.length === 0) return null;
  const total = bills.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
  return `+${toBn(bills.length)}টি বিল (${formatMoney(total)})`;
}

function SeatRow({
  seat,
  act,
  customers,
  onAssign,
}: {
  seat: TreeSeat;
  act: Act;
  customers: Resident[];
  onAssign: AssignCustomer;
}) {
  const patch = (body: object) =>
    act(() => api.patch(`/admin/seats/${seat.id}/`, body));
  const [editing, setEditing] = useState(false);
  return (
    <div className={s.seatRow}>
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
        {billsBadge(seat.extra_bills) && (
          <Pill tone="neutral">{billsBadge(seat.extra_bills)}</Pill>
        )}
        <EditButton open={editing} onClick={() => setEditing((x) => !x)} />
        <Del
          what={`সিট ${seat.seat_number}`}
          path={`/admin/seats/${seat.id}/`}
          act={act}
        />
        {!seat.occupant && seat.available && (
          <CustomerSelect
            customers={customers}
            label={`সিট ${seat.seat_number}-এ কাস্টমার যোগ করুন`}
            onSelect={(c) => onAssign("seat", seat.id, c.id)}
          />
        )}
        <label className={s.webToggle}>
          <input
            type="checkbox"
            checked={seat.show_on_website !== false}
            onChange={(e) =>
              void patch({ show_on_website: e.target.checked })
            }
          />
          <span>ওয়েবসাইটে দেখান</span>
        </label>
      </div>
      {editing && (
        <EditForm
          withBills
          initialBills={seat.extra_bills}
          fields={[
            { key: "seat_number", label: "সিট নম্বর", value: seat.seat_number },
            {
              key: "size_sqft",
              label: "আয়তন (বর্গফুট)",
              value: seat.size_sqft !== null ? String(seat.size_sqft) : "",
              number: true,
              optional: true,
            },
            {
              key: "attached_bath",
              label: "সংযুক্ত বাথরুম",
              value: String(seat.attached_bath),
              options: [
                { value: "false", label: "নেই" },
                { value: "true", label: "আছে" },
              ],
            },
            {
              key: "balcony",
              label: "বারান্দা",
              value: String(seat.balcony),
              options: [
                { value: "false", label: "নেই" },
                { value: "true", label: "আছে" },
              ],
            },
            {
              key: "ac",
              label: "এসি",
              value: String(seat.ac),
              options: [
                { value: "false", label: "নেই" },
                { value: "true", label: "আছে" },
              ],
            },
            {
              key: "furnishing",
              label: "আসবাব",
              value: seat.furnishing,
              options: [
                { value: "NONE", label: "আসবাব ছাড়া" },
                { value: "SEMI", label: "আংশিক আসবাবসহ" },
                { value: "FULL", label: "সম্পূর্ণ আসবাবসহ" },
              ],
            },
            {
              key: "notes",
              label: "নোট",
              value: seat.notes,
              optional: true,
            },
          ]}
          onClose={() => setEditing(false)}
          onSave={(v, bills) =>
            patch({
              seat_number: v.seat_number.trim(),
              extra_bills: bills,
              size_sqft: v.size_sqft.trim() ? Number(v.size_sqft) : null,
              attached_bath: v.attached_bath === "true",
              balcony: v.balcony === "true",
              ac: v.ac === "true",
              furnishing: v.furnishing,
              notes: (v.notes ?? "").trim(),
            })
          }
        />
      )}
    </div>
  );
}

function RoomBlock({
  room,
  type,
  act,
  customers,
  onAssign,
}: {
  room: TreeRoom;
  type: FlatType;
  act: Act;
  customers: Resident[];
  onAssign: AssignCustomer;
}) {
  const hostel = type === "HOSTEL";
  const [editing, setEditing] = useState(false);
  const [photosOpen, setPhotosOpen] = useState(false);
  const patch = (body: object) =>
    act(() => api.patch(`/admin/rooms/${room.id}/`, body));
  return (
    <div className={s.room}>
      <div className={s.flatHeader}>
        <div className={s.flatMeta}>
          <strong className={s.rowName}>রুম {room.room_number}</strong>
          <StatePill
            occupant={room.occupant}
            available={room.available}
            status={room.status}
            rentable={room.whole_rent !== null}
            hostel={hostel}
          />
          {!hostel && !room.occupant && room.available && (
            <CustomerSelect
              customers={customers}
              label={`রুম ${room.room_number}-এ কাস্টমার যোগ করুন`}
              onSelect={(c) => onAssign("room", room.id, c.id)}
            />
          )}
        </div>
        <div className={s.flatActions}>
          {!hostel && (
            <label className={s.rentLabel}>
              ভাড়া ৳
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
          <PhotosButton
            open={photosOpen}
            onClick={() => setPhotosOpen((x) => !x)}
          />
          <EditButton open={editing} onClick={() => setEditing((x) => !x)} />
          <Del
            what={`রুম ${room.room_number}`}
            path={`/admin/rooms/${room.id}/`}
            act={act}
          />
        </div>
      </div>
      {photosOpen && (
        <div className={s.editPanel}>
          <strong>রুম {room.room_number} এর ছবি</strong>
          <PhotosPanel owner={{ kind: "room", id: room.id }} />
        </div>
      )}
      {editing && (
        <EditForm
          fields={[
            { key: "room_number", label: "রুম নম্বর", value: room.room_number },
            {
              key: "size_sqft",
              label: "আয়তন (বর্গফুট)",
              value: room.size_sqft !== null ? String(room.size_sqft) : "",
              number: true,
              optional: true,
            },
            {
              key: "attached_bath",
              label: "সংযুক্ত বাথরুম",
              value: String(room.attached_bath),
              options: [
                { value: "false", label: "নেই" },
                { value: "true", label: "আছে" },
              ],
            },
            {
              key: "balcony",
              label: "বারান্দা",
              value: String(room.balcony),
              options: [
                { value: "false", label: "নেই" },
                { value: "true", label: "আছে" },
              ],
            },
            {
              key: "ac",
              label: "এসি",
              value: String(room.ac),
              options: [
                { value: "false", label: "নেই" },
                { value: "true", label: "আছে" },
              ],
            },
            {
              key: "furnishing",
              label: "আসবাব",
              value: room.furnishing,
              options: [
                { value: "NONE", label: "আসবাব ছাড়া" },
                { value: "SEMI", label: "আংশিক আসবাবসহ" },
                { value: "FULL", label: "সম্পূর্ণ আসবাবসহ" },
              ],
            },
            {
              key: "description",
              label: "বিবরণ",
              value: room.description,
              multiline: true,
              optional: true,
            },
          ]}
          onClose={() => setEditing(false)}
          onSave={(v) =>
            patch({
              room_number: v.room_number.trim(),
              size_sqft: v.size_sqft.trim() ? Number(v.size_sqft) : null,
              attached_bath: v.attached_bath === "true",
              balcony: v.balcony === "true",
              ac: v.ac === "true",
              furnishing: v.furnishing,
              description: (v.description ?? "").trim(),
            })
          }
        />
      )}
      {hostel && (
        <div className={s.seats}>
          {room.seats.map((seat) => (
            <SeatRow
              key={seat.id}
              seat={seat}
              act={act}
              customers={customers}
              onAssign={onAssign}
            />
          ))}
          <AddInline
            label="সিট"
            withBills
            fields={[
              { key: "seat_number", label: "সিট নম্বর" },
              { key: "rent", label: "ভাড়া (৳)", money: true },
              {
                key: "size_sqft",
                label: "আয়তন (বর্গফুট)",
                number: true,
                optional: true,
              },
              {
                key: "attached_bath",
                label: "সংযুক্ত বাথরুম",
                defaultValue: "false",
                options: [
                  { value: "false", label: "নেই" },
                  { value: "true", label: "আছে" },
                ],
              },
              {
                key: "balcony",
                label: "বারান্দা",
                defaultValue: "false",
                options: [
                  { value: "false", label: "নেই" },
                  { value: "true", label: "আছে" },
                ],
              },
              {
                key: "ac",
                label: "এসি",
                defaultValue: "false",
                options: [
                  { value: "false", label: "নেই" },
                  { value: "true", label: "আছে" },
                ],
              },
              {
                key: "furnishing",
                label: "আসবাব",
                defaultValue: "NONE",
                options: [
                  { value: "NONE", label: "আসবাব ছাড়া" },
                  { value: "SEMI", label: "আংশিক আসবাবসহ" },
                  { value: "FULL", label: "সম্পূর্ণ আসবাবসহ" },
                ],
              },
              { key: "notes", label: "নোট", optional: true },
            ]}
            onAdd={(v, bills) =>
              act(() =>
                api.post("/admin/seats/", {
                  room: room.id,
                  seat_number: v.seat_number.trim(),
                  rent: v.rent,
                  extra_bills: bills,
                  size_sqft: v.size_sqft?.trim() ? Number(v.size_sqft) : null,
                  attached_bath: v.attached_bath === "true",
                  balcony: v.balcony === "true",
                  ac: v.ac === "true",
                  furnishing: v.furnishing || "NONE",
                  notes: (v.notes ?? "").trim(),
                }),
              )
            }
          />
        </div>
      )}
    </div>
  );
}

function FlatCard({
  flat,
  act,
  customers,
  onAssign,
}: {
  flat: TreeFlat;
  act: Act;
  customers: Resident[];
  onAssign: AssignCustomer;
}) {
  const patch = (body: object) =>
    act(() => api.patch(`/admin/flats/${flat.id}/`, body));
  const name = `ফ্ল্যাট ${flat.unit_number}`;
  const info = flatTypeInfo[flat.flat_type];
  const whole = flat.flat_type === "WHOLE";
  // Collapsed by default; a flat with nothing inside starts open so the next step is visible.
  const [open, setOpen] = useState(!whole && flat.rooms.length === 0);
  const [editing, setEditing] = useState(false);
  const [photosOpen, setPhotosOpen] = useState(false);
  return (
    <section className={s.flat}>
      <div className={s.flatHeader}>
        <div className={s.flatMeta}>
          {whole ? (
            <h3 className={s.flatTitle}>
              {name} <small>{toBn(flat.floor)} তলা</small>
            </h3>
          ) : (
            <button
              type="button"
              className={s.flatToggle}
              aria-expanded={open}
              onClick={() => setOpen((x) => !x)}
            >
              <ChevronDown
                size={18}
                aria-hidden
                className={`${s.chev} ${open ? "" : s.chevShut}`}
              />
              <h3 className={s.flatTitle}>
                {name} <small>{toBn(flat.floor)} তলা</small>
              </h3>
            </button>
          )}
          <Pill tone="neutral">{info.title}</Pill>
          {flat.flat_type === "HOSTEL" && flat.hostel_name && (
            <span className={s.summary}>{flat.hostel_name}</span>
          )}
          <span className={s.summary}>{summaryOf(flat)}</span>
          {billsBadge(flat.extra_bills) && (
            <Pill tone="neutral">{billsBadge(flat.extra_bills)}</Pill>
          )}
          {whole && (
            <StatePill
              occupant={flat.occupant}
              available={flat.available}
              status={flat.status}
              rentable
            />
          )}
          {whole && !flat.occupant && flat.available && (
            <CustomerSelect
              customers={customers}
              label={`${name}-এ কাস্টমার যোগ করুন`}
              onSelect={(c) => onAssign("flat", flat.id, c.id)}
            />
          )}
        </div>
        <div className={s.flatActions}>
          {whole && (
            <label className={s.rentLabel}>
              ভাড়া ৳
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
          <PhotosButton
            open={photosOpen}
            onClick={() => setPhotosOpen((x) => !x)}
          />
          <EditButton open={editing} onClick={() => setEditing((x) => !x)} />
          <Del what={name} path={`/admin/flats/${flat.id}/`} act={act} />
          {whole && (
            <label className={s.webToggle}>
              <input
                type="checkbox"
                checked={flat.show_on_website !== false}
                onChange={(e) =>
                  void patch({ show_on_website: e.target.checked })
                }
              />
              <span>ওয়েবসাইটে দেখান</span>
            </label>
          )}
        </div>
      </div>
      {photosOpen && (
        <div className={s.editPanel}>
          <strong>{name} এর ছবি</strong>
          <PhotosPanel owner={{ kind: "flat", id: flat.id }} />
        </div>
      )}
      {editing && (
        <EditForm
          withBills
          initialBills={flat.extra_bills}
          fields={[
            {
              key: "unit_number",
              label: "ফ্ল্যাটের নাম",
              value: flat.unit_number,
            },
            ...(flat.flat_type === "HOSTEL"
              ? [
                  {
                    key: "hostel_name",
                    label: "হোস্টেলের নাম",
                    value: flat.hostel_name ?? "",
                    optional: true,
                  },
                ]
              : []),
            {
              key: "description",
              label: "ফ্ল্যাটের বিবরণ",
              value: flat.description,
              multiline: true,
              optional: true,
            },
            {
              key: "floor",
              label: "তলা",
              value: String(flat.floor),
              number: true,
            },
            {
              key: "size_sqft",
              label: "আয়তন (বর্গফুট)",
              value: flat.size_sqft !== null ? String(flat.size_sqft) : "",
              number: true,
              optional: true,
            },
            {
              key: "bedrooms",
              label: "বেডরুম",
              value: String(flat.bedrooms),
              number: true,
            },
            {
              key: "bathrooms",
              label: "বাথরুম",
              value: String(flat.bathrooms),
              number: true,
            },
            {
              key: "balconies",
              label: "বারান্দা",
              value: String(flat.balconies),
              number: true,
            },
            {
              key: "furnishing",
              label: "আসবাব",
              value: flat.furnishing,
              options: [
                { value: "NONE", label: "আসবাব ছাড়া" },
                { value: "SEMI", label: "আংশিক আসবাবসহ" },
                { value: "FULL", label: "সম্পূর্ণ আসবাবসহ" },
              ],
            },
            ...(flat.rooms.length === 0
              ? [
                  {
                    key: "flat_type",
                    label: "ধরন",
                    value: flat.flat_type,
                    options: (Object.keys(flatTypeInfo) as FlatType[]).map(
                      (k) => ({
                        value: k,
                        label: flatTypeInfo[k].title,
                      }),
                    ),
                  },
                ]
              : []),
          ]}
          onClose={() => setEditing(false)}
          onSave={(v, bills) =>
            patch({
              unit_number: v.unit_number.trim(),
              ...(flat.flat_type === "HOSTEL"
                ? { hostel_name: (v.hostel_name ?? "").trim() }
                : {}),
              extra_bills: bills,
              floor: Number(v.floor) || 0,
              size_sqft: v.size_sqft.trim() ? Number(v.size_sqft) : null,
              bedrooms: Number(v.bedrooms) || 0,
              bathrooms: Number(v.bathrooms) || 0,
              balconies: Number(v.balconies) || 0,
              furnishing: v.furnishing,
              description: (v.description ?? "").trim(),
              ...(v.flat_type ? { flat_type: v.flat_type } : {}),
            })
          }
        />
      )}
      {editing && (
        <div className={s.editPanel}>
          <strong>ফ্ল্যাটের ছবি</strong>
          <PhotosPanel owner={{ kind: "flat", id: flat.id }} />
        </div>
      )}
      {!whole && open && (
        <div className={s.flatBody}>
          {!whole && flat.rooms.length === 0 && (
            <p className={p.muted}>
              এখন &quot;+ রুম&quot; চেপে প্রথম রুমটি যোগ করুন
              {flat.flat_type === "HOSTEL" ? ", তারপর রুমের ভেতরে সিট।" : "।"}
            </p>
          )}
          {flat.rooms.map((room) => (
            <RoomBlock
              key={room.id}
              room={room}
              type={flat.flat_type}
              act={act}
              customers={customers}
              onAssign={onAssign}
            />
          ))}
          {!whole && (
            <AddInline
              label="রুম"
              fields={[
                { key: "room_number", label: "রুম নম্বর" },
                {
                  key: "size_sqft",
                  label: "আয়তন (বর্গফুট)",
                  number: true,
                  optional: true,
                },
                {
                  key: "attached_bath",
                  label: "সংযুক্ত বাথরুম",
                  defaultValue: "false",
                  options: [
                    { value: "false", label: "নেই" },
                    { value: "true", label: "আছে" },
                  ],
                },
                {
                  key: "balcony",
                  label: "বারান্দা",
                  defaultValue: "false",
                  options: [
                    { value: "false", label: "নেই" },
                    { value: "true", label: "আছে" },
                  ],
                },
                {
                  key: "ac",
                  label: "এসি",
                  defaultValue: "false",
                  options: [
                    { value: "false", label: "নেই" },
                    { value: "true", label: "আছে" },
                  ],
                },
                {
                  key: "furnishing",
                  label: "আসবাব",
                  defaultValue: "NONE",
                  options: [
                    { value: "NONE", label: "আসবাব ছাড়া" },
                    { value: "SEMI", label: "আংশিক আসবাবসহ" },
                    { value: "FULL", label: "সম্পূর্ণ আসবাবসহ" },
                  ],
                },
                { key: "description", label: "বিবরণ", optional: true },
              ]}
              onAdd={(v) =>
                act(() =>
                  api.post("/admin/rooms/", {
                    unit: flat.id,
                    room_number: v.room_number.trim(),
                    whole_rent: null,
                    size_sqft: v.size_sqft?.trim()
                      ? Number(v.size_sqft)
                      : null,
                    attached_bath: v.attached_bath === "true",
                    balcony: v.balcony === "true",
                    ac: v.ac === "true",
                    furnishing: v.furnishing || "NONE",
                    description: (v.description ?? "").trim(),
                  }),
                )
              }
            />
          )}
        </div>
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
    hostel_name: "",
    description: "",
    floor: "1",
    size_sqft: "",
    bedrooms: "2",
    bathrooms: "2",
    balconies: "1",
    furnishing: "NONE",
    whole_rent: "",
    rooms: "2",
    roomRent: "",
    seats: "4",
    seatRent: "",
  });
  const [extraBills, setExtraBills] = useState<ExtraBill[]>([]);
  const [image, setImage] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) =>
    setV((x) => ({ ...x, [k]: e.target.value }));

  function close() {
    setOpen(false);
    setType(null);
    setExtraBills([]);
    setImage(null);
    setProblem(null);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!type) return;
    const rooms = type === "WHOLE" ? 0 : Number(v.rooms) || 0;
    const seats = type === "HOSTEL" ? Number(v.seats) || 0 : 0;
    if (type === "WHOLE" && !(Number(v.whole_rent) > 0))
      return setProblem("ফ্ল্যাটের ভাড়া দিন।");
    if (type === "HOSTEL" && seats > 0 && !(Number(v.seatRent) > 0))
      return setProblem("প্রতি সিটের ভাড়া দিন।");
    setProblem(null);
    let createdId: number | null = null;
    await act(async () => {
      const flat = await api.post<{ id: number }>(
        "/admin/flats/quick-create/",
        {
          building: buildingId,
          flat_type: type,
          description: v.description.trim(),
          floor: Number(v.floor) || 0,
          unit_number: v.unit_number.trim(),
          hostel_name: type === "HOSTEL" ? v.hostel_name.trim() : "",
          whole_rent: type === "WHOLE" ? orNull(v.whole_rent) : null,
          extra_bills: extraBills.filter(
            (b) => b.name.trim() && b.amount !== "",
          ),
          size_sqft: v.size_sqft.trim() ? Number(v.size_sqft) : null,
          bedrooms: Number(v.bedrooms) || 0,
          bathrooms: Number(v.bathrooms) || 0,
          balconies: Number(v.balconies) || 0,
          furnishing: v.furnishing,
          rooms: Array.from({ length: rooms }, (_, i) => ({
            room_number: String(i + 1),
            whole_rent: null,
            seats: Array.from({ length: seats }, (_, j) => ({
              seat_number: String(j + 1),
              rent: v.seatRent,
            })),
          })),
        },
      );
      createdId = flat.id;
      if (image) {
        const form = new FormData();
        form.append("image", image);
        form.append("unit", String(flat.id));
        form.append("is_cover", "true");
        await api.request("/admin/photos/", { method: "POST", body: form });
      }
    });
    if (createdId !== null) close();
  }

  if (!open)
    return (
      <div>
        <button type="button" className={p.button} onClick={() => setOpen(true)}>
          <Plus size={16} aria-hidden /> ফ্ল্যাট যোগ করুন
        </button>
      </div>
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
            <Field label="ফ্ল্যাটের নাম">
              <input
                value={v.unit_number}
                onChange={set("unit_number")}
                required
              />
            </Field>
            {type === "HOSTEL" && (
              <Field label="হোস্টেলের নাম (ঐচ্ছিক)">
                <input value={v.hostel_name} onChange={set("hostel_name")} />
              </Field>
            )}
            <Field label="তলা">
              <input
                type="number"
                min={0}
                value={v.floor}
                onChange={set("floor")}
              />
            </Field>
            <Field label="আয়তন (বর্গফুট, ঐচ্ছিক)">
              <input
                type="number"
                min={1}
                value={v.size_sqft}
                onChange={set("size_sqft")}
              />
            </Field>
            <Field label="বেডরুম">
              <input
                type="number"
                min={0}
                value={v.bedrooms}
                onChange={set("bedrooms")}
              />
            </Field>
            <Field label="বাথরুম">
              <input
                type="number"
                min={0}
                value={v.bathrooms}
                onChange={set("bathrooms")}
              />
            </Field>
            <Field label="বারান্দা">
              <input
                type="number"
                min={0}
                value={v.balconies}
                onChange={set("balconies")}
              />
            </Field>
            <Field label="আসবাব">
              <select value={v.furnishing} onChange={set("furnishing")}>
                <option value="NONE">আসবাব ছাড়া</option>
                <option value="SEMI">আংশিক আসবাবসহ</option>
                <option value="FULL">সম্পূর্ণ আসবাবসহ</option>
              </select>
            </Field>
            <Field label="ফ্ল্যাটের ছবি (ঐচ্ছিক)">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] ?? null)}
              />
            </Field>
            <Field label="ফ্ল্যাটের বিবরণ (ঐচ্ছিক)">
              <textarea
                rows={3}
                value={v.description}
                onChange={set("description")}
              />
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
          <ExtraBillsEditor bills={extraBills} onChange={setExtraBills} />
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
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState<FlatType | "ALL">("ALL");
  const residents = useApi<{ results: Resident[] }>(
    "/admin/residents/?page_size=100",
  );
  const customers = residents.data?.results ?? [];

  const act: Act = async (fn) => {
    setMessage(null);
    try {
      await fn();
      await onChanged();
      void residents.reload();
      return true;
    } catch (err) {
      setMessage(errorText(err));
      await onChanged(); // put inline edits back to the saved value
      return false;
    }
  };

  const assignCustomer: AssignCustomer = (kind, id, residentId) =>
    act(() =>
      api.post("/admin/tenancies/", {
        resident: residentId,
        target: { kind, id },
      }),
    );

  const totalSeats = tree.flats.reduce(
    (n, f) => n + f.rooms.reduce((m, r) => m + r.seats.length, 0),
    0,
  );

  const filtered = tree.flats.filter((f) => {
    if (typeFilter !== "ALL" && f.flat_type !== typeFilter) return false;
    const query = q.trim().toLowerCase();
    if (!query) return true;
    return (
      f.unit_number.toLowerCase().includes(query) ||
      f.rooms.some((r) => r.room_number.toLowerCase().includes(query))
    );
  });

  return (
    <div className={p.stack}>
      <div className={s.toolbar}>
        <div className={s.toolbarHead}>
          <div>
            <h2 className={p.panelTitle}>
              ফ্ল্যাট ও রুম ম্যানেজমেন্ট ({toBn(tree.flats.length)}টি ফ্ল্যাট,{" "}
              {toBn(totalSeats)}টি সিট)
            </h2>
            <p className={p.muted}>
              ভাড়ার ঘরে লিখে বাইরে ক্লিক করলেই সাথে সাথে সংরক্ষণ হয়।
            </p>
          </div>
        </div>

        {tree.flats.length > 0 && (
          <div className={s.filterBar}>
            <div className={s.searchWrap}>
              <Search size={15} aria-hidden />
              <input
                className={s.searchInput}
                type="search"
                placeholder="ফ্ল্যাট বা রুম খুঁজুন…"
                aria-label="ফ্ল্যাট বা রুম খুঁজুন"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className={s.filterChips} role="group" aria-label="ফ্ল্যাটের ধরন">
              {(
                [
                  ["ALL", "সব"],
                  ["HOSTEL", "হোস্টেল"],
                  ["WHOLE", "পুরো ফ্ল্যাট"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={`${s.filterChip} ${typeFilter === val ? s.filterChipOn : ""}`}
                  onClick={() => setTypeFilter(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {message && (
        <p className={p.formError} role="alert">
          {message}
        </p>
      )}
      <AddFlat buildingId={buildingId} act={act} />
      {tree.flats.length === 0 && (
        <p className={p.empty}>
          এই বিল্ডিংয়ে এখনো কোনো ফ্ল্যাট নেই। উপরের বোতাম চেপে প্রথম ফ্ল্যাটটি যোগ
          করুন।
        </p>
      )}
      {tree.flats.length > 0 && filtered.length === 0 && (
        <p className={p.empty}>আপনার ফিল্টারের সাথে কোনো ফ্ল্যাট মেলেনি।</p>
      )}
      {filtered.map((flat) => (
        <FlatCard
          key={flat.id}
          flat={flat}
          act={act}
          customers={customers}
          onAssign={assignCustomer}
        />
      ))}
    </div>
  );
}
