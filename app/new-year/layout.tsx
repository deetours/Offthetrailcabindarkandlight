import type { ReactNode } from "react"
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google"

import styles from "./campaign.module.css"

const display = Instrument_Serif({ subsets: ["latin"], weight: "400", display: "swap", variable: "--new-year-display" })
const body = Inter({ subsets: ["latin"], display: "swap", variable: "--new-year-body" })
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: "400", display: "swap", variable: "--new-year-mono" })

export default function NewYearLayout({ children }: { children: ReactNode }) {
  return <div className={`${styles.campaign} ${display.variable} ${body.variable} ${mono.variable}`}>{children}</div>
}
