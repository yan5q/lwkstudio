import { useCallback, useEffect, useState } from "react";
import { adminApi } from "@/lib/api";

interface Booking {
  id: string;
  startAt: string;
  name: string;
  email: string;
  phone: string;
  channel: "phone" | "meet";
  topic: string;
  person: "denis" | "ondrej" | "any";
}

const fmt = new Intl.DateTimeFormat("cs-CZ", {
  timeZone: "Europe/Prague", weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit",
});
const WHO = { denis: "Denis", ondrej: "Ondřej", any: "kdokoli" } as const;

/** Upcoming 15-minute calls booked on /rezervace or with the contact form, with a cancel button that frees the slot. */
export function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const load = useCallback(() => adminApi<Booking[]>("/bookings").then(setBookings).catch(() => setBookings([])), []);
  useEffect(() => void load(), [load]);

  const cancel = async (b: Booking) => {
    if (!window.confirm(`Zrušit hovor s ${b.name} (${fmt.format(new Date(b.startAt))})? Termín se znovu uvolní. Klientovi napište sami.`)) return;
    await adminApi(`/bookings/${b.id}`, "DELETE").catch(() => {});
    load();
  };

  return (
    <section className="border border-border bg-card p-4 sm:p-5">
      <h2 className="font-display text-lg font-semibold tracking-tight">Rezervované hovory</h2>
      {!bookings ? (
        <p className="mt-3 text-sm text-muted-foreground">Načítám…</p>
      ) : !bookings.length ? (
        <p className="mt-3 text-sm text-muted-foreground">Žádné nadcházející hovory.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {bookings.map((b) => (
            <li key={b.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-medium">
                  <span className="tabular">{fmt.format(new Date(b.startAt))}</span> · {b.name} · {b.channel === "meet" ? "videohovor" : "telefon"}
                  <span className="label ml-2">volá: {WHO[b.person] ?? "kdokoli"}</span>
                </p>
                <p className="text-muted-foreground">
                  {b.phone && <><a href={`tel:${b.phone}`} className="underline">{b.phone}</a> · </>}
                  <a href={`mailto:${b.email}`} className="underline">{b.email}</a>
                </p>
                {b.topic && <p className="mt-1 whitespace-pre-line text-muted-foreground">{b.topic}</p>}
              </div>
              <button onClick={() => cancel(b)} className="border border-destructive px-3 py-1.5 text-destructive hover:bg-destructive hover:text-destructive-foreground">
                Zrušit
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
