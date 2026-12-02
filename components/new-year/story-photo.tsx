"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"

import { campaign } from "@/lib/new-year/config"
import styles from "@/app/new-year/campaign.module.css"

export function StoryPhoto() {
  const photo = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = photo.current
    if (!element || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      element.dataset.entered = "true"
      observer.disconnect()
    }, { threshold: 0.25 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <figure className={styles.storyPhoto} ref={photo}>
      <Image src={campaign.terrace} alt="Pines beside the estate’s stone terrace on Bakrota Ridge" fill sizes="(min-width: 1024px) 55vw, 95vw" />
    </figure>
  )
}
