import { useEffect, useId, useRef, useState } from 'react'
import qrUrl from '../assets/testflight-qr.svg'
import { TESTFLIGHT_URL } from './content'
import { useMediaQuery } from './hooks'

/**
 * 「TestFlight で試す」。押せばいつも TestFlight のページを開く。
 * マウスのある端末では、ボタンに乗る・キーボードで来ると、ボタンから QR コードが出る
 * （パソコンで見ている人が、そのまま iPhone で読み取れるように）。指で触る端末では出さない
 */
export function TestFlightButton({
  small = false,
  align = 'start',
}: {
  small?: boolean
  /** QR コードを出す位置（ボタンのどちらの端にそろえるか） */
  align?: 'start' | 'center' | 'end'
}) {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)')
  const [open, setOpen] = useState(false)
  const timer = useRef(0)
  const id = useId()

  const schedule = (next: boolean, delay: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(next), delay)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // 指で触る端末に切り替わったら閉じる
  useEffect(() => {
    if (!fine) setOpen(false)
  }, [fine])

  return (
    <span
      className="relative inline-flex"
      onPointerEnter={(e) => {
        if (fine && e.pointerType === 'mouse') schedule(true, 120)
      }}
      onPointerLeave={() => schedule(false, 120)}
    >
      <a
        href={TESTFLIGHT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`btn-primary ${small ? 'btn-primary--small' : ''}`}
        aria-describedby={open ? id : undefined}
        onFocus={(e) => {
          if (fine && e.currentTarget.matches(':focus-visible')) schedule(true, 0)
        }}
        onBlur={() => schedule(false, 0)}
      >
        TestFlight で試す
      </a>
      {fine && (
        <span id={id} role="tooltip" className="qr-popover" data-open={open} data-align={align}>
          <span className="qr-tile">
            <img src={qrUrl} alt="" width={120} height={120} />
          </span>
          <span className="text-small text-ink-2">iPhone のカメラで読み取る</span>
        </span>
      )}
    </span>
  )
}
