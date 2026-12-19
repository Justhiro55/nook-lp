import { useEffect, useState } from 'react'

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  )
  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    onChange()
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])
  return matches
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')

/** 画像を先に読み込んで、描けるようになってから切り替える。押した選択はすぐ表示し、絵は届いてから変える */
export function useDecodedSwitch<T>(selected: T, srcOf: (value: T) => string) {
  const [shown, setShown] = useState(selected)
  useEffect(() => {
    if (selected === shown) return
    let cancelled = false
    const img = new Image()
    img.src = srcOf(selected)
    const done = () => {
      if (!cancelled) setShown(selected)
    }
    img.decode().then(done, done)
    return () => {
      cancelled = true
    }
    // srcOf は呼び出し側で毎回作られるので、依存には入れない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, shown])
  return shown
}

export function preload(src: string) {
  const img = new Image()
  img.src = src
}
