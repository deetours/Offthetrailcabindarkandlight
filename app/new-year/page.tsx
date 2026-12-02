import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowUpRight, ChevronDown } from "lucide-react"

import { BookingFlow } from "@/components/new-year/booking-flow"
import { StoryPhoto } from "@/components/new-year/story-photo"
import { campaign, estateWhatsApp, findRoom, itinerary, money, rooms } from "@/lib/new-year/config"
import { getNewYearSales } from "@/lib/new-year/sales"
import styles from "./campaign.module.css"

export const dynamic = "force-dynamic"

const description = `${campaign.dates} on Bakrota Ridge. New Year’s Eve dinner, bonfire and music, and New Year’s Day breakfast. From ₹6,000 total for three.`
const socialTitle = `${campaign.title} | ${campaign.dates}`

export const metadata: Metadata = {
  title: { absolute: campaign.title },
  description,
  alternates: { canonical: campaign.url },
  openGraph: { title: socialTitle, description, url: campaign.url, type: "website", images: [{ url: campaign.hero, alt: "Off The Trail estate and pines at dusk on Bakrota Ridge" }] },
  twitter: { card: "summary_large_image", title: socialTitle, description, images: [campaign.hero] },
}

const faq = [
  ["How does triple sharing work?", "The package covers one room for three guests for one night. An extra mattress and an electric blanket are included."],
  ["What’s included in the stay?", "Welcome drinks, special New Year’s Eve dinner, bonfire and music, the midnight celebration, and breakfast on 1 January are included."],
  ["How do I confirm my booking after paying?", "Send your booking name and UPI transaction reference on WhatsApp. The estate team verifies your advance and replies with your booking confirmation."],
  ["Who can help with arrival, dietary needs or cancellation?", "Ask the estate team on WhatsApp about directions, dietary requests or the campaign’s cancellation terms."],
]

export default async function NewYearPage({ searchParams }: { searchParams: Promise<{ room?: string | string[] }> }) {
  const { room } = await searchParams
  const sales = getNewYearSales()
  const concierge = estateWhatsApp("Hi Off The Trail, I have a question about Midnight on Bakrota Ridge.")
  const directions = estateWhatsApp("Hi Off The Trail, could you share arrival directions to the estate for Midnight on Bakrota Ridge?")

  return (
    <main className={styles.main}>
      <section className={styles.hero} aria-labelledby="campaign-title">
        <div className={styles.heroImage}>
          <Image src={campaign.hero} alt="The Off The Trail estate lit at dusk beside pines on Bakrota Ridge" fill priority sizes="100vw" />
        </div>
        <div className={styles.heroInner}>
          <header className={styles.masthead}>
            <Link href="/stays/dalhousie" className={styles.wordmark}>OFF THE TRAIL<span>DALHOUSIE</span></Link>
            <Link href="#getting-here" className={styles.mastheadLink}>Getting here <ArrowUpRight size={13} aria-hidden="true" /></Link>
          </header>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>{campaign.dates} <span>· Dalhousie</span></p>
            <h1 id="campaign-title"><span>Last night of the year.</span>{" "}<span>First morning in the mountains.</span></h1>
            <p className={styles.heroDescription}>New Year’s Eve dinner, a bonfire and music, and breakfast on Bakrota Ridge.</p>
            {sales.closed ? <p className={styles.heroOffer}><strong>New Year bookings are closed.</strong></p> : (
              <p className={styles.heroOffer}><strong>From {money(rooms[0].total)} total for three</strong><span>{campaign.advancePercent}% booking advance</span></p>
            )}
            <a id="new-year-hero-action" href="#rooms" className={`${styles.button} ${styles.lightButton}`}>{sales.closed ? "View package details" : "View rooms & prices"} <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      <section className={`${styles.shell} ${styles.invitation}`} aria-labelledby="invitation-title">
        <h2 className={styles.visuallyHidden} id="invitation-title">One night on Bakrota Ridge</h2>
        <dl className={styles.stayFacts}>
          <div><dt>Check-in</dt><dd><time dateTime="2026-12-31">{campaign.checkIn}</time></dd></div>
          <div><dt>Check-out</dt><dd><time dateTime="2027-01-01">{campaign.checkOut}</time></dd></div>
          <div><dt>The stay</dt><dd>1 night · 1 room · 3 guests</dd><dd className={styles.meals}>New Year’s Eve dinner and New Year’s Day breakfast included</dd></div>
        </dl>
      </section>

      <section className={`${styles.shell} ${styles.section} ${styles.story}`} aria-labelledby="itinerary-title">
        <StoryPhoto />
        <div className={styles.storyCopy}>
          <h2 id="itinerary-title">The night unfolds</h2>
          <ol className={styles.itinerary}>
            {itinerary.map((beat, index) => <li key={beat.name} className={index === 2 ? styles.midnight : undefined}><h3>{beat.name}</h3><p>{beat.text}</p></li>)}
          </ol>
        </div>
      </section>

      <BookingFlow initialRoom={sales.closed ? undefined : findRoom(room)?.id} closed={sales.closed} payment={sales.payment} />

      <section className={`${styles.shell} ${styles.section} ${styles.practical}`} aria-labelledby="getting-here">
        <div>
          <h2 id="getting-here" tabIndex={-1}>Getting here and good to know</h2>
          <address>{campaign.address}</address>
          <a className={styles.textLink} href={directions} target="_blank" rel="noreferrer">Ask for arrival directions <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
        <div className={styles.faq}>
          {faq.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={18} aria-hidden="true" /></summary><p>{answer}</p></details>)}
        </div>
      </section>
      <footer className={styles.footer}>
        <div className={styles.shell}>
          <div><Link href="/stays/dalhousie" className={styles.wordmark}>OFF THE TRAIL<span>DALHOUSIE</span></Link><p>Bakrota Ridge, Dalhousie</p></div>
          <a className={`${styles.button} ${styles.lightButton}`} href={concierge} target="_blank" rel="noreferrer">Ask the team on WhatsApp <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </footer>
    </main>
  )
}
