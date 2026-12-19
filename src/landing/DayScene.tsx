import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PERIODS, WEATHERS, periodIndexAt, worldSrc, type WeatherId } from './content'
import { useDecodedSwitch, useReducedMotion } from './hooks'
import { Segmented } from './Segmented'
import { Phrases } from './Phrases'
import { useTilt } from './useTilt'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const smoothstep = (t: number) => t * t * (3 - 2 * t)

/**
 * 0〜1 の進み具合を、4つの時間帯（0〜3）に変える。
 * 各時間帯でしばらく止まり（全体の4割）、そのあいだだけ次へ移る
 */
function plateau(p: number) {
  const x = clamp(p, 0, 1) * 3
  const seg = Math.min(Math.floor(x), 2)
  const f = x - seg
  return seg + smoothstep(clamp((f - 0.2) / 0.6, 0, 1))
}

/** 時間帯の画像を下から朝・昼・夕方・夜と重ね、上の画像の透明度だけを変える（間で暗くならない） */
function layerOpacity(index: number, value: number) {
  return index === 0 ? 1 : clamp(value - (index - 1), 0, 1)
}

/**
 * 「時間と天気で、景色が変わる」
 * - スクロールに合わせて朝から夜へ移る（広い画面では箱庭を留めたまま）
 * - 時間を自分で選んだら、スクロールでは変えない
 * - 天気はボタンで選ぶ。画像が届いてから重ねて切り替える
 * - 動きを減らす設定では、スクロールで動かさず今の時間帯を出す
 */
