"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowDown, ArrowRight, ArrowUpRight, Check, LockKeyhole, Share2 } from "lucide-react"

import { trackEvent, type AnalyticsEvent } from "@/lib/analytics"
import { availabilityMessage, campaign, estateWhatsApp, findRoom, money, paymentMessage, roomLink, roomPrices, rooms, type PaymentDetails, type Room } from "@/lib/new-year/config"
import styles from "@/app/new-year/campaign.module.css"

type Stage = "rooms" | "checkout" | "handoff"
type State = { room?: Room["id"]; stage: Stage }
type CampaignEvent = Extract<AnalyticsEvent, { campaign: typeof campaign.id }>
const storageKey = "offthetrail:new-year:2027:v1"

function trackCampaign(action: CampaignEvent["action"], room?: Room, context?: CampaignEvent["context"]) {
  trackEvent({ action, category: "engagement", campaign: campaign.id, room: room?.id, context })
}

function jumpTo(id: string) {
  requestAnimationFrame(() => {
    const target = document.getElementById(id)
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: "start" })
  })
}

function useCopy() {
  const [feedback, setFeedback] = useState<{ label: string; value?: string }>()
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy(value: string, success: string) {
    clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(value)
      setFeedback({ label: success })
      timer.current = setTimeout(() => setFeedback(undefined), 2200)
      return true
    } catch {
      setFeedback({ label: "Select and copy the text below.", value })
      return false
    }
  }

  return { copy, feedback }
}

function CopyFeedback({ feedback }: { feedback?: { label: string; value?: string } }) {
  return <>
    <span role="status" className={feedback ? styles.feedback : styles.visuallyHidden}>{feedback?.label}</span>
    {feedback?.value && <textarea className={styles.input} aria-label="Text to copy" value={feedback.value} readOnly onFocus={(event) => event.currentTarget.select()} />}
  </>
}

function PriceList({ room }: { room: Room }) {
  const { advance, balance } = roomPrices(room)
  return <dl className={styles.prices}>
    <div><dt>Total for three</dt><dd>{money(room.total)}</dd></div>
    <div><dt>50% advance</dt><dd>{money(advance)}</dd></div>
    <div><dt>Balance</dt><dd>{money(balance)}</dd></div>
  </dl>
}

function SharePanel({ room }: { room?: Room }) {
  const { copy, feedback } = useCopy()
  const url = roomLink(room)
  const details = room
    ? `${room.name} · ${money(room.total)} total for three · ${money(roomPrices(room).advance)} advance`
    : `From ${money(rooms[0].total)} total for three · ${campaign.advancePercent}% advance`
  const text = `New Year on Bakrota Ridge, Dalhousie · ${campaign.dates}\n${details}`
  const brief = `${campaign.path}/trip-brief${room ? `?room=${room.id}` : ""}`

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: campaign.title, text, url })
        trackCampaign("new_year_shared", room, "group")
        return
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return
      }
    }
    await copyLink()
  }

  async function copyLink() {
    if (await copy(url, "Link copied")) trackCampaign("new_year_shared", room, "group")
  }

  return <section className={styles.sharePanel} aria-labelledby="group-title">
    <div className={styles.sharePhoto}><Image src={campaign.terrace} alt="" fill sizes="(min-width: 768px) 250px, 100vw" /></div>
    <div className={styles.shareContent}>
      <h3 id="group-title">Send the plan to your group</h3>
      <p>Give everyone the itinerary, room prices and directions in one place.</p>
      <div className={styles.actions}>
        <button type="button" className={`${styles.button} ${styles.outlineButton}`} onClick={share}><Share2 size={16} aria-hidden="true" />{feedback?.label === "Link copied" ? "Link copied" : "Share with your group"}</button>
        <Link className={styles.textLink} href={brief}>View the New Year trip brief <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className={styles.copyActions}>
        <button type="button" className={styles.textLink} onClick={copyLink}>Copy trip link</button>
        <button type="button" className={styles.textLink} onClick={async () => { if (await copy(`${text}\n${url}`, "Trip details copied")) trackCampaign("new_year_shared", room, "group") }}>Copy trip details</button>
      </div>
      <CopyFeedback feedback={feedback} />
    </div>
  </section>
}

