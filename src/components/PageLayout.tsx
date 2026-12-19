import { Link } from 'react-router-dom'
import imgLogo from '../assets/logo.png'

interface PageLayoutProps {
  children: React.ReactNode
  title: string
  updatedAt?: string
}

export function PageLayout({ children, title, updatedAt }: PageLayoutProps) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-[color:var(--line)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="-mx-2 flex min-h-[44px] items-center px-2">
            <img src={imgLogo} alt="nook" width={532} height={137} className="h-6 w-auto dark:invert" />
          </Link>
          <Link to="/" className="footer-link">
            トップに戻る
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="mb-10">
          <h1 className="font-display text-title font-bold">{title}</h1>
          {updatedAt && <p className="mt-2 text-small text-ink-3">{updatedAt} 更新</p>}
        </div>
        <div>{children}</div>
      </main>

      <footer className="mt-16 border-t border-[color:var(--line)]">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <p className="text-small text-ink-3">© 2026 Knot</p>
        </div>
      </footer>
    </div>
  )
}
