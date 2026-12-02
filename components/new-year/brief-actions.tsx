"use client"

import { useEffect, useRef } from "react"
import { ArrowUpRight } from "lucide-react"
import { trackEvent, type AnalyticsEvent } from "@/lib/analytics"
import { availabilityMessage, campaign, estateWhatsApp, type Room } from "@/lib/new-year/config"
import styles from "@/app/new-year/campaign.module.css"

type BriefEvent = Extract<AnalyticsEvent, { campaign: typeof campaign.id }>

export function BriefActions({ room, closed }: { room?: Room; closed: boolean }) {
  const tracked = useRef(false)

  useEffect(() => {
    if (tracked.current) return
    tracked.current = true
    trackEvent({ action: "new_year_brief_opened", category: "engagement", campaign: campaign.id, room: room?.id, context: "brief" })
  }, [room?.id])

  function track(context: BriefEvent["context"]) {
    trackEvent({ action: "new_year_whatsapp_attempt", category: "engagement", campaign: campaign.id, room: room?.id, context })
  }

  return <div className={styles.actions}>
    {!closed && <a className={`${styles.button} ${styles.darkButton}`} href={estateWhatsApp(availabilityMessage(room))} target="_blank" rel="noreferrer" onClick={() => track("availability")}>Ask about availability <ArrowUpRight size={16} aria-hidden="true" /></a>}
    <a className={styles.textLink} href={estateWhatsApp("Hi Off The Trail, could you share directions to the estate on Bakrota Ridge?")} target="_blank" rel="noreferrer" onClick={() => track("arrival")}>Ask for arrival directions <ArrowUpRight size={16} aria-hidden="true" /></a>
    <button className={styles.textLink} type="button" onClick={() => window.print()}>Print or save brief</button>
  </div>
}
