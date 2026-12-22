import type { MatchKind } from "@/lib/search"

/** 検索語がどの種類の名称・項目に一致したか */
export const matchLabels: Record<MatchKind, string> = {
  name: "正式名称に一致",
  englishName: "英語名に一致",
  synonym: "別名に一致",
  "english-name": "別の英語名に一致",
  abbreviation: "略称に一致",
  variant: "表記揺れに一致",
  "popular-name": "通称に一致",
  "historical-name": "旧称に一致",
  tag: "タグに一致",
  category: "カテゴリーに一致",
  text: "説明文に一致",
}
