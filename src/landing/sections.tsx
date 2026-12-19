import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import imgLogo from '../assets/logo.png'
import imgDay560 from '../assets/hero/daytime-560.webp'
import imgDay900 from '../assets/hero/daytime-900.webp'
import imgEvening560 from '../assets/hero/evening-560.webp'
import imgEvening900 from '../assets/hero/evening-900.webp'
import imgNight560 from '../assets/hero/night-560.webp'
import imgNight900 from '../assets/hero/night-900.webp'
import imgIpad from '../assets/ipad-home.webp'
import imgWidget from '../assets/widget-evening.webp'
import imgAppIcon from '../assets/app-icon.webp'
import {
  CATEGORY_COLORS,
  DEMO_FRIENDS,
  SCHEDULE_EXAMPLES,
  PERIODS,
  TESTFLIGHT_APP_URL,
  avatarSrc,
  periodIndexAt,
} from './content'
import { useDecodedSwitch } from './hooks'
import { Phrases } from './Phrases'
import { TestFlightButton } from './TestFlightButton'
import { useTilt } from './useTilt'

export function SiteHeader() {
  return (
    <header className="container-page flex h-16 items-center justify-between lg:h-20">
      <a href="/" className="-mx-2 flex min-h-[44px] items-center px-2">
        <img src={imgLogo} alt="nook" width={532} height={137} className="h-6 w-auto dark:invert lg:h-7" />
      </a>
      <TestFlightButton small align="end" />
    </header>
  )
}

/**
 * ヒーローの箱庭。見ている人の時計で、アプリと同じ時間帯（朝 5–11 / 昼 11–17 / 夕方 17–21 / 夜 21–5）の絵を出す。
 * 絵は同じ分身をアプリで作ったもの。どれも箱が同じ位置・大きさになるよう切り出してあるので、切り替えても箱は動かない。
 * 朝の絵は無いので、アプリのプリセットと同じく昼の絵を出す
 */
const HERO_SCENES = {
  daytime: { 560: imgDay560, 900: imgDay900, alt: '昼の箱庭。雨の小さな公園で、分身が買い物かごを持って立っている' },
  evening: { 560: imgEvening560, 900: imgEvening900, alt: '夕方の箱庭。街灯がともる小さな公園に、分身が立っている' },
  night: { 560: imgNight560, 900: imgNight900, alt: '夜の箱庭。月と星の下の小さな公園に、分身が立っている' },
} as const
type HeroScene = keyof typeof HERO_SCENES

const sceneForPeriod = (index: number): HeroScene => (index <= 1 ? 'daytime' : index === 2 ? 'evening' : 'night')

function heroCaption(index: number) {
  // 朝は昼の絵なので、「いま」とは書かない
  if (index === 0) return '昼の箱庭'
  return `いま（${PERIODS[index].label}）の箱庭`
}

/** 見ている人の時間帯。タブに戻ってきたときに測り直す */
function useVisitorPeriod() {
  const [period, setPeriod] = useState(() => periodIndexAt(new Date()))
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') setPeriod(periodIndexAt(new Date()))
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])
  return period
}

export function Hero() {
  const period = useVisitorPeriod()
  // 端末の幅と画素密度から、使う画像の大きさを一度だけ決める
  const size = useMemo<560 | 900>(
    () => (Math.min(window.innerWidth - 32, 540) * (window.devicePixelRatio || 1) > 600 ? 900 : 560),
    [],
  )
  const selected = sceneForPeriod(period)
  const shown = useDecodedSwitch(selected, (k) => HERO_SCENES[k][size])
  const [visited, setVisited] = useState<HeroScene[]>([shown])
  if (!visited.includes(shown)) setVisited([...visited, shown])
  const [loaded, setLoaded] = useState(false)
  const firstRef = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (firstRef.current?.complete) setLoaded(true)
  }, [])

  const sectionRef = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  useTilt(sectionRef, frameRef)

  return (
    <section
      ref={sectionRef}
      className="container-page grid items-center gap-10 pb-20 pt-6 lg:grid-cols-12 lg:gap-12 lg:pb-28 lg:pt-10"
    >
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
      <figure className="flex w-full flex-col items-center lg:col-span-6 lg:items-end">
        <div ref={frameRef} className="frame aspect-square w-full max-w-[540px]">
          {visited.map((k, i) => (
            <div key={k} className="stack-layer" data-active={k === shown} aria-hidden={k !== shown}>
              <img
                ref={i === 0 ? firstRef : undefined}
                onLoad={i === 0 ? () => setLoaded(true) : undefined}
                data-loaded={i === 0 ? loaded : undefined}
                src={HERO_SCENES[k][size]}
                width={size}
                height={size}
                alt={k === shown ? HERO_SCENES[k].alt : ''}
                fetchPriority={i === 0 ? 'high' : undefined}
                className={i === 0 ? 'reveal-on-load' : undefined}
              />
            </div>
          ))}
          <span data-glare className="glare" aria-hidden />
        </div>
        <figcaption className="mt-3 w-full max-w-[540px] text-small text-ink-3">{heroCaption(period)}</figcaption>
      </figure>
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
        <TestFlightButton align="center" />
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
