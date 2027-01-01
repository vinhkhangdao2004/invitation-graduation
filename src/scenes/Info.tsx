import gsap from 'gsap'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { WishForm } from '../components/WishForm'
import { downloadIcs, googleCalendarUrl } from '../lib/calendar'
import { asset, dateLabel, event, eventStart, formatPhone, guestName, hostName, invite, mapsHref, memories, photoUrl, telHref, timeLabelLong, zaloHref } from '../lib/invite'

function Countdown() {
  const [seconds, setSeconds] = useState(secondsLeft)

  useEffect(() => {
    if (!seconds) return
    const timeout = window.setTimeout(() => setSeconds(secondsLeft()), 1000)
    return () => window.clearTimeout(timeout)
  }, [seconds])

  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]

  return (
    <div className="mt-4 border-t border-white/10 pt-4 text-center">
      {seconds === 0 ? (
        <p className="font-display text-xl italic text-gold">Đã đến giờ hẹn rồi!</p>
      ) : (
        <>
          <p className="font-display text-lg italic">Mình sẽ gặp nhau sau</p>
          <div role="timer" className="mt-3 grid grid-cols-4 divide-x divide-white/10">
            {['Ngày', 'Giờ', 'Phút', 'Giây'].map((label, i) => (
              <div key={label}>
                <div className="font-condensed text-3xl text-gold tabular-nums">{String(values[i]).padStart(2, '0')}</div>
                <div className="mt-1 text-xs tracking-wider text-white/70">{label}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function secondsLeft() {
  return Math.max(0, Math.ceil((eventStart().getTime() - Date.now()) / 1000))
}

function Card({ no, title, children }: { no: string; title: string; children: ReactNode }) {
  return (
    <section className="info-card">
      <div className="flex items-baseline gap-3 border-b border-white/10 pb-3 font-condensed text-xs tracking-[0.28em] text-[#f4ead2]/70 uppercase">
        <span className="text-gold">{no}</span>
        {title}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  )
}

/** Cảnh 9: thông tin rõ ràng, khách mở lại nhiều lần */
export function Info({ onReplay }: { onReplay: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.i-head > *', { opacity: 0, y: 16, stagger: 0.1, duration: 0.6 })
      gsap.from('.info-card, .i-foot', { opacity: 0, y: 30, stagger: 0.09, duration: 0.6, delay: 0.3, ease: 'power2.out' })
    }, root)
    return () => ctx.revert()
  }, [])

  const details = `Thư mời gửi ${guestName}${hostName ? ` từ ${hostName}` : ''}. ${location.href}`

  return (
    <div ref={root} className="absolute inset-0 overflow-y-auto">
      <div className="mx-auto flex min-h-full max-w-md flex-col px-5 pt-20 pb-12">
        <header className="i-head flex flex-col items-center text-center">
          <img src={photoUrl} alt="Ảnh tân kỹ sư" className="size-28 rounded-full border-2 border-gold object-cover object-[85%_18%] shadow-xl" />
          <p className="mt-5 text-sm tracking-wide text-white/70">Hẹn gặp {guestName} tại</p>
          <h1 className="mt-1 font-display text-4xl leading-tight font-black text-gold">
            {event.title}
          </h1>
          {hostName && <p className="mt-2 font-script text-3xl text-white/90">của   {hostName}</p>}
        </header>

        <div className="mt-8 space-y-4">
          <Card no="01" title="Thời gian">
            <p className="font-display text-2xl font-bold">
              {event.weekday}, {dateLabel}
            </p>
            <p className="mt-2 font-condensed text-3xl tracking-wide text-gold">{timeLabelLong ?? 'Giờ cụ thể sẽ báo sau'}</p>
            {event.time && <Countdown />}
          </Card>

          <Card no="02" title="Địa điểm">
            <p className="font-display text-xl leading-snug font-bold">
              {event.venue.name}
            </p>
            <a href={mapsHref} target="_blank" rel="noreferrer" className="btn-ghost mt-4">
              Mở Google Maps
            </a>
            <div className="mt-5 border-t border-white/10 pt-4">
              <h2 className="font-display text-xl font-bold">Hướng dẫn gửi xe và địa điểm</h2>
              <a href={asset('images/MAP.png')} target="_blank" rel="noreferrer" className="mt-3 block">
                <img
                  src={asset('images/MAP.png')}
                  alt="Sơ đồ trường với lối vào bãi xe và vị trí gặp nhau dự kiến được đánh dấu đỏ"
                  width={1274}
                  height={1171}
                  loading="lazy"
                  className="w-full rounded-xl"
                />
                <span className="mt-2 block text-center text-sm text-gold">Nhấn vào sơ đồ để xem ảnh lớn</span>
              </a>
            </div>
          </Card>

          <Card no="03" title="Lưu vào lịch">
            <div className="flex flex-wrap gap-2">
              <a href={googleCalendarUrl(details)} target="_blank" rel="noreferrer" className="btn-ghost">
                Google Calendar
              </a>
              <button type="button" onClick={() => downloadIcs(details)} className="btn-ghost">
                Apple / Outlook (.ics)
              </button>
            </div>
          </Card>

          {invite.contact && (
            <Card no="04" title="Liên hệ">
              <p className="font-condensed text-2xl tracking-wide">{formatPhone(invite.contact.phone)}</p>
              <div className="mt-4 flex gap-2">
                <a href={telHref(invite.contact.phone)} className="btn-gold">
                  Gọi điện
                </a>
                <a href={zaloHref(invite.contact.phone)} target="_blank" rel="noreferrer" className="btn-ghost">
                  Nhắn Zalo
                </a>
              </div>
            </Card>
          )}

          {memories.length > 0 && (
            <Card no={String(invite.contact ? 5 : 4).padStart(2, '0')} title="Kỷ niệm">
              <div className="mem-strip -mx-1">
                {memories.map((m, i) => (
                  <a key={m.src} href={asset(m.src)} target="_blank" rel="noreferrer">
                    <img src={asset(m.src)} alt={m.caption || `Kỷ niệm ${i + 1}`} loading="lazy" />
                    <span>{m.caption || ' '}</span>
                  </a>
                ))}
              </div>
            </Card>
          )}

          {invite.wish && (
            <Card no={String(3 + (invite.contact ? 1 : 0) + (memories.length ? 1 : 0) + 1).padStart(2, '0')} title="Gửi lời chúc">
              <WishForm defaultName={invite.guest?.name ?? ''} />
            </Card>
          )}
        </div>

        <footer className="i-foot @container mt-10 text-center">
          <p className="font-display text-[min(1.25rem,4.7cqw)] whitespace-nowrap italic text-white/85">“Sự có mặt của bạn là món quà ý nghĩa nhất.”</p>
          <button type="button" onClick={onReplay} className="mt-6 text-sm tracking-widest text-gold uppercase underline-offset-4 hover:underline">
            Xem lại từ đầu
          </button>
        </footer>
      </div>
    </div>
  )
}
