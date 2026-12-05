import { useEffect, useState } from 'react'

const fmt = (tz: string) =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(new Date())

/** Live local time in a given IANA time zone, e.g. "14:32 IST". */
export function LocalTime({ timeZone, suffix = 'IST', className }: { timeZone: string; suffix?: string; className?: string }) {
  const [now, setNow] = useState(() => fmt(timeZone))
  useEffect(() => {
    const id = window.setInterval(() => setNow(fmt(timeZone)), 15_000)
    return () => window.clearInterval(id)
  }, [timeZone])
  return (
    <span className={className}>
      <time>{now}</time> {suffix}
    </span>
  )
}
