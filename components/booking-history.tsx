"use client"
import useSWR from "swr"
import { useMemo } from "react"

type Props = {
  email: string
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function BookingHistory({ email }: Props) {
  const key = email ? `/api/bookings?email=${encodeURIComponent(email)}` : null
  const { data, error, isLoading } = useSWR(key, fetcher, {
    refreshInterval: 10_000,
    revalidateOnFocus: true,
  })

  const items = useMemo(() => data?.items ?? [], [data])

  return (
    <section
      aria-labelledby="booking-history-heading"
      className="mt-6 rounded-md border bg-card text-card-foreground p-4"
    >
      <h2 id="booking-history-heading" className="text-sm font-medium">
        Your booking history
      </h2>

      {isLoading && <p className="mt-3 text-sm text-muted-foreground">Loading history…</p>}
      {error && <p className="mt-3 text-sm text-destructive">Failed to load history.</p>}

      {!isLoading && !error && items.length === 0 && (
        <p className="mt-3 text-sm text-muted-foreground">No bookings yet.</p>
      )}

      <ul className="mt-3 space-y-2">
        {items.map((b: any) => (
          <li key={b.id} className="rounded-md border bg-background p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-pretty">{b.areaName}</p>
                <p className="text-xs text-muted-foreground">
                  Starts: {new Date(b.startTimeISO).toLocaleString()} • Duration: {b.durationMins}m
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">
                  {Intl.NumberFormat("en-IN", { style: "currency", currency: b.currency || "INR" }).format(
                    b.price || 0,
                  )}
                </p>
                <p className="text-xs text-muted-foreground">Booked: {new Date(b.createdAtISO).toLocaleString()}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
