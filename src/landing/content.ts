// ページで使う事実と画像。文言と区切りはアプリ・サーバーの実装に合わせている

export const TESTFLIGHT_URL = 'https://testflight.apple.com/join/wV3fVbg2'
export const TESTFLIGHT_APP_URL = 'https://apps.apple.com/jp/app/testflight/id899247664'

/** 時間帯。区切りは functions/src/time.ts と同じ（朝 5–11 / 昼 11–17 / 夕方 17–21 / 夜 21–5） */
export const PERIODS = [
  { id: 'morning', label: '朝', hours: '5–11時' },
  { id: 'daytime', label: '昼', hours: '11–17時' },
  { id: 'evening', label: '夕方', hours: '17–21時' },
  { id: 'night', label: '夜', hours: '21–5時' },
] as const

export const WEATHERS = [
  { id: 'sunny', label: '晴れ' },
  { id: 'cloudy', label: 'くもり' },
  { id: 'rainy', label: '雨' },
  { id: 'snowy', label: '雪' },
] as const

export type PeriodId = (typeof PERIODS)[number]['id']
export type WeatherId = (typeof WEATHERS)[number]['id']

export function periodIndexAt(date: Date): number {
  const h = date.getHours()
  if (h >= 5 && h < 11) return 0
  if (h >= 11 && h < 17) return 1
  if (h >= 17 && h < 21) return 2
  return 3
}

const worldUrls = import.meta.glob('../assets/worlds/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

export function worldSrc(period: PeriodId, weather: WeatherId, size: 720 | 1200) {
  return worldUrls[`../assets/worlds/${period}-${weather}-${size}.webp`]
}

export function worldSrcSet(period: PeriodId, weather: WeatherId) {
  return `${worldSrc(period, weather, 720)} 720w, ${worldSrc(period, weather, 1200)} 1200w`
}

/** アバター。ラベルと髪の色はアプリの PresetAvatar.swift と同じ */
export const GENDERS = [
  { id: 'female', label: '女の子' },
  { id: 'male', label: '男の子' },
] as const
export type GenderId = (typeof GENDERS)[number]['id']

export const STYLES = [1, 2, 3] as const

export const HAIR_COLORS = [
  { id: 1, label: '黒髪', swatch: '#2C2C2C' },
  { id: 2, label: 'アッシュ', swatch: '#7B6551' },
  { id: 3, label: '金髪', swatch: '#DAA520' },
  { id: 4, label: 'ブラウン', swatch: '#92593B' },
] as const

const avatarUrls = import.meta.glob('../assets/avatars/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const presetUrls = import.meta.glob('../assets/presets/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

export function avatarSrc(gender: GenderId, style: number, hair: number) {
  return avatarUrls[`../assets/avatars/${gender}-${style}-${hair}.webp`]
}

export function presetSrc(gender: GenderId, style: number, hair: number) {
  return presetUrls[`../assets/presets/${gender}-${style}-${hair}.webp`]
}

/** 予定から場面への例。functions/src/scenes.ts の分類と場面をそのまま日本語にしたもの */
export const SCHEDULE_EXAMPLES = [
  { title: 'レポート', category: 'study', scene: 'ベンチで本を読んで、メモをとる' },
  { title: '打ち合わせ', category: 'work', scene: 'ノートを持って、楽しそうに話す' },
  { title: 'ランチ', category: 'social', scene: '小さなテーブルで、ごはんを食べる' },
  { title: 'ランニング', category: 'exercise', scene: '小道を軽く走る' },
  { title: '誕生日', category: 'event', scene: 'ろうそくの立ったケーキを持つ' },
] as const

/** 予定の色。アプリの ScheduleCategory（SharedComponents.swift）と同じ */
export const CATEGORY_COLORS: Record<string, { tint: string; text: string; textDark: string }> = {
  study: { tint: '#6366F1', text: '#5155C0', textDark: '#B4B6FA' },
  work: { tint: '#4078E8', text: '#365FB2', textDark: '#A9C3F5' },
  social: { tint: '#E8404F', text: '#AC3847', textDark: '#F4AAB1' },
  exercise: { tint: '#10B981', text: '#17725C', textDark: '#8FDCC2' },
  event: { tint: '#EC4899', text: '#A23B74', textDark: '#F5A9CF' },
}

/** デモの友だち。アプリの DemoData.swift と同じ名前とアバター */
export const DEMO_FRIENDS = [
  { name: 'はるか', avatar: ['female', 2, 3] as const, together: true },
  { name: 'そうた', avatar: ['male', 1, 2] as const, together: false },
  { name: 'みお', avatar: ['female', 3, 4] as const, together: false },
]