function Checkout({ room, payment, onChangeRoom, onAlreadyPaid }: {
  room: Room; payment: PaymentDetails | null; onChangeRoom: () => void; onAlreadyPaid: () => void
}) {
  const [confirmed, setConfirmed] = useState(false)
  const [upiAttempted, setUpiAttempted] = useState(false)
  const { copy, feedback } = useCopy()
  const { advance, balance } = roomPrices(room)
  const intent = payment ? `upi://pay?${new URLSearchParams({ pa: payment.upiId, pn: payment.name, am: advance.toFixed(2), cu: "INR", tn: "Midnight on Bakrota Ridge" })}` : ""

  return <section className={styles.checkout} aria-labelledby="new-year-checkout">
    <div className={`${styles.shell} ${styles.checkoutGrid}`}>
      <div className={styles.checkoutSummary}>
        <h2 id="new-year-checkout" tabIndex={-1}>Pay your 50% advance</h2>
        <p className={styles.orderRoom}>{room.name}</p>
        <p className={styles.orderDates}>{campaign.dates} · {campaign.guests} guests</p>
        <button type="button" className={styles.textLink} onClick={onChangeRoom}>Change room</button>
        <dl className={styles.orderPrices}>
          <div className={styles.due}><dt>50% advance due</dt><dd>{money(advance)}</dd></div>
          <div><dt>Package total</dt><dd>{money(room.total)}</dd></div>
          <div><dt>Remaining balance</dt><dd>{money(balance)}</dd></div>
        </dl>
      </div>
      <div className={styles.checkoutBody}>
        <h3>Check availability before paying</h3>
        <p>The estate team will reply with your room, the exact advance and any agreed hold deadline.</p>
        <a className={`${styles.button} ${payment && confirmed ? styles.outlineButton : styles.darkButton}`} href={estateWhatsApp(availabilityMessage(room))} target="_blank" rel="noreferrer" onClick={() => trackCampaign("new_year_whatsapp_attempt", room, "availability")}>Check availability on WhatsApp <ArrowUpRight size={16} aria-hidden="true" /></a>
        <div className={styles.acknowledgment}>
          <label><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} /> <span>I’ve checked the team’s reply for this room and amount.</span></label>
          <p>This is a reminder. Any hold comes from the estate team.</p>
        </div>
        {payment && confirmed ? <div className={styles.paymentMethods}>
          <div>
            <h3>Pay {money(advance)} to {payment.name}</h3>
            <p className={styles.upiId}>{payment.upiId}</p>
            <a className={`${styles.button} ${styles.darkButton}`} href={intent} onClick={() => { setUpiAttempted(true); trackCampaign("new_year_upi_attempt", room, "payment") }}>Open UPI app <ArrowUpRight size={16} aria-hidden="true" /></a>
            <div className={styles.copyActions}>
              <button type="button" className={styles.textLink} onClick={() => copy(payment.upiId, "UPI ID copied")}>Copy UPI ID</button>
              <button type="button" className={styles.textLink} onClick={() => copy(String(advance), "Amount copied")}>Copy amount</button>
            </div>
            <CopyFeedback feedback={feedback} />
          </div>
          <figure className={styles.qr}><Image src={payment.qr} alt={`Static UPI QR for ${payment.name}`} width={921} height={1280} unoptimized /><figcaption>Scan the QR and enter {money(advance)}.</figcaption></figure>
        </div> : <div className={styles.paymentNotice}>
          <LockKeyhole size={18} aria-hidden="true" />
          <div><strong>{payment ? "Check the team’s reply to continue" : "UPI payment is currently unavailable"}</strong><p>{payment ? "Review the room and amount before sending your advance." : "You can check availability with the estate team on WhatsApp."}</p></div>
        </div>}
        <button type="button" className={styles.textLink} onClick={onAlreadyPaid}>{upiAttempted ? "Send payment details if you paid" : "Already paid? Send payment details"} <ArrowRight size={16} aria-hidden="true" /></button>
      </div>
    </div>
  </section>
}

