export const campaign = {
  id: "dalhousie-new-year-2027",
  path: "/new-year",
  url: "https://offthetrail.in/new-year",
  title: "New Year 2027 in Dalhousie · Off The Trail",
  dates: "31 December 2026 – 1 January 2027",
  checkIn: "31 December 2026",
  checkOut: "1 January 2027",
  location: "Bakrota Ridge, Dalhousie",
  address: "Bakrota Ridge, Dalhousie, Himachal Pradesh 176304",
  guests: 3,
  advancePercent: 50,
  salesEnd: "2026-12-31T00:00:00+05:30",
  payment: {
    qr: "/images/qr-code.jpeg",
    name: "Naveen Behl",
    upiId: "naveenbehl23@okhdfcbank",
  },
  hero: "/images/offthetrail7.jpeg",
  terrace: "/images/offthetrail8.jpeg",
  inclusions: [
    "One night in one room for three guests on a triple-sharing basis",
    "Welcome drinks",
    "Special New Year’s Eve dinner and New Year’s Day breakfast",
    "Bonfire, music and midnight celebration",
    "Extra mattress and electric blanket",
  ],
} as const

export const rooms = [
  { id: "standard", name: "Standard Room", total: 6000, image: "/images/offthetrail1.jpeg", alt: "Standard room with a timber headboard and window", position: "35% center" },
  { id: "deluxe", name: "Deluxe Room", total: 7000, image: "/images/offthetrail3.jpeg", alt: "Deluxe room with glazed doors beside the bed", position: "55% center" },
  { id: "super-deluxe", name: "Super Deluxe with Balcony", total: 8000, image: "/images/offthetrail5.jpeg", alt: "Super Deluxe room with timber flooring and tall windows", position: "center 52%" },
] as const

export type Room = (typeof rooms)[number]
export type PaymentDetails = { qr: string; name: string; upiId: string }

export const itinerary = [
  { name: "Arrive on the ridge", text: "Settle in with welcome drinks at the estate." },
  { name: "Sit down to dinner", text: "Gather for a special New Year’s Eve dinner." },
  { name: "Stay up till midnight", text: "Spend the evening by the bonfire with music and a midnight celebration." },
  { name: "Wake to breakfast", text: "Start the first morning of 2027 with breakfast on the ridge." },
] as const

export function findRoom(id: unknown) {
  return rooms.find((room) => room.id === id)
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })

export function money(amount: number) {
  return inr.format(amount)
}

export function roomPrices(room: Room) {
  const advance = room.total * campaign.advancePercent / 100
  return { advance, balance: room.total - advance }
}

export function roomLink(room?: Room) {
  return `${campaign.url}${room ? `?room=${room.id}` : ""}#rooms`
}

const estateNumber = "919816315898"

export function estateWhatsApp(message: string) {
  return `https://wa.me/${estateNumber}?text=${encodeURIComponent(message)}`
}

export function availabilityMessage(room?: Room) {
  const selection = room ? ` for ${room.name}` : ""
  return `Hi Off The Trail, could you check availability${selection} for Midnight on Bakrota Ridge (${campaign.dates}, ${campaign.guests} guests)? Please confirm the room, exact advance and any agreed hold deadline.`
}

export function paymentMessage(room: Room, name: string, reference: string) {
  return [
    "Hi Off The Trail, I’m sending my payment details for Midnight on Bakrota Ridge.",
    `Room: ${room.name} · ${campaign.guests} guests`,
    `Check-in: ${campaign.checkIn} · Check-out: ${campaign.checkOut}`,
    `Advance paid: ${money(roomPrices(room).advance)}`,
    `Booking name: ${name}`,
    `UPI transaction reference: ${reference}`,
    "Please verify the advance and confirm the booking.",
  ].join("\n")
}
