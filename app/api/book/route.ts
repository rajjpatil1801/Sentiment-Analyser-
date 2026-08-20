import { NextResponse } from "next/server"
import {
  baseParkingAreas,
  addBooking,
  getBookingsByArea,
  getBookingsByUser,
  withLiveOccupancyWithBookings,
} from "@/lib/data/parking-areas"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const userId = searchParams.get("userId")
  const areaId = searchParams.get("areaId")

  if (userId) {
    return NextResponse.json({ bookings: getBookingsByUser(userId) })
  }
  if (areaId) {
    return NextResponse.json({ bookings: getBookingsByArea(areaId) })
  }
  // optional summary
  const live = withLiveOccupancyWithBookings(baseParkingAreas)
  return NextResponse.json({ areas: live })
}

export async function POST(req: Request) {
  try {
    const { areaId, userId } = await req.json()

    if (!areaId || !userId) {
      return NextResponse.json({ error: "areaId and userId are required" }, { status: 400 })
    }

    const area = baseParkingAreas.find((a) => a.id === areaId)
    if (!area) {
      return NextResponse.json({ error: "Area not found" }, { status: 404 })
    }

    // Check current live availability before booking
    const live = withLiveOccupancyWithBookings(baseParkingAreas)
    const liveArea = live.find((a) => a.id === areaId)
    const available = (liveArea as any)?.available ?? 0

    if (available <= 0) {
      return NextResponse.json({ error: "No available spaces in this area" }, { status: 409 })
    }

    const booking = addBooking(areaId, userId)
    return NextResponse.json({ ok: true, booking })
  } catch (e) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}
