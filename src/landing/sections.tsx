import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import imgLogo from '../assets/logo.png'
import imgHero560 from '../assets/hero-night-560.webp'
import imgHero900 from '../assets/hero-night-900.webp'
import imgIpad from '../assets/ipad-home.webp'
import imgWidget from '../assets/widget-evening.webp'
import imgAppIcon from '../assets/app-icon.webp'
import {
  CATEGORY_COLORS,
  DEMO_FRIENDS,
  SCHEDULE_EXAMPLES,
  TESTFLIGHT_APP_URL,
  TESTFLIGHT_URL,
  avatarSrc,
} from './content'
import { Phrases } from './Phrases'

function TestFlightButton({ small = false }: { small?: boolean }) {
  return (
    <a
      href={TESTFLIGHT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn-primary ${small ? 'btn-primary--small' : ''}`}
    >
      TestFlight で試す
    </a>
  )
}

export function SiteHeader() {
  return (
    <header className="container-page flex h-16 items-center justify-between lg:h-20">
      <a href="/" className="-mx-2 flex min-h-[44px] items-center px-2">
        <img src={imgLogo} alt="nook" width={532} height={137} className="h-6 w-auto dark:invert lg:h-7" />
      </a>
      <TestFlightButton small />
    </header>
  )
}

/** 画像が届いてから静かに出す。キャッシュ済みならすぐ出す */
function useLoaded() {
  const ref = useRef<HTMLImageElement>(null)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    if (ref.current?.complete) setLoaded(true)
  }, [])
  return { ref, loaded, onLoad: () => setLoaded(true) }
}

export function Hero() {
  const hero = useLoaded()
  return (
    <section className="container-page grid items-center gap-10 pb-20 pt-6 lg:grid-cols-12 lg:gap-12 lg:pb-28 lg:pt-10">
      <div className="lg:col-span-6">
        <h1 className="font-display text-display font-bold">
          <Phrases text="今日の予定が、|小さな世界になる" />
        </h1>
        <p className="mt-5 max-w-[26em] text-ink-2">
          天気と時間と次の予定から、毎日ひとつの箱庭をつくる iPhone・iPad アプリです。
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <TestFlightButton />
          <span className="text-small text-ink-3">いまはベータ版です</span>
        </div>
      </div>
      <div className="flex justify-center lg:col-span-6 lg:justify-end">
        <div className="frame aspect-square w-full max-w-[540px]">
          <img
            ref={hero.ref}
            onLoad={hero.onLoad}
            data-loaded={hero.loaded}
            src={imgHero900}
            srcSet={`${imgHero560} 560w, ${imgHero900} 900w`}
            sizes="(min-width: 1024px) 540px, calc(100vw - 32px)"
            width={900}
            height={900}
            alt="夜の箱庭。ガラスの箱の中の小さな公園に、分身が立っている"
            fetchPriority="high"
            className="reveal-on-load h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  )
}

function hexToRgba(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

export function ScheduleScenes() {
  return (
    <section aria-labelledby="schedule-title" className="container-page grid gap-8 py-16 lg:grid-cols-12 lg:gap-12 lg:py-28">
      <div className="lg:col-span-5">
        <h2 id="schedule-title" className="font-display text-title font-bold">
          <Phrases text="次の予定に合わせて、|場面が変わる" />
        </h2>
        <p className="mt-4 max-w-[28em] text-ink-2">
          予定の名前から、箱庭の中のようすを決めます。アプリで入れた予定も、Google カレンダーの予定も使えます。
        </p>
      </div>
      <div className="lg:col-span-7">
        <table className="w-full rounded-[24px] bg-surface text-left">
          <caption className="sr-only">予定と、箱庭の中のようすの例</caption>
          <thead>
            <tr className="text-small text-ink-3">
              <th scope="col" className="w-px whitespace-nowrap px-5 pb-2 pt-5 font-normal sm:px-6">
                予定
              </th>
              <th scope="col" className="px-5 pb-2 pt-5 font-normal sm:px-6">
                箱庭の中で
              </th>
            </tr>
          </thead>
          <tbody>
            {SCHEDULE_EXAMPLES.map((row) => {
              const c = CATEGORY_COLORS[row.category]
              return (
                <tr key={row.title} className="border-t border-[color:var(--line)] first:border-t-0">
                  <th scope="row" className="whitespace-nowrap py-4 pl-5 pr-3 align-top font-normal sm:px-6">
                    <span
                      className="schedule-chip"
                      style={
                        {
                          '--chip-bg': hexToRgba(c.tint, 0.14),
                          '--chip-bg-dark': hexToRgba(c.tint, 0.24),
                          '--chip-text': c.text,
                          '--chip-text-dark': c.textDark,
                        } as React.CSSProperties
                      }
                    >
                      {row.title}
                    </span>
                  </th>
                  <td className="py-4 pl-2 pr-5 align-top leading-[2] text-ink sm:px-6">{row.scene}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function Friends() {
  return (
    <section aria-labelledby="friends-title" className="container-page grid gap-8 py-16 lg:grid-cols-12 lg:gap-12 lg:py-28">
      <div className="lg:col-span-5">
        <h2 id="friends-title" className="font-display text-title font-bold">
          <Phrases text="友だちとは、|QR コードでつながる" />
        </h2>
        <p className="mt-4 max-w-[28em] text-ink-2">
          QR コードを読み取って、友だちになります。予定に友だちを入れると、一緒の予定として共有できます。
        </p>
      </div>
      <div className="lg:col-span-7">
        <ul aria-label="友だちの一覧の例" className="flex flex-col gap-2">
          {DEMO_FRIENDS.map((f) => (
            <li key={f.name} className="flex min-h-[80px] items-center gap-4 rounded-[20px] bg-surface px-4 py-3 sm:px-5">
              <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-muted">
                <img
                  src={avatarSrc(f.avatar[0], f.avatar[1], f.avatar[2])}
                  alt=""
                  width={48}
                  height={104}
                  loading="lazy"
                  className="mx-auto h-[104px] w-auto max-w-none -translate-y-0.5"
                />
              </span>
              <span className="flex flex-col items-start gap-1">
                <span className="font-medium">{f.name}</span>
                {f.together && (
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-small text-ink-2">一緒の予定</span>
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-small text-ink-3">名前と予定は例です</p>
      </div>
    </section>
  )
}

export function Devices() {
  return (
    <section aria-labelledby="devices-title" className="container-page grid items-center gap-10 py-16 lg:grid-cols-12 lg:gap-12 lg:py-28">
      <div className="lg:col-span-4">
        <h2 id="devices-title" className="font-display text-title font-bold">
          <Phrases text="iPhone でも、|iPad でも" />
        </h2>
        <p className="mt-4 max-w-[28em] text-ink-2">ホーム画面のウィジェットにも、今日の箱庭が出ます。</p>
        <figure className="mt-8 flex items-end gap-4">
          <img
            src={imgWidget}
            alt="ホーム画面のウィジェット。夕方の箱庭が出ている"
            width={400}
            height={400}
            loading="lazy"
            className="h-[152px] w-[152px] rounded-widget object-cover shadow-[var(--frame-shadow)] outline outline-1 -outline-offset-1 outline-[color:var(--image-outline)]"
          />
          <figcaption className="pb-1 text-small text-ink-3">ウィジェット</figcaption>
        </figure>
      </div>
      <div className="lg:col-span-8">
        <img
          src={imgIpad}
          alt="iPad のホーム画面。今日の箱庭と、次の予定「カフェでランチ」"
          width={1210}
          height={790}
          loading="lazy"
          className="w-full rounded-[20px] shadow-[var(--frame-shadow)] outline outline-1 -outline-offset-1 outline-[color:var(--image-outline)]"
        />
      </div>
    </section>
  )
}

export function Closing() {
  return (
    <section aria-labelledby="closing-title" className="container-page py-24 text-center lg:py-32">
      <img
        src={imgAppIcon}
        alt=""
        width={96}
        height={96}
        loading="lazy"
        className="mx-auto h-24 w-24 rounded-[22px] outline outline-1 -outline-offset-1 outline-[color:var(--image-outline)]"
      />
      <h2 id="closing-title" className="mt-8 font-display text-title font-bold">
        いまはベータ版です
      </h2>
      <p className="mx-auto mt-4 max-w-[26em] text-ink-2">
        iPhone か iPad に TestFlight アプリを入れてから、下のボタンで参加できます。
      </p>
      <div className="mt-8 flex flex-col items-center gap-2">
        <TestFlightButton />
        <a href={TESTFLIGHT_APP_URL} target="_blank" rel="noopener noreferrer" className="text-link text-small">
          TestFlight アプリを入れる
        </a>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[color:var(--line)]">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <img src={imgLogo} alt="nook" width={532} height={137} loading="lazy" className="h-5 w-auto self-start dark:invert sm:self-auto" />
        <nav aria-label="サイトの情報" className="-mx-2 flex flex-wrap gap-x-4">
          <Link to="/contact" className="footer-link">
            お問い合わせ
          </Link>
          <Link to="/terms" className="footer-link">
            利用規約
          </Link>
          <Link to="/privacy" className="footer-link">
            プライバシーポリシー
          </Link>
        </nav>
        <p className="text-small text-ink-3">© 2026 Knot</p>
      </div>
    </footer>
  )
}
