import type { NextRequest } from "next/server"
import { addBookingToHistory, getBookingHistoryByEmail } from "@/lib/data/booking-store"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const email = searchParams.get("email") || ""
  if (!email || !email.includes("@")) {
    return Response.json({ error: "email query param required" }, { status: 400 })
  }
  const items = getBookingHistoryByEmail(email)
  return Response.json({ email, items })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, areaId, areaName, price, currency = "INR", durationMins, startTimeISO } = body || {}

    if (!email || !email.includes("@")) {
      return Response.json({ error: "Valid email required" }, { status: 400 })
    }
    if (!areaId || !areaName) {
      return Response.json({ error: "areaId and areaName required" }, { status: 400 })
    }
    const parsedPrice = Number(price ?? 0)
    const parsedDuration = Number(durationMins ?? 60)
    const startISO = typeof startTimeISO === "string" && startTimeISO ? startTimeISO : new Date().toISOString()

    const saved = addBookingToHistory({
      email,
      areaId,
      areaName,
      price: isFinite(parsedPrice) ? parsedPrice : 0,
      currency,
      durationMins: isFinite(parsedDuration) ? parsedDuration : 60,
      startTimeISO: startISO,
    })

    return Response.json({ ok: true, booking: saved }, { status: 201 })
  } catch (e: any) {
    return Response.json({ error: e?.message || "Failed to save booking" }, { status: 500 })
  }
}
