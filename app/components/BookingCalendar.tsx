import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { BookingModel } from "~/models/booking";

function pad(n: number) {
  return String(n).padStart(2, "0");
}
function toYMD(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function parseYMD(s: string) {
  return new Date(s + "T00:00:00");
}

export function BookingCalendar({
  value,
  onChange,
  required,
  bookedCounts = {},
  bookingsByDate = {},
  fullyBookedDates = [],
  showBookingDetails = true,
}: {
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  bookedCounts?: Record<string, number>;
  bookingsByDate?: Record<string, BookingModel[]>;
  fullyBookedDates?: string[];
  showBookingDetails?: boolean;
}) {
  const selected = value || "";
  const todayYMD = useMemo(() => toYMD(new Date()), []);
  const [view, setView] = useState(() => {
    const base = selected ? parseYMD(selected) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const year = view.getFullYear();
  const month = view.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: { ymd: string; label: number; muted: boolean; disabled: boolean }[] = [];
  for (let i = 0; i < firstDay; i++) {
    const d = new Date(year, month, 1 - (firstDay - i));
    const ymd = toYMD(d);
    cells.push({ ymd, label: d.getDate(), muted: true, disabled: true });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const ymd = toYMD(new Date(year, month, d));
    const isFullyBooked = fullyBookedDates.includes(ymd);
    cells.push({ ymd, label: d, muted: false, disabled: ymd < todayYMD || isFullyBooked });
  }
  while (cells.length % 7 !== 0) {
    const n = cells.length - firstDay - daysInMonth + 1;
    const d = new Date(year, month + 1, n);
    const ymd = toYMD(d);
    cells.push({ ymd, label: d.getDate(), muted: true, disabled: true });
  }

  const monthLabel = view.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const selectedDate = selected ? parseYMD(selected) : null;
  const getCount = (ymd: string) => {
    if (bookingsByDate[ymd]?.length) return bookingsByDate[ymd].reduce((s, b) => s + (Number(b.people) || 1), 0);
    return bookedCounts[ymd] || 0;
  };
  const selectedBookings = selected ? bookingsByDate[selected] || [] : [];
  const selectedCount = getCount(selected);
  const selectedTotalGuests = selectedBookings.length ? selectedBookings.reduce((s, b) => s + (Number(b.people) || 0), 0) : selectedCount;

  return (
    <div className="border border-zinc-200 bg-white rounded-none">
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <p className="text-[13px] font-medium tracking-tight text-zinc-900">{monthLabel}</p>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setView(new Date(year, month - 1, 1))} className="size-7 grid place-items-center hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 transition rounded-none">
            <ChevronLeft size={16} strokeWidth={1.75} />
          </button>
          <button type="button" onClick={() => setView(new Date(year, month + 1, 1))} className="size-7 grid place-items-center hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 transition rounded-none">
            <ChevronRight size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <div className="px-2 pb-3">
        <div className="grid grid-cols-7 mb-1">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((w) => (
            <div key={w} className="text-center text-[11px] tracking-widest font-medium text-zinc-400 py-1.5">
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-1">
          {cells.map((c) => {
            const isSelected = selected === c.ymd;
            const isToday = c.ymd === todayYMD;
            const count = getCount(c.ymd);
            const hasBooking = count > 0 && !c.muted;
            const isFullyBooked = fullyBookedDates.includes(c.ymd);
            const bookings = bookingsByDate[c.ymd] || [];
            const tooltip = hasBooking ? bookings.length ? bookings.map((b) => `${b.firstName} ${b.lastName} · ${b.people} guests`).join("\n") : `${count} guest${count > 1 ? "s" : ""} booked` : undefined;
            const statusText = c.muted ? "" : isFullyBooked ? "Fully booked" : c.disabled ? "Past date" : hasBooking ? `Booked: ${count} guests` : "Available";
            return (
              <button
                key={c.ymd}
                type="button"
                disabled={c.disabled}
                onClick={() => onChange(c.ymd)}
                title={tooltip || statusText}
                aria-label={`${c.ymd}${statusText ? `, ${statusText}` : ""}`}
                className={[
                  "mx-auto size-9 flex flex-col items-center justify-center transition-all duration-150 rounded-none relative",
                  isSelected ? "bg-zinc-900 text-white" : c.muted ? "text-zinc-300 cursor-default" : c.disabled && !isFullyBooked ? "text-zinc-300 cursor-not-allowed line-through decoration-zinc-300" : hasBooking || isFullyBooked ? "bg-amber-50 text-amber-900 cursor-not-allowed" : "bg-emerald-50 text-emerald-900 hover:bg-emerald-100",
                  !isSelected && isToday ? "ring-1 ring-zinc-900 ring-inset" : "",
                ].join(" ")}
              >
                <span className="text-[13px] leading-none">{c.label}</span>
                {!c.muted && (!c.disabled || isFullyBooked) && <span className={["mt-0.5 h-1 w-1 rounded-full", isSelected ? "bg-white" : hasBooking || isFullyBooked ? "bg-amber-500" : "bg-emerald-500"].join(" ")} />}
                {hasBooking && !isSelected && <span className="absolute -top-1 -right-1 text-[9px] leading-none bg-amber-500 text-white px-1 py-0.5 min-w-[14px] text-center rounded-full">{count}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mx-4 border-t border-zinc-100 py-3 flex flex-wrap items-center gap-2">
        {selectedDate ? (
          <>
            <span className="size-1.5 bg-zinc-900 shrink-0 rounded-none" />
            <span className="text-xs text-zinc-700">
              {selectedDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
            </span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${selectedCount > 0 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
              {selectedCount > 0 ? "Booked" : "Available"}
            </span>
            {selectedCount > 0 && <span className="text-xs text-zinc-500">· {selectedBookings.length ? `${selectedBookings.length} booking${selectedBookings.length > 1 ? "s" : ""} · ${selectedTotalGuests} guest${selectedTotalGuests > 1 ? "s" : ""}` : `${selectedCount} booked`}</span>}
            <button type="button" onClick={() => onChange("")} className="ml-auto text-xs font-medium text-zinc-400 hover:text-zinc-900 transition">
              Clear
            </button>
          </>
        ) : (
          <span className="text-xs text-zinc-400">No date selected</span>
        )}
      </div>

      {selectedBookings.length > 0 && showBookingDetails && (
        <div className="mx-4 border-t border-zinc-100 py-3 space-y-2 max-h-32 overflow-auto">
          <p className="text-[11px] tracking-widest font-medium text-zinc-400">BOOKINGS ON THIS DATE</p>
          {selectedBookings.map((b) => (
            <div key={b.id} className="flex items-center justify-between bg-zinc-50 px-2 py-1.5 rounded-none border border-zinc-100">
              <span className="text-xs text-zinc-700 truncate">{b.firstName} {b.lastName} · {b.people} guest{b.people > 1 ? "s" : ""}</span>
              <span className="text-[11px] text-zinc-500 shrink-0 ml-2">{b.status}</span>
            </div>
          ))}
        </div>
      )}

      {selectedBookings.length > 0 && !showBookingDetails && (
        <div className="mx-4 border-t border-zinc-100 py-3">
          <p className="text-[11px] tracking-widest font-medium text-zinc-400">EXISTING BOOKINGS</p>
          <p className="mt-1 text-xs text-zinc-600">
            {selectedBookings.length} booking{selectedBookings.length === 1 ? "" : "s"} · {selectedTotalGuests} guest{selectedTotalGuests === 1 ? "" : "s"} already booked on this date
          </p>
        </div>
      )}

      {required && <input type="hidden" name="date" value={value} required={!!required && !value} onChange={() => {}} />}
    </div>
  );
}
