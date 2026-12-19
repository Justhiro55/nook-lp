import { Fragment, useState } from 'react'
import { GENDERS, HAIR_COLORS, STYLES, avatarSrc, presetSrc, type GenderId } from './content'
import { preload, useDecodedSwitch } from './hooks'
import { Segmented } from './Segmented'
import { Phrases } from './Phrases'

type Pick = { gender: GenderId; style: number; hair: number }
const keyOf = (p: Pick) => `${p.gender}-${p.style}-${p.hair}`
const fromKey = (k: string): Pick => {
  const [gender, style, hair] = k.split('-')
  return { gender: gender as GenderId, style: Number(style), hair: Number(hair) }
}

/**
 * 「箱庭にいるのは、あなたの分身」
 * アプリと同じ選び方（女の子・男の子 / スタイル3つ / 髪の色4つ）で、
 * えらんだ分身が入った箱庭（アプリの最初の箱庭と同じ画像）に切り替わる
 */
export function AvatarPicker() {
  const [pick, setPick] = useState<Pick>({ gender: 'female', style: 1, hair: 1 })
  const selectedKey = keyOf(pick)
  const shownKey = useDecodedSwitch(selectedKey, (k) => {
    const p = fromKey(k)
    return presetSrc(p.gender, p.style, p.hair)
  })
  const [visited, setVisited] = useState<string[]>([selectedKey])
  if (!visited.includes(shownKey)) setVisited([...visited, shownKey])

  const update = (next: Partial<Pick>) => setPick((p) => ({ ...p, ...next }))
  const preview = (next: Partial<Pick>) => {
    const p = { ...pick, ...next }
    preload(presetSrc(p.gender, p.style, p.hair))
  }

  const shown = fromKey(shownKey)
  const hairLabel = HAIR_COLORS.find((h) => h.id === shown.hair)!.label
  const genderLabel = GENDERS.find((g) => g.id === shown.gender)!.label

  return (
    <section aria-labelledby="avatar-title" className="container-page grid items-center gap-8 py-16 lg:grid-cols-12 lg:gap-12 lg:py-28">
      <div className="lg:col-span-5 lg:col-start-8">
        <h2 id="avatar-title" className="font-display text-title font-bold">
          <Phrases text="箱庭にいるのは、|あなたの分身" />
        </h2>
        <p className="mt-4 max-w-[28em] text-ink-2">髪型と髪の色をえらぶと、その子が毎日の箱庭に入ります。</p>

        <div className="mt-8 flex max-w-[26rem] flex-col gap-5">
          <Segmented
            legend="分身"
            name="avatar-gender"
            options={GENDERS}
            value={pick.gender}
            onChange={(gender) => update({ gender })}
            onPreview={(gender) => preview({ gender })}
          />

          <fieldset>
            <legend className="mb-2 text-small text-ink-3">スタイル</legend>
            <div className="grid grid-cols-3 gap-2">
              {STYLES.map((style) => {
                const id = `avatar-style-${style}`
                return (
                  <Fragment key={style}>
                    <input
                      type="radio"
                      className="sr-only-input"
                      id={id}
                      name="avatar-style"
                      checked={pick.style === style}
                      onChange={() => update({ style })}
                      onFocus={() => preview({ style })}
                      aria-label={`スタイル${style}`}
                    />
                    <label
                      htmlFor={id}
                      onPointerEnter={() => preview({ style })}
                      className="style-choice"
                      data-checked={pick.style === style}
                    >
                      <img
                        src={avatarSrc(pick.gender, style, pick.hair)}
                        alt=""
                        width={41}
                        height={88}
                        className="h-[88px] w-auto object-contain"
                        draggable={false}
                      />
                    </label>
                  </Fragment>
                )
              })}
            </div>
          </fieldset>

          <Segmented
            legend="髪の色"
            name="avatar-hair"
            options={HAIR_COLORS.map((h) => ({
              id: h.id,
              label: (
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: h.swatch }} />
                  {h.label}
                </span>
              ),
            }))}
            value={pick.hair}
            onChange={(hair) => update({ hair })}
            onPreview={(hair) => preview({ hair })}
          />
        </div>
      </div>

      <div className="flex justify-center lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:justify-start">
        <div
          role="img"
          aria-label={`${genderLabel}・スタイル${shown.style}・${hairLabel}の分身が、箱庭のベンチに座っている`}
          className="frame aspect-square w-full max-w-[560px]"
        >
          {visited.map((k) => {
            const p = fromKey(k)
            return (
              <div key={k} className="stack-layer" data-active={k === shownKey}>
                <img
                  src={presetSrc(p.gender, p.style, p.hair)}
                  alt=""
                  width={720}
                  height={720}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
