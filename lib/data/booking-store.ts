// Simple in-memory store for demo. Data resets on server reload.
export type BookingRecord = {
  id: string
  email: string
  areaId: string
  areaName: string
  price: number
  currency: string
  durationMins: number
  startTimeISO: string
  createdAtISO: string
}

const byEmail = new Map<string, BookingRecord[]>()

export function addBookingToHistory(input: Omit<BookingRecord, "id" | "createdAtISO">): BookingRecord {
  const emailKey = input.email.trim().toLowerCase()
  const record: BookingRecord = {
    id: crypto.randomUUID(),
    createdAtISO: new Date().toISOString(),
    ...input,
  }
  const list = byEmail.get(emailKey) ?? []
  list.unshift(record)
  byEmail.set(emailKey, list)
  return record
}

export function getBookingHistoryByEmail(email: string): BookingRecord[] {
  const emailKey = (email || "").trim().toLowerCase()
  return [...(byEmail.get(emailKey) ?? [])]
}
