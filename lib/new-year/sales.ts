import "server-only"

import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { campaign, type PaymentDetails } from "./config"

const qrPath = "public/images/qr-code.jpeg"
const qrDigest = "f006a92470089ae18a7b75d470d3852d9c8743c45a34444ebb1e4c4968733c57"
const account = { qr: "/images/qr-code.jpeg", name: "Naveen Behl", upiId: "naveenbehl23@okhdfcbank" }

function matchesApprovedQr() {
  try {
    const image = readFileSync(join(process.cwd(), qrPath))
    return createHash("sha256").update(image).digest("hex") === qrDigest
  } catch {
    return false
  }
}

export function getNewYearSales(now = Date.now()): { closed: boolean; payment: PaymentDetails | null } {
  const closed = process.env.NEW_YEAR_SALES === "closed" || now >= Date.parse(campaign.salesEnd)
  const paymentApproved =
    !closed &&
    process.env.NEW_YEAR_PAYMENTS === "enabled" &&
    process.env.NEW_YEAR_APPROVED_QR === "estate-jpeg-v1" &&
    process.env.NEW_YEAR_APPROVED_PAYEE === account.upiId &&
    process.env.NEW_YEAR_AVAILABILITY_PROCESS === "confirmed" &&
    matchesApprovedQr()

  return { closed, payment: paymentApproved ? account : null }
}
