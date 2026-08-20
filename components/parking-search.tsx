"use client"

import useSWR from "swr"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Clock, MapPin, Car } from "lucide-react"
import type { LiveParkingArea } from "@/lib/data/parking-areas"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { BookingHistory } from "@/components/booking-history"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function minutesToLabel(mins: number | null) {
  if (mins == null) return "No time limit"
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

function since(ts: string) {
  const secs = Math.floor((Date.now() - new Date(ts).getTime()) / 1000)
  if (secs < 60) return `${secs}s ago`
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  return `${hrs}h ago`
}

export function ParkingSearchResults({ query, userId }: { query: string; userId?: string }) {
  const { toast } = useToast()
  const { data, mutate } = useSWR<{ updatedAt: string; count: number; areas: LiveParkingArea[] }>(
    "/api/parking",
    fetcher,
    {
      refreshInterval: 5000,
      revalidateOnFocus: true,
    },
  )
  const [booking, setBooking] = useState<string | null>(null)
  const [payOpen, setPayOpen] = useState(false)
  const [selectedArea, setSelectedArea] = useState<LiveParkingArea | null>(null)
  const [cardName, setCardName] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [cardExpiry, setCardExpiry] = useState("")
  const [cardCvc, setCardCvc] = useState("")
  const [isPaying, setIsPaying] = useState(false)
  const [email, setEmail] = useState("")

  const results = data?.areas || []
  const normalized = query.trim().toLowerCase()
  const filteredResults = normalized
    ? results.filter((a) => {
        const name = a.name?.toLowerCase() || ""
        const zone = a.zone?.toLowerCase() || ""
        const types = (((a as any).types as string[] | undefined) || []).map((t) => t.toLowerCase())
        return name.includes(normalized) || zone.includes(normalized) || types.some((t) => t.includes(normalized))
      })
    : []

  function computePrice(area: LiveParkingArea) {
    const duration = (area as any).timeLimitMinutes ?? 60
    // Simple INR pricing model: base on duration + capacity premium
    const base = duration <= 60 ? 40 : duration <= 120 ? 60 : 80 // INR
    const capacityPremium = area.capacity > 300 ? 40 : area.capacity > 150 ? 20 : 0
    // Round to nearest 10 for cleaner prices
    const price = Math.round((base + capacityPremium) / 10) * 10
    return price
  }

  function isCardValid() {
    const num = cardNumber.replace(/\s+/g, "")
    const expOk = /^\d{2}\/\d{2}$/.test(cardExpiry)
    const cvcOk = /^\d{3,4}$/.test(cardCvc)
    return cardName.trim().length >= 2 && /^\d{13,19}$/.test(num) && expOk && cvcOk
  }

  function isEmailValid() {
    return /\S+@\S+\.\S+/.test(email)
  }

  function startPayment(area: LiveParkingArea) {
    if (!userId) {
      toast({ title: "Please log in", description: "You must be logged in to book a spot.", variant: "destructive" })
      return
    }
    setSelectedArea(area)
    setPayOpen(true)
  }

  async function confirmPaymentAndBook() {
    if (!selectedArea) return
    if (!isCardValid()) {
      toast({
        title: "Payment details invalid",
        description: "Please check your card info and try again.",
        variant: "destructive",
      })
      return
    }
    if (!isEmailValid()) {
      toast({
        title: "Email required",
        description: "Enter a valid email to save your booking receipt and history.",
        variant: "destructive",
      })
      return
    }
    setIsPaying(true)
    try {
      await new Promise((r) => setTimeout(r, 1200))
      const ok = await handleBook(selectedArea.id)
      if (ok) {
        const price = computePrice(selectedArea)
        const durationMins = (selectedArea as any).timeLimitMinutes ?? 60
        await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            areaId: selectedArea.id,
            areaName: selectedArea.name,
            price,
            currency: "INR",
            durationMins,
            startTimeISO: new Date().toISOString(),
          }),
        })
        toast({ title: "Saved to history", description: "Booking saved to your email history." })
      }
      setPayOpen(false)
      setCardName("")
      setCardNumber("")
      setCardExpiry("")
      setCardCvc("")
      setSelectedArea(null)
    } finally {
      setIsPaying(false)
    }
  }

  async function handleBook(areaId: string): Promise<boolean> {
    if (!userId) {
      toast({ title: "Please log in", description: "You must be logged in to book a spot.", variant: "destructive" })
      return false
    }
    setBooking(areaId)
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ areaId, userId }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast({
          title: "Booking failed",
          description: json.error ?? "Please try another area.",
          variant: "destructive",
        })
        return false
      } else {
        toast({ title: "Spot booked", description: "Your parking spot has been reserved." })
        await mutate()
        return true
      }
    } catch {
      toast({ title: "Network error", description: "Unable to complete booking.", variant: "destructive" })
      return false
    } finally {
      setBooking(null)
    }
  }

  if (!query.trim()) return null

  return (
    <div>
      <Card role="region" aria-label="Search results" className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Live Parking Results</CardTitle>
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-accent animate-pulse" aria-hidden />
            <span>Live, updates every 5s</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {!data ? (
            <div className="text-sm text-muted-foreground">Loading live data…</div>
          ) : filteredResults.length === 0 ? (
            <div className="text-sm text-muted-foreground">
              No matches for “{query}”. Try searching by lot name, zone, or type.
            </div>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredResults.map((a) => {
                const pct = Math.round(((a.capacity - (a as any).available) / a.capacity) * 100)
                const available = (a as any).available as number
                const lastUpdated = (a as any).lastUpdated as string
                const isBooking = booking === a.id

                return (
                  <li key={a.id}>
                    <Card className="h-full">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-sm">{a.name}</CardTitle>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                              <MapPin className="h-3.5 w-3.5" />
                              <span>{a.zone}</span>
                            </div>
                          </div>
                          <div className="flex gap-1 flex-wrap justify-end">
                            {(a as any).types?.map((t: string) => (
                              <Badge key={t} variant="secondary" className="text-[10px]">
                                {t}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-medium flex items-center gap-2">
                            <Car className="h-4 w-4 text-muted-foreground" />
                            <span>
                              {available} available / {a.capacity}
                            </span>
                          </div>
                          <span className={`text-xs ${available > 0 ? "text-accent" : "text-destructive"}`}>
                            {available > 0 ? "Open" : "Full"}
                          </span>
                        </div>
                        <Progress value={pct} aria-label={`Occupancy ${pct}%`} />
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="space-y-1">
                            <div className="text-muted-foreground">Time limit</div>
                            <div className="font-medium">{minutesToLabel(a.timeLimitMinutes as any)}</div>
                          </div>
                          <div className="space-y-1">
                            <div className="text-muted-foreground">Allowed hours</div>
                            <div className="font-medium">{a.allowedHours}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            disabled={available <= 0 || isBooking}
                            onClick={() => startPayment(a as LiveParkingArea)}
                            aria-disabled={available <= 0 || isBooking}
                          >
                            {isBooking ? "Booking..." : available > 0 ? "Pay & Book" : "Full"}
                          </Button>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Updated {since(lastUpdated)}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm payment</DialogTitle>
            <DialogDescription>
              Complete payment to reserve your parking spot. This is a simulated payment for demo purposes.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="text-sm">
              <div className="font-medium">{selectedArea?.name ?? "Selected area"}</div>
              <div className="text-muted-foreground">
                {selectedArea?.zone} •{" "}
                {selectedArea
                  ? `${Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
                      computePrice(selectedArea),
                    )} flat fee`
                  : ""}
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email for receipt/history</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="cardName">Name on card</Label>
              <Input
                id="cardName"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                placeholder="Jane Doe"
                autoComplete="cc-name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="cardNumber">Card number</Label>
              <Input
                id="cardNumber"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4242 4242 4242 4242"
                inputMode="numeric"
                autoComplete="cc-number"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="grid gap-2">
                <Label htmlFor="cardExpiry">Expiry (MM/YY)</Label>
                <Input
                  id="cardExpiry"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  placeholder="12/28"
                  autoComplete="cc-exp"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cardCvc">CVC</Label>
                <Input
                  id="cardCvc"
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                  placeholder="123"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="secondary" onClick={() => setPayOpen(false)} disabled={isPaying}>
              Cancel
            </Button>
            <Button onClick={confirmPaymentAndBook} disabled={isPaying}>
              {isPaying ? "Processing..." : "Pay & Book"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {email && email.includes("@") ? <BookingHistory email={email} /> : null}
    </div>
  )
}
