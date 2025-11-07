"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { busOptions, type BusOption } from "@/data/busOptions";
import {
  formatCurrency,
  formatTimeRange,
  minutesFromTime,
} from "@/lib/time";

const getDefaultDate = () => {
  const now = new Date();
  now.setDate(now.getDate() + (now.getHours() >= 18 ? 1 : 0));
  return now.toISOString().split("T")[0];
};

const buildRedbusLink = (date: string) => {
  return `https://www.redbus.in/search?fromCityName=Sullia&fromCityId=68535&toCityName=Bangalore&toCityId=122&onward=${date}`;
};

type Filters = {
  origin: string;
  destination: string;
  date: string;
  startTime: string;
  endTime: string;
  seats: number;
};

const defaultFilters: Filters = {
  origin: "Sullia",
  destination: "Bangalore",
  date: getDefaultDate(),
  startTime: "20:00",
  endTime: "23:59",
  seats: 1,
};

const isWithinWindow = (bus: BusOption, startTime: string, endTime: string) => {
  const startMinutes = minutesFromTime(startTime);
  let endMinutes = minutesFromTime(endTime);
  const departureMinutes = minutesFromTime(bus.departureTime);

  if (endMinutes <= startMinutes) {
    endMinutes += 24 * 60;
  }

  const normalizedDeparture =
    departureMinutes < startMinutes
      ? departureMinutes + 24 * 60
      : departureMinutes;

  return normalizedDeparture >= startMinutes && normalizedDeparture <= endMinutes;
};

