/** 見出しを語のまとまりで折り返す（「|」で区切る）。日本語が語の途中で切れないように */
export function Phrases({ text }: { text: string }) {
  return (
    <>
      {text.split('|').map((part) => (
        <span key={part} className="inline-block">
          {part}
        </span>
      ))}
    </>
  )
}
