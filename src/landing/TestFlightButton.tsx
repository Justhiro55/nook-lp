import { useCallback, useEffect, useRef, useState } from 'react'
import qrUrl from '../assets/testflight-qr.svg'
import { TESTFLIGHT_URL } from './content'
import { Phrases } from './Phrases'

const OPEN_EVENT = 'nook:testflight-qr'
const CLOSE_MS = 160

/** iPhone・iPad・Android か（iPadOS の Safari は Mac と名乗るので、指で触れるかで見分ける） */
function isPhoneOrTablet() {
  const ua = navigator.userAgent
  return /iPhone|iPad|iPod|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
}

/**
 * 「TestFlight で試す」。
 * iPhone・iPad では、そのまま TestFlight の参加ページを開く。
 * パソコンでは、ページを開くかわりに QR コードの画面を出す（そのまま iPhone で読み取れるように）
 */
export function TestFlightButton({ small = false }: { small?: boolean }) {
  return (
    <a
      href={TESTFLIGHT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn-primary ${small ? 'btn-primary--small' : ''}`}
      onClick={(e) => {
        // 新しいタブで開くなど、自分で開き方を選んだときはそのまま
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || isPhoneOrTablet()) return
        e.preventDefault()
        window.dispatchEvent(new CustomEvent<HTMLElement>(OPEN_EVENT, { detail: e.currentTarget }))
      }}
    >
      TestFlight で試す
    </a>
  )
}

/**
 * パソコンで「TestFlight で試す」を押したときの、QR コードの画面。ページに1つだけ置く。
 * 閉じる: ×、Esc、外側を押す。閉じたら押したボタンへフォーカスを戻す
 */
export function TestFlightDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const closeTimer = useRef(0)
  const [copied, setCopied] = useState(false)

  const close = useCallback(() => {
    const dialog = ref.current
    if (!dialog?.open) return
    dialog.removeAttribute('data-open')
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => {
      dialog.close()
      opener.current?.focus({ preventScroll: true })
    }, CLOSE_MS)
  }, [])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    const onOpen = (e: Event) => {
      window.clearTimeout(closeTimer.current)
      opener.current = (e as CustomEvent<HTMLElement>).detail
      setCopied(false)
      if (!dialog.open) dialog.showModal()
      // 開いた状態を描いてから動かす
      requestAnimationFrame(() => dialog.setAttribute('data-open', 'true'))
    }
    // Esc は、閉じる動きを見せてから閉じる
    const onCancel = (e: Event) => {
      e.preventDefault()
      close()
    }
    // 外側（暗くなったところ）を押したら閉じる
    const onClick = (e: MouseEvent) => {
      if (e.target === dialog) close()
    }

    window.addEventListener(OPEN_EVENT, onOpen)
    dialog.addEventListener('cancel', onCancel)
    dialog.addEventListener('click', onClick)
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen)
      dialog.removeEventListener('cancel', onCancel)
      dialog.removeEventListener('click', onClick)
      window.clearTimeout(closeTimer.current)
    }
  }, [close])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(TESTFLIGHT_URL)
      setCopied(true)
    } catch {
      // コピーできない環境では、ページを開いてもらう
      window.open(TESTFLIGHT_URL, '_blank', 'noopener')
    }
  }

  return (
    <dialog ref={ref} aria-labelledby="tf-dialog-title" className="tf-dialog">
      <div className="flex flex-col items-center px-7 pb-5 pt-14 text-center">
        <button type="button" aria-label="閉じる" className="tf-close" onClick={close}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
            <path d="M3.5 3.5l9 9m0-9l-9 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
        <h2 id="tf-dialog-title" className="font-display text-[1.375rem] font-bold leading-snug">
          iPhone か iPad で読み取る
        </h2>
        <p className="mt-2 text-small text-ink-2">
          <Phrases text="カメラを向けると、|TestFlight の参加ページが開きます。" />
        </p>
        <span className="qr-tile mt-6">
          <img src={qrUrl} alt="TestFlight の参加ページの QR コード" width={176} height={176} />
        </span>
        <button type="button" className="text-link mt-3 text-small" onClick={copy} aria-live="polite">
          {copied ? 'リンクをコピーしました' : 'リンクをコピー'}
        </button>
      </div>
    </dialog>
  )
}
