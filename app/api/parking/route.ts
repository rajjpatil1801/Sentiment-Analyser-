import { NextResponse } from "next/server"
import { baseParkingAreas, withLiveOccupancyWithBookings } from "@/lib/data/parking-areas"

export async function GET() {
  // Simulate processing latency
  await new Promise((r) => setTimeout(r, 150))
  const data = withLiveOccupancyWithBookings(baseParkingAreas)
  return NextResponse.json({
    updatedAt: new Date().toISOString(),
    count: data.length,
    areas: data,
  })
}
