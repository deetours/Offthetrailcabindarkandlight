import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"

import { BriefActions } from "@/components/new-year/brief-actions"
import { campaign, findRoom, itinerary, money, roomPrices, rooms } from "@/lib/new-year/config"
import { getNewYearSales } from "@/lib/new-year/sales"
import styles from "../campaign.module.css"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "New Year trip brief",
  description: `Itinerary, room comparison and directions for Midnight on Bakrota Ridge, ${campaign.dates}.`,
  alternates: { canonical: `${campaign.url}/trip-brief` },
}

export default async function TripBrief({ searchParams }: { searchParams: Promise<{ room?: string | string[] }> }) {
  const { closed } = getNewYearSales()
  const room = closed ? undefined : findRoom((await searchParams).room)

  return <main className={`${styles.shell} ${styles.brief}`}>
    <nav aria-label="Campaign navigation"><Link className={styles.textLink} href={`${campaign.path}${room ? `?room=${room.id}` : ""}#rooms`}><ArrowLeft size={16} aria-hidden="true" /> Back to {closed ? "the package" : "room comparison"}</Link></nav>
    <p className={styles.eyebrow}>{campaign.dates} · Dalhousie</p>
    <h1>New Year trip brief</h1>
    <p>Midnight on Bakrota Ridge · 1 night · 1 room · 3 guests</p>
    {closed && <p><strong>New Year bookings are closed.</strong></p>}
    <div className={styles.briefFigure}><Image src={campaign.terrace} alt="The terrace at Off The Trail on Bakrota Ridge" fill sizes="(min-width: 900px) 850px, 95vw" /></div>
    <section>
      <h2>The night unfolds</h2>
      <ol className={styles.itinerary}>{itinerary.map((beat, index) => <li key={beat.name} className={index === 2 ? styles.midnight : undefined}><h3>{beat.name}</h3><p>{beat.text}</p></li>)}</ol>
    </section>
    <section>
      <h2>Room comparison</h2>
      <table className={styles.briefTable}>
        <thead><tr><th scope="col">Room</th><th scope="col">Total for three</th><th scope="col">Advance</th><th scope="col">Balance</th></tr></thead>
        <tbody>{rooms.map((item) => {
          const { advance, balance } = roomPrices(item)
          return <tr className={room?.id === item.id ? styles.briefSelected : undefined} key={item.id}><th scope="row">{item.name}{room?.id === item.id && <span className={styles.visuallyHidden}> (Shared room)</span>}</th><td>{money(item.total)}</td><td>{money(advance)}</td><td>{money(balance)}</td></tr>
        })}</tbody>
      </table>
    </section>
    <section><h2>What’s included</h2><ul className={styles.briefList}>{campaign.inclusions.map((item) => <li key={item}>{item}</li>)}</ul></section>
    <section>
      <h2>Getting here</h2>
      <p>{campaign.address}</p>
      <Link className={styles.textLink} href="/stays/dalhousie">Estate and location details <ArrowUpRight size={16} aria-hidden="true" /></Link>
      <BriefActions room={room} closed={closed} />
    </section>
  </main>
}
