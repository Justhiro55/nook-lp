import { Fragment, type ReactNode } from 'react'

type Option<T> = { id: T; label: ReactNode; sub?: string; ariaLabel?: string }

/** iOS のセグメントと同じ形の選択肢。中身は radio なので、矢印キーでも選べる */
export function Segmented<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
  onPreview,
  className = '',
}: {
  legend: string
  name: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
  /** 指やマウスが乗った・フォーカスが来たときに、先に画像を読み込む */
  onPreview?: (value: T) => void
  className?: string
}) {
  return (
    <fieldset className={className}>
      <legend className="mb-2 text-small text-ink-3">{legend}</legend>
      <div className="segmented relative w-full">
        {options.map((o) => {
          const id = `${name}-${o.id}`
          return (
            <Fragment key={String(o.id)}>
              <input
                type="radio"
                className="sr-only-input"
                id={id}
                name={name}
                checked={value === o.id}
                onChange={() => onChange(o.id)}
                onFocus={() => onPreview?.(o.id)}
                aria-label={o.ariaLabel}
              />
              <label htmlFor={id} onPointerEnter={() => onPreview?.(o.id)}>
                <span>{o.label}</span>
                {o.sub && <span className="text-[0.8125rem] leading-tight text-ink-3 tabular-nums">{o.sub}</span>}
              </label>
            </Fragment>
          )
        })}
      </div>
    </fieldset>
  )
}
