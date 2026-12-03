"use client"

import { useEffect, useState } from "react"
import { istDigits } from "@/lib/sky-phase"

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

/** IST HH:MM where each digit rolls like an odometer. Shows --:-- until mounted to avoid hydration mismatch. */
export function Clock() {
  const [digits, setDigits] = useState<string | null>(null)

  useEffect(() => {
    const tick = () => setDigits(istDigits())
    tick()
    const id = setInterval(tick, 5000)
    return () => clearInterval(id)
  }, [])

  if (!digits) return <span aria-hidden="true">--:--</span>

  const roll = (k: number) => (
    <span className="dg">
      <span style={{ transform: `translateY(-${Number(digits[k]) * 1.6}em)` }}>
        {DIGITS.map((n) => (
          <i key={n}>{n}</i>
        ))}
      </span>
    </span>
  )

  return (
    <time aria-label={`${digits.slice(0, 2)}:${digits.slice(2)} IST`}>
      <span aria-hidden="true">
        {roll(0)}
        {roll(1)}:{roll(2)}
        {roll(3)}
      </span>
    </time>
  )
}