function PaymentHandoff({ room, onSelect }: { room?: Room; onSelect: (room?: Room) => void }) {
  const [name, setName] = useState("")
  const [reference, setReference] = useState("")
  const [prepared, setPrepared] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const { copy, feedback } = useCopy()
  const message = room && name.trim() && reference.trim() ? paymentMessage(room, name.trim(), reference.trim()) : undefined

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    const form = event.currentTarget
    if (!message || !room) {
      const field = !room ? "paidRoom" : !name.trim() ? "bookingName" : "transactionReference"
      const target = form.elements.namedItem(field)
      if (target instanceof HTMLElement) target.focus()
      return
    }
    trackCampaign("new_year_whatsapp_attempt", room, "payment")
    window.open(estateWhatsApp(message), "_blank", "noopener,noreferrer")
    setPrepared(true)
  }

  return <section className={styles.handoff} aria-labelledby="new-year-handoff">
    <div className={`${styles.shell} ${styles.checkoutGrid}`}>
      <div><h2 id="new-year-handoff" tabIndex={-1}>Send payment details</h2>
        {room && <><p className={styles.orderRoom}>{room.name} · {money(roomPrices(room).advance)}</p><p className={styles.orderDates}>{campaign.dates} · {campaign.guests} guests</p></>}
        <p>The estate team verifies your advance and confirms your booking on WhatsApp.</p>
      </div>
      <form className={styles.paymentForm} onSubmit={submit} noValidate>
        <div>
          <label htmlFor="new-year-paid-room">Room you paid for</label>
          <select className={styles.input} id="new-year-paid-room" name="paidRoom" required value={room?.id ?? ""} aria-invalid={submitted && !room} aria-describedby={submitted && !room ? "new-year-room-error" : undefined} onChange={(event) => { onSelect(findRoom(event.target.value)); setPrepared(false) }}>
            <option value="">Choose your room</option>
            {rooms.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          {submitted && !room && <p className={styles.error} id="new-year-room-error">Choose the room you paid for.</p>}
        </div>
        <div><label htmlFor="new-year-booking-name">Booking name</label>
          <input className={styles.input} id="new-year-booking-name" name="bookingName" autoComplete="name" required maxLength={100} value={name} aria-invalid={submitted && !name.trim()} aria-describedby={submitted && !name.trim() ? "new-year-name-error" : undefined} onChange={(event) => { setName(event.target.value); setPrepared(false) }} />
          {submitted && !name.trim() && <p className={styles.error} id="new-year-name-error">Enter the name on the booking.</p>}
        </div>
        <div><label htmlFor="new-year-upi-reference">UPI transaction reference</label>
          <input className={styles.input} id="new-year-upi-reference" name="transactionReference" autoComplete="off" autoCapitalize="none" spellCheck={false} required maxLength={80} value={reference} aria-invalid={submitted && !reference.trim()} aria-describedby={submitted && !reference.trim() ? "new-year-reference-error" : "new-year-reference-help"} onChange={(event) => { setReference(event.target.value); setPrepared(false) }} />
          {submitted && !reference.trim() ? <p className={styles.error} id="new-year-reference-error">Enter the reference from your UPI app.</p> : <p className={styles.fieldHelp} id="new-year-reference-help">Find this in your UPI app’s transaction details.</p>}
        </div>
        <p className={styles.handoffNote}>Send the prepared message in WhatsApp and attach your receipt there if needed.</p>
        <button type="submit" className={`${styles.button} ${styles.darkButton}`}>Open WhatsApp <ArrowUpRight size={16} aria-hidden="true" /></button>
        {prepared && message && <div className={styles.prepared} role="status"><strong>Continue in WhatsApp</strong><p>Tap Send in WhatsApp. Look for a confirmation reply from the estate team.</p></div>}
        {message && <button type="button" className={styles.textLink} onClick={() => copy(message, "Payment message copied")}>Copy payment message</button>}
        <CopyFeedback key={message} feedback={feedback?.value && feedback.value !== message ? undefined : feedback} />
      </form>
    </div>
  </section>
}

