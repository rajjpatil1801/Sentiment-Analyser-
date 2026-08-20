export type ParkingArea = {
  id: string
  name: string
  zone: string
  address: string
  capacity: number
  occupied: number
  types: Array<"Student" | "Faculty" | "Staff" | "Visitor">
  timeLimitMinutes: number | null // null = no limit
  allowedHours: string // e.g., "06:00–22:00"
}

export const baseParkingAreas: ParkingArea[] = [
  {
    id: "taj-mahal",
    name: "Taj Mahal East Gate Parking",
    zone: "Agra - Taj Ganj",
    address: "Dharmapuri, Forest Colony, Tajganj, Agra, Uttar Pradesh",
    capacity: 500,
    occupied: 382,
    types: ["Visitor", "Staff"],
    timeLimitMinutes: 120,
    allowedHours: "06:00–22:00",
  },
  {
    id: "gateway-india",
    name: "Gateway of India Parking",
    zone: "Mumbai - Colaba",
    address: "Apollo Bandar, Colaba, Mumbai, Maharashtra",
    capacity: 300,
    occupied: 248,
    types: ["Visitor", "Staff"],
    timeLimitMinutes: 60,
    allowedHours: "06:00–23:00",
  },
  {
    id: "marine-drive",
    name: "Marine Drive Promenade Parking",
    zone: "Mumbai - Marine Lines",
    address: "Netaji Subhash Chandra Bose Rd, Mumbai, Maharashtra",
    capacity: 220,
    occupied: 176,
    types: ["Visitor", "Staff"],
    timeLimitMinutes: 90,
    allowedHours: "05:00–23:00",
  },
  {
    id: "bkc",
    name: "Bandra Kurla Complex Parking",
    zone: "Mumbai - BKC",
    address: "BKC, Bandra East, Mumbai, Maharashtra",
    capacity: 650,
    occupied: 590,
    types: ["Staff", "Visitor"],
    timeLimitMinutes: null,
    allowedHours: "24/7",
  },
  {
    id: "cp-delhi",
    name: "Connaught Place Multi-level Parking",
    zone: "Delhi - CP",
    address: "Connaught Place, New Delhi, Delhi",
    capacity: 400,
    occupied: 312,
    types: ["Visitor", "Staff"],
    timeLimitMinutes: 180,
    allowedHours: "06:00–22:00",
  },
  {
    id: "red-fort",
    name: "Red Fort Visitor Parking",
    zone: "Delhi - Lal Qila",
    address: "Netaji Subhash Marg, Chandni Chowk, Delhi",
    capacity: 250,
    occupied: 201,
    types: ["Visitor", "Staff"],
    timeLimitMinutes: 120,
    allowedHours: "06:00–21:00",
  },
  {
    id: "charminar",
    name: "Charminar Parking",
    zone: "Hyderabad - Charminar",
    address: "Char Kaman, Ghansi Bazaar, Hyderabad, Telangana",
    capacity: 180,
    occupied: 162,
    types: ["Visitor", "Staff"],
    timeLimitMinutes: 60,
    allowedHours: "07:00–22:00",
  },
  {
    id: "mg-road-blr",
    name: "MG Road Parking",
    zone: "Bengaluru - MG Road",
    address: "Mahatma Gandhi Rd, Bengaluru, Karnataka",
    capacity: 200,
    occupied: 118,
    types: ["Visitor", "Staff"],
    timeLimitMinutes: 90,
    allowedHours: "06:00–22:00",
  },
  {
    id: "howrah-station",
    name: "Howrah Station Parking",
    zone: "Kolkata - Howrah",
    address: "Howrah Railway Station, Howrah, West Bengal",
    capacity: 320,
    occupied: 245,
    types: ["Visitor", "Staff"],
    timeLimitMinutes: null,
    allowedHours: "24/7",
  },
  {
    id: "amer-fort",
    name: "Amer Fort Parking",
    zone: "Jaipur - Amer",
    address: "Devisinghpura, Amer, Jaipur, Rajasthan",
    capacity: 260,
    occupied: 199,
    types: ["Visitor", "Staff"],
    timeLimitMinutes: 120,
    allowedHours: "06:00–21:00",
  },
]

export type Booking = {
  bookingId: string
  areaId: string
  userId: string
  createdAt: string
}

export const bookingsStore = new Map<string, Booking[]>() // areaId -> bookings list

export function addBooking(areaId: string, userId: string): Booking {
  const booking: Booking = {
    bookingId: `${areaId}-${userId}-${Date.now()}`,
    areaId,
    userId,
    createdAt: new Date().toISOString(),
  }
  const arr = bookingsStore.get(areaId) ?? []
  arr.push(booking)
  bookingsStore.set(areaId, arr)
  return booking
}

export function getBookingsByArea(areaId: string) {
  return bookingsStore.get(areaId) ?? []
}

export function getBookingsByUser(userId: string) {
  const out: Booking[] = []
  for (const [, list] of bookingsStore.entries()) {
    out.push(...list.filter((b) => b.userId === userId))
  }
  return out
}

/**
 * Apply a small random jitter to 'occupied' to simulate live updates.
 */
export function withLiveOccupancy(areas: ParkingArea[]) {
  const now = new Date().toISOString()
  return areas.map((a) => {
    // jitter between -3 and +3, with a small bias toward staying in range
    const delta = Math.floor(Math.random() * 7) - 3
    const nextOccupied = Math.max(0, Math.min(a.capacity, a.occupied + delta))
    const available = a.capacity - nextOccupied
    return {
      ...a,
      occupied: nextOccupied,
      available,
      lastUpdated: now,
    }
  })
}

/**
 * Live occupancy that subtracts current bookings from availability.
 * Does not mutate base data; treats bookings as occupying a space.
 */
export function withLiveOccupancyWithBookings(areas: ParkingArea[]) {
  const now = new Date().toISOString()
  return areas.map((a) => {
    const delta = Math.floor(Math.random() * 7) - 3
    const jitteredOccupied = Math.max(0, Math.min(a.capacity, a.occupied + delta))

    const bookingsCount = (bookingsStore.get(a.id) ?? []).length
    const effectiveOccupied = Math.max(0, Math.min(a.capacity, jitteredOccupied + bookingsCount))
    const available = Math.max(0, a.capacity - effectiveOccupied)

    return {
      ...a,
      occupied: effectiveOccupied,
      available,
      lastUpdated: now,
      // keep types and other fields intact
    }
  })
}

export type LiveParkingArea =
  | ReturnType<typeof withLiveOccupancy>[number]
  | ReturnType<typeof withLiveOccupancyWithBookings>[number]