export function DayScene() {
  const reduced = useReducedMotion()
  const [time, setTime] = useState(() => periodIndexAt(new Date()))
  const [manual, setManual] = useState(false)
  const [weather, setWeather] = useState<WeatherId>('sunny')
  const [mounted, setMounted] = useState<WeatherId[]>(['sunny'])

  const trackRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const valueRef = useRef(0)
  const timeRef = useRef(time)
  const seekingRef = useRef<number | null>(null)
  const seekTimer = useRef(0)

  // 端末の幅と画素密度から、使う画像の大きさを一度だけ決める（読み込みを確かめた画像と表示する画像をそろえる）
  const size = useMemo<720 | 1200>(() => {
    const w = Math.min(window.innerWidth - 32, 600) * (window.devicePixelRatio || 1)
    return w > 780 ? 1200 : 720
  }, [])

  const scrubbing = !reduced && !manual
  useTilt(stickyRef, frameRef)

  const applyTime = useCallback((value: number) => {
    valueRef.current = value
    frameRef.current?.querySelectorAll<HTMLImageElement>('.time-layer').forEach((img) => {
      const o = layerOpacity(Number(img.dataset.index), value)
      img.style.opacity = String(o)
    })
  }, [])

  // スクロールに合わせて時間を進める
  useEffect(() => {
    if (!scrubbing) return
    let raf = 0
    let pinned = false
    const measure = () => {
      pinned = !!stickyRef.current && getComputedStyle(stickyRef.current).position === 'sticky'
    }
    const update = () => {
      raf = 0
      const track = trackRef.current
      const frame = frameRef.current
      if (!track || !frame) return
      const vh = window.innerHeight
      let p: number
      if (pinned) {
        const r = track.getBoundingClientRect()
        p = -r.top / Math.max(1, r.height - vh)
      } else {
        // 箱庭が画面の下 3 割に入ってから、画面の上 4 割に抜けるまでで1日が進む
        const r = frame.getBoundingClientRect()
        p = (vh * 0.7 - r.top) / (vh * 0.3 + r.height)
      }
      const value = plateau(p)
      applyTime(value)
      const index = Math.round(value)
      // ボタンで選んだ位置へ向かうあいだは、選んだ時間帯を表示したままにする
      if (seekingRef.current !== null) {
        if (index !== seekingRef.current) return
        seekingRef.current = null
      }
      if (index !== timeRef.current) {
        timeRef.current = index
        setTime(index)
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onResize = () => {
      measure()
      onScroll()
    }
    measure()
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [scrubbing, applyTime])

  // ボタンで選んだとき・動きを減らす設定のときは、選んだ時間帯をそのまま出す
  useEffect(() => {
    if (!scrubbing) applyTime(time)
  }, [scrubbing, time, applyTime])

  // あとから重ねた天気の画像にも、今の時間の透明度を当てる
  useEffect(() => {
    applyTime(valueRef.current)
  }, [mounted, applyTime])

  const ensureMounted = (w: WeatherId) => setMounted((list) => (list.includes(w) ? list : [...list, w]))

  const shownWeather = useDecodedSwitch(weather, (w) => worldSrc(PERIODS[timeRef.current].id, w, size))

  const chooseTime = (index: number) => {
    const pinned = !!stickyRef.current && getComputedStyle(stickyRef.current).position === 'sticky'
    if (pinned && scrubbing && trackRef.current) {
      // 留めている間は、選んだ時間帯の位置までスクロールする（スクロールと絵がずれない）
      const r = trackRef.current.getBoundingClientRect()
      const range = r.height - window.innerHeight
      const top = window.scrollY + r.top + (range * index) / 3
      seekingRef.current = index
      window.clearTimeout(seekTimer.current)
      seekTimer.current = window.setTimeout(() => (seekingRef.current = null), 1500)
      timeRef.current = index
      setTime(index)
      window.scrollTo({ top, behavior: 'smooth' })
      return
    }
    timeRef.current = index
    setManual(true)
    setTime(index)
  }

  const chooseWeather = (w: WeatherId) => {
    ensureMounted(w)
    setWeather(w)
  }

  const period = PERIODS[time]
  const weatherLabel = WEATHERS.find((w) => w.id === shownWeather)!.label

  return (
    <section ref={trackRef} id="day" aria-labelledby="day-title" className="day-track">
      <div ref={stickyRef} className="day-sticky">
        <div className="container-page grid w-full items-center gap-8 py-16 lg:grid-cols-12 lg:gap-12 lg:py-0">
          <div className="lg:col-span-5">
            <h2 id="day-title" className="font-display text-title font-bold">
              <Phrases text="時間と天気で、|景色が変わる" />
            </h2>
            <p className="mt-4 max-w-[28em] text-ink-2">
              朝・昼・夕方・夜と、晴れ・くもり・雨・雪。今いる場所の天気に合わせて、箱庭の空と光が変わります。
            </p>
            <div className="mt-8 flex max-w-[26rem] flex-col gap-5">
              <Segmented
                legend="時間"
                name="day-time"
                options={PERIODS.map((p, i) => ({ id: i, label: p.label, sub: p.hours }))}
                value={time}
                onChange={chooseTime}
              />
              <Segmented
                legend="天気"
                name="day-weather"
                options={WEATHERS}
                value={weather}
                onChange={chooseWeather}
                onPreview={ensureMounted}
              />
            </div>
          </div>

          <div className="flex justify-center lg:col-span-7 lg:justify-end">
            <div
              ref={frameRef}
              role="img"
              aria-label={`${period.label}・${weatherLabel}の箱庭`}
              className={`frame aspect-square w-full max-w-[600px] lg:w-[min(100%,600px,calc(100svh-160px))] ${scrubbing ? '' : 'is-stepping'}`}
            >
              {mounted.map((w) => (
                <div key={w} className="stack-layer" data-active={w === shownWeather}>
                  {PERIODS.map((p, i) => (
                    <img
                      key={p.id}
                      className="time-layer"
                      data-index={i}
                      src={worldSrc(p.id, w, size)}
                      alt=""
                      width={size}
                      height={size}
                      loading="lazy"
                      decoding="async"
                      style={{ opacity: i === 0 ? 1 : 0 }}
                    />
                  ))}
                </div>
              ))}
              <span data-glare className="glare" aria-hidden />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