export default function Home() {
  const [filters, setFilters] = useState<Filters>(defaultFilters);

  const filteredBuses = useMemo(() => {
    return busOptions
      .filter(
        (bus) =>
          isWithinWindow(bus, filters.startTime, filters.endTime) &&
          bus.seatsAvailable >= filters.seats,
      )
      .sort(
        (a, b) =>
          minutesFromTime(a.departureTime) - minutesFromTime(b.departureTime),
      );
  }, [filters.endTime, filters.seats, filters.startTime]);

  const topPick = useMemo(
    () =>
      filteredBuses.reduce<BusOption | null>((best, current) => {
        if (!best) return current;
        if (current.rating === best.rating) {
          return minutesFromTime(current.departureTime) <
            minutesFromTime(best.departureTime)
            ? current
            : best;
        }
        return current.rating > best.rating ? current : best;
      }, null),
    [filteredBuses],
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-900 text-slate-100">
      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 pb-16 pt-12 md:flex-row md:gap-12 md:px-6 lg:px-8">
        <section className="flex-1 space-y-6">
          <header className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-emerald-300">
              redBus Ready
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Overnight buses from Sullia to Bengaluru
            </h1>
            <p className="mt-4 text-sm leading-6 text-slate-200/80 sm:text-base">
              Curated departures between 8 PM and midnight so you can reach
              Bengaluru refreshed in the morning. Review the options, then tap
              straight into redBus with filters pre-applied.
            </p>
          </header>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h2 className="text-lg font-semibold text-white">
              Travel preferences
            </h2>
            <form className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                  Origin
                </span>
                <input
                  value={filters.origin}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      origin: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm font-medium text-white outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/40"
                  placeholder="Origin city"
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                  Destination
                </span>
                <input
                  value={filters.destination}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      destination: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm font-medium text-white outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/40"
                  placeholder="Destination city"
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                  Date
                </span>
                <input
                  type="date"
                  value={filters.date}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      date: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm font-medium text-white outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/40"
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                  Seats needed
                </span>
                <input
                  type="number"
                  min={1}
                  value={filters.seats}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      seats: Number(event.target.value),
                    }))
                  }
                  className="rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm font-medium text-white outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/40"
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                  Earliest departure
                </span>
                <input
                  type="time"
                  value={filters.startTime}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      startTime: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm font-medium text-white outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/40"
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                  Latest departure
                </span>
                <input
                  type="time"
                  value={filters.endTime}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      endTime: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm font-medium text-white outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/40"
                />
              </label>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
                  Departure window
                </p>
                <p className="mt-1 font-medium text-white">
                  {formatTimeRange(filters.startTime, filters.endTime)} ·{" "}
                  {filters.seats} seat{filters.seats > 1 ? "s" : ""} min.
                </p>
              </div>
              <Link
                href={buildRedbusLink(filters.date)}
                target="_blank"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 font-semibold text-emerald-950 transition hover:bg-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                Continue on redBus
                <span aria-hidden>↗</span>
              </Link>
            </div>
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Matching departures
              </h2>
              {filteredBuses.length > 0 && (
                <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs uppercase tracking-wide text-emerald-200">
                  {filteredBuses.length} options
                </span>
              )}
            </div>

            {filteredBuses.length === 0 ? (
              <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-6 text-sm text-amber-100">
                No departures match this window. Try expanding the time range or
                reducing the seat requirement.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBuses.map((bus) => {
                  const isHighlighted = topPick?.id === bus.id;

                  return (
                    <article
                      key={bus.id}
                      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:border-emerald-400/60 hover:bg-white/10 ${
                        isHighlighted ? "ring-2 ring-emerald-400/70" : ""
                      }`}
                    >
                      {isHighlighted && (
                        <span className="absolute right-6 top-6 rounded-full border border-emerald-400/60 bg-emerald-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-200">
                          Top pick
                        </span>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <h3 className="text-xl font-semibold text-white">
                            {bus.operator}
                          </h3>
                          <p className="text-sm text-slate-300">
                            {bus.serviceType} · {bus.partnership}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="rounded-full border border-white/20 bg-black/40 px-3 py-1 text-xs font-medium text-emerald-200">
                            ★ {bus.rating.toFixed(1)} ({bus.reviews})
                          </div>
                          <div className="text-right">
                            <p className="text-xs uppercase tracking-wide text-slate-300">
                              From
                            </p>
                            <p className="text-lg font-semibold text-emerald-200">
                              {formatCurrency(bus.price)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-4">
                        <div>
                          <dt className="text-xs uppercase tracking-wide text-slate-400">
                            Departs
                          </dt>
                          <dd className="mt-1 font-semibold text-white">
                            {bus.departureTime}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wide text-slate-400">
                            Arrives
                          </dt>
                          <dd className="mt-1 font-semibold text-white">
                            {bus.arrivalTime}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wide text-slate-400">
                            Duration
                          </dt>
                          <dd className="mt-1 font-semibold text-white">
                            {bus.duration}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wide text-slate-400">
                            Seats open
                          </dt>
                          <dd className="mt-1 font-semibold text-white">
                            {bus.seatsAvailable}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-slate-200">
                        {bus.amenities.map((amenity) => (
                          <span
                            key={amenity}
                            className="rounded-full border border-white/15 bg-white/10 px-3 py-1"
                          >
                            {amenity}
                          </span>
                        ))}
                      </div>

                      <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                        <div>
                          <h4 className="text-xs uppercase tracking-wide text-slate-400">
                            Boarding
                          </h4>
                          <ul className="mt-2 space-y-2 text-slate-200">
                            {bus.boardingPoints.map((point) => (
                              <li key={`${bus.id}-${point.location}`}>
                                <p className="font-semibold text-white">
                                  {point.time} · {point.location}
                                </p>
                                <p className="text-xs text-slate-300">
                                  {point.landmark}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-xs uppercase tracking-wide text-slate-400">
                            Drop-off
                          </h4>
                          <ul className="mt-2 space-y-2 text-slate-200">
                            {bus.droppingPoints.map((point) => (
                              <li key={`${bus.id}-${point.location}`}>
                                <p className="font-semibold text-white">
                                  {point.time} · {point.location}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                        <p className="text-xs text-slate-300">
                          {bus.cancellationPolicy}
                        </p>
                        <Link
                          href={buildRedbusLink(filters.date)}
                          target="_blank"
                          className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-4 py-2 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:ring-offset-2 focus:ring-offset-slate-900"
                        >
                          Book this service on redBus
                          <span aria-hidden>↗</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </section>

        <aside className="w-full max-w-sm space-y-6 md:sticky md:top-12 md:h-fit">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h3 className="text-lg font-semibold text-white">
              Booking checklist
            </h3>
            <ol className="mt-4 space-y-3 text-sm text-slate-200">
              <li>
                1. Tap{" "}
                <span className="font-semibold text-emerald-200">
                  Continue on redBus
                </span>{" "}
                to load Sullia → Bengaluru.
              </li>
              <li>
                2. Confirm your travel date and set the departure filter to{" "}
                <strong>20:00 – 23:59</strong>.
              </li>
              <li>
                3. Pick your operator, select seats (upper or lower berth), and
                review pickup points.
              </li>
              <li>
                4. Complete passenger details, apply offers if available, and
                pay to lock in the booking.
              </li>
            </ol>
          </div>

          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-6 text-sm text-emerald-100">
            <h3 className="text-lg font-semibold text-emerald-100">
              Insider tips
            </h3>
            <ul className="mt-3 space-y-2">
              <li>
                • Reach the selected boarding point 15 mins early; popular
                sleeper buses depart sharp on time.
              </li>
              <li>
                • Keep a digital copy of ID proofs handy for smoother boarding.
              </li>
              <li>
                • For Bengaluru airport drops, pick a bus terminating at Silk
                Board or Hebbal and switch to airport shuttle.
              </li>
              <li>• Use UPI/cards on redBus to unlock limited-time cashbacks.</li>
            </ul>
          </div>
        </aside>
      </main>
    </div>
  );
}
