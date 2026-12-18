import { useState } from 'react'
import { PageLayout } from '../components/PageLayout'

const SUPPORT_EMAIL = 'admin@knotwith.com'

export function Contact() {
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // コピーできない環境では何もしない（アドレスは画面に出ていて選択できる）
    }
  }

  const handleSendEmail = () => {
    const subject = encodeURIComponent('【箱庭】お問い合わせ')
    const body = encodeURIComponent(`【お問い合わせ種別】
（例: 不具合報告 / 機能リクエスト / 使い方 / その他）

【お問い合わせ内容】




`)
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`
  }

  return (
    <PageLayout title="お問い合わせ">
      <div className="mb-8 rounded-[24px] bg-surface p-6 text-center sm:p-10">
        <h2 className="font-medium text-ink">ご質問・ご意見をお聞かせください</h2>
        <p className="mt-3 text-ink-2">不具合の報告や機能のリクエストなど、気軽にお送りください。</p>

        <button type="button" onClick={handleSendEmail} className="btn-primary mt-8 w-full max-w-sm">
          メールで問い合わせる
        </button>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3">
          <span className="select-all text-small text-ink-2">{SUPPORT_EMAIL}</span>
          <button type="button" onClick={handleCopyEmail} className="text-link text-small" aria-live="polite">
            {copied ? 'コピーしました' : 'アドレスをコピー'}
          </button>
        </div>
      </div>

      <div className="rounded-[20px] border border-[color:var(--line)] p-6">
        <h3 className="mb-3 text-small font-medium text-ink">お問い合わせについて</h3>
        <ul className="list-disc space-y-1 pl-5 text-small text-ink-2 marker:text-ink-3">
          <li>返信まで数日かかることがあります</li>
          <li>内容によっては返信できないことがあります</li>
          <li>アプリ内からお問い合わせいただくと、サポートがスムーズです</li>
        </ul>
      </div>
    </PageLayout>
  )
}
