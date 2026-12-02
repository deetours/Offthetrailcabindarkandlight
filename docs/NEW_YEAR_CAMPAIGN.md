# New Year 2027 campaign

The landing page is at `/new-year`. The printable trip brief is at `/new-year/trip-brief`. Run `npm run dev` for local review. The package dates are 31 December 2026 to 1 January 2027.

## Availability and payment

The estate team checks availability and replies on WhatsApp before the guest pays. Name the room, the exact 50% advance, and any agreed hold deadline in India Standard Time. If there is no hold, say so explicitly.

> Deluxe Room is available for three guests, 31 December 2026 to 1 January 2027. The advance is ₹3,500. We can hold the room until [date and time IST]. Please send your booking name and UPI transaction reference once paid.

The guest’s checkbox is a reminder to check that reply. The team manages any hold and verifies the advance before replying with the booking confirmation. Guests can use **Already paid? Send payment details** at any time, including after sales close.

Live campaign payments start disabled. The following server settings are for the estate’s approval and launch process. Restart or redeploy the app after changing them.

| Setting | Value and effect |
| --- | --- |
| `NEW_YEAR_PAYMENTS` | Leave unset or set to `disabled` to pause payment while enquiries stay open. Set to `enabled` only after the QR, recipient and availability process are approved. |
| `NEW_YEAR_APPROVED_QR` | `estate-jpeg-v1` identifies the exact repository JPEG. The server checks its SHA-256 before exposing payment actions. A replacement WebP or JPEG needs a fresh decode, recipient review and updated fingerprint. |
| `NEW_YEAR_APPROVED_PAYEE` | Set to the approved UPI ID, `naveenbehl23@okhdfcbank`, after confirming the receiving account with the estate. |
| `NEW_YEAR_AVAILABILITY_PROCESS` | Informational. The page always keeps the WhatsApp availability step before payment. The team must still confirm the room, exact advance and any hold deadline. |
| `NEW_YEAR_SALES` | Set to `closed` when sold out or when the estate wants to stop sales. The campaign also closes automatically at the start of 31 December 2026 IST unless the cutoff in the campaign configuration is revised. |

Before enabling payments, scan the approved QR at its rendered size and confirm the displayed payee and exact intent amount on supported phones. Stop before submitting a transfer. Treat previously shared copies of the static QR separately. Closing the website controls cannot revoke a QR guests already have.

## When sales close

The seasonal estate link disappears. Existing shared links and room parameters still open the campaign archive and trip brief. They show the package information and closed status. Room selection, availability requests and all payment controls are removed. The already-paid handoff and concierge contact remain available.
