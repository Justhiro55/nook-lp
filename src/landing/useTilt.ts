import { useEffect, type RefObject } from 'react'
import { useMediaQuery, useReducedMotion } from './hooks'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * ガラスの箱を、マウスのほうへ少しだけ向ける（最大 maxDeg 度）。
 * - マウスとペンだけ。指で触る端末と、動きを減らす設定では何もしない
 * - 目標の角度へ毎フレーム近づける（途中で向きが変わっても、今の角度から続けて動く）
 * - 箱の中の [data-glare] を、光の当たり方としてマウスの側へ滑らせる
 * - 離れたら、同じ動きで正面へ戻る
 */
export function useTilt(
  areaRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
  maxDeg = 2.5,
) {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)')
  const reduced = useReducedMotion()

  useEffect(() => {
    const area = areaRef.current
    const el = targetRef.current
    if (!fine || reduced || !area || !el) return
    const glare = el.querySelector<HTMLElement>('[data-glare]')

    // 目標（tx, ty は -1〜1、tg は光の濃さ 0〜1）と今の値
    let tx = 0
    let ty = 0
    let tg = 0
    let x = 0
    let y = 0
    let g = 0
    let raf = 0
    let last = 0

    const render = () => {
      // 箱がマウスのほうを向く: 右にあれば右の辺が手前、上にあれば上の辺が手前
      el.style.transform = `perspective(1400px) rotateX(${(y * maxDeg).toFixed(3)}deg) rotateY(${(-x * maxDeg).toFixed(3)}deg)`
      if (glare) {
        glare.style.opacity = g.toFixed(3)
        glare.style.transform = `translate3d(${(x * 22).toFixed(2)}%, ${(y * 22).toFixed(2)}%, 0)`
      }
    }

    const tick = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16
      last = now
      // 時定数 100ms で近づける（フレームの間隔が変わっても同じ速さ）
      const k = 1 - Math.exp(-dt / 100)
      x += (tx - x) * k
      y += (ty - y) * k
      g += (tg - g) * k
      render()
      if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tg - g) > 0.002) {
        raf = requestAnimationFrame(tick)
      } else {
        x = tx
        y = ty
        g = tg
        render()
        raf = 0
        last = 0
      }
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      const r = el.getBoundingClientRect()
      tx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 0.75), -1, 1)
      ty = clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 0.75), -1, 1)
      tg = 1
      kick()
    }
    const onLeave = () => {
      tx = 0
      ty = 0
      tg = 0
      kick()
    }

    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerleave', onLeave)
    return () => {
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
      el.style.transform = ''
      if (glare) {
        glare.style.opacity = ''
        glare.style.transform = ''
      }
    }
  }, [fine, reduced, areaRef, targetRef, maxDeg])
}