export function BookingFlow({ initialRoom, closed, payment }: { initialRoom?: Room["id"]; closed: boolean; payment: PaymentDetails | null }) {
  const router = useRouter()
  const [state, setState] = useState<State>({ room: initialRoom, stage: "rooms" })
  const [showBar, setShowBar] = useState(false)
  const room = findRoom(state.room)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null")
      if (!saved) return
      const savedRoom = findRoom(saved.room)?.id
      if (initialRoom && initialRoom !== savedRoom) return
      if (closed || Date.now() >= Date.parse(campaign.salesEnd)) {
        localStorage.removeItem(storageKey)
        return
      }
      const stage = saved.stage === "handoff" || (saved.stage === "checkout" && savedRoom) ? saved.stage : "rooms"
      setState({ room: savedRoom ?? initialRoom, stage })
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
      if (navigation?.type === "reload" && stage !== "rooms") {
        requestAnimationFrame(() => document.getElementById(`new-year-${stage}`)?.scrollIntoView({ block: "start" }))
      }
    } catch {
      // The flow also works without browser storage.
    }
  }, [closed, initialRoom])

  useEffect(() => {
    if (!payment || state.stage !== "checkout") return
    function refreshPaymentStatus() {
      if (document.visibilityState === "visible") router.refresh()
    }
    document.addEventListener("visibilitychange", refreshPaymentStatus)
    return () => document.removeEventListener("visibilitychange", refreshPaymentStatus)
  }, [payment, router, state.stage])

  useEffect(() => {
    if (closed || state.stage !== "rooms" || !("IntersectionObserver" in window)) return
    const hero = document.getElementById("new-year-hero-action")
    const primary = document.getElementById("new-year-room-action")
    if (!hero || !primary) return
    const observer = new IntersectionObserver(() => {
      const button = primary.getBoundingClientRect()
      const inView = button.top < window.innerHeight - 74 && button.bottom > 0
      setShowBar(hero.getBoundingClientRect().bottom <= 0 && !inView)
    }, { rootMargin: "0px 0px -74px 0px" })
    observer.observe(hero)
    observer.observe(primary)
    return () => observer.disconnect()
  }, [closed, state.room, state.stage])

  function update(next: State) {
    setState(next)
    if (closed) return
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* storage is optional */ }
  }

  function openCheckout() {
    if (!room || closed) return jumpTo("rooms")
    update({ room: room.id, stage: "checkout" })
    trackCampaign("new_year_checkout_opened", room)
    jumpTo("new-year-checkout")
  }

  function openHandoff() {
    update({ room: room?.id, stage: "handoff" })
    jumpTo("new-year-handoff")
  }

  return <>
    <section className={`${styles.shell} ${styles.section} ${styles.roomSection}`} aria-labelledby="rooms">
      <div className={styles.roomIntro}>
        <h2 id="rooms" tabIndex={-1}>{closed ? "The New Year package" : "Choose your room"}</h2>
        <p>{closed ? "Bookings for this package are closed." : "Limited rooms available"}</p>
      </div>
      <fieldset className={styles.roomFieldset} disabled={closed}>
        <legend className={styles.visuallyHidden}>{closed ? "Campaign room prices" : "Select one room"}</legend>
        <div className={styles.roomGrid}>
          {rooms.map((item) => {
            const cardBody = <>
              <div className={styles.roomPhoto}><Image src={item.image} alt={item.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 40vw, 90vw" style={{ objectPosition: item.position }} /></div>
              <div className={styles.roomBody}><h3 id={`new-year-room-${item.id}`}>{item.name}</h3><PriceList room={item} /></div>
            </>
            if (closed) return <article key={item.id} className={styles.roomCard}>{cardBody}</article>
            return <label key={item.id} className={styles.roomCard} data-selected={room?.id === item.id}>
              <input className={styles.roomRadio} type="radio" name="newYearRoom" value={item.id} aria-labelledby={`new-year-room-${item.id}`} checked={room?.id === item.id} onChange={() => { update({ room: item.id, stage: "rooms" }); trackCampaign("new_year_room_selected", item) }} />
              <span className={styles.roomIndicator} aria-hidden="true">{room?.id === item.id && <Check size={14} />}</span>
              {cardBody}
            </label>
          })}
        </div>
      </fieldset>
      <div className={styles.roomsBottom}>
        <div><h3>Included with every room</h3><ul>{campaign.inclusions.map((item) => <li key={item}>{item}</li>)}</ul></div>
        <div className={styles.roomContinue}>
          {!closed && <button id="new-year-room-action" type="button" className={`${styles.button} ${styles.darkButton}`} disabled={!room} onClick={openCheckout}>Continue with this room <ArrowRight size={17} aria-hidden="true" /></button>}
          <button type="button" className={styles.textLink} onClick={openHandoff}>Already paid? Send payment details <ArrowRight size={16} aria-hidden="true" /></button>
        </div>
      </div>
      {!closed && <SharePanel key={room?.id ?? ""} room={room} />}
    </section>
    {!closed && state.stage === "checkout" && room && <Checkout key={room.id} room={room} payment={payment} onAlreadyPaid={openHandoff} onChangeRoom={() => { update({ room: room.id, stage: "rooms" }); jumpTo("rooms") }} />}
    {state.stage === "handoff" && <PaymentHandoff room={room} onSelect={(selected) => update({ room: selected?.id, stage: "handoff" })} />}
    {!closed && showBar && state.stage === "rooms" && <div className={styles.mobileBar}>
      <p>{room ? <><strong>{money(room.total)}</strong> total for three</> : <><strong>From {money(rooms[0].total)}</strong> for three</>}</p>
      <button type="button" className={`${styles.button} ${styles.lightButton}`} onClick={openCheckout}>{room ? "Continue with this room" : "View rooms & prices"} {room ? <ArrowRight size={15} aria-hidden="true" /> : <ArrowDown size={15} aria-hidden="true" />}</button>
    </div>}
  </>
}
