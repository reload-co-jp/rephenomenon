import type { AliasType, Classification } from "./content/schema"
import type { RelationRole } from "./content/relations"

export type SearchEntry = {
  id: string
  slug: string
  name: string
  reading: string
  englishName?: string
  aliases: { name: string; type: AliasType }[]
  summary: string
  experience?: string
  categories: { slug: string; name: string }[]
  tags: string[]
  classification: Classification[]
  relationRoles: RelationRole[]
}

export type SearchIndex = {
  entries: SearchEntry[]
  /** 現象IDごとの本文 */
  bodies: Record<string, string>
}

export type MatchKind =
  "name" | "englishName" | AliasType | "tag" | "category" | "text"

export type SearchResult = {
  entry: SearchEntry
  kind: MatchKind
  matchedText: string
  exact: boolean
}

/** 全角半角・大文字小文字・ひらがなカタカナ・記号や長音の揺れを吸収する */
export const normalize = (value: string) =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (char) =>
      String.fromCharCode(char.charCodeAt(0) - 0x60)
    )
    .replace(/[\s・･=＝ー\-‐–—'’"“”.,、。]/g, "")

const scoreName = (name: string, query: string) => {
  if (name === query) return 100
  if (name.startsWith(query)) return 80
  return name.includes(query) ? 60 : 0
}

const matchEntry = (
  entry: SearchEntry,
  query: string,
  body: string
): (SearchResult & { score: number }) | undefined => {
  const names: { kind: MatchKind; text: string; bonus: number }[] = [
    { kind: "name", text: entry.name, bonus: 3 },
    { kind: "name", text: entry.reading, bonus: 2 },
    ...(entry.englishName
      ? [{ kind: "englishName" as const, text: entry.englishName, bonus: 1 }]
      : []),
    ...entry.aliases.map(({ name, type }) => ({
      kind: type,
      text: name,
      bonus: 0,
    })),
  ]
  const best = names
    .map((item) => ({ ...item, base: scoreName(normalize(item.text), query) }))
    .filter(({ base }) => base > 0)
    .sort((a, b) => b.base + b.bonus - (a.base + a.bonus))[0]
  if (best)
    return {
      entry,
      kind: best.kind,
      matchedText: best.kind === "name" ? entry.name : best.text,
      exact: best.base === 100,
      score: best.base + best.bonus,
    }

  const includes = (value: string) => normalize(value).includes(query)
  const result = (kind: MatchKind, matchedText: string, score: number) => ({
    entry,
    kind,
    matchedText,
    exact: false,
    score,
  })
  const tag = entry.tags.find(includes)
  if (tag) return result("tag", tag, 40)
  const category = entry.categories.find(({ name }) => includes(name))
  if (category) return result("category", category.name, 35)
  if (includes(`${entry.summary}${entry.experience ?? ""}`))
    return result("text", entry.summary, 20)
  if (includes(body)) return result("text", entry.summary, 10)
  return undefined
}

export const searchPhenomena = (
  entries: SearchEntry[],
  rawQuery: string,
  bodies: Record<string, string> = {}
): SearchResult[] => {
  // 空白区切りの語はすべて一致したものだけを残し、最初の語の一致で並べる
  const terms = rawQuery.split(/\s+/).map(normalize).filter(Boolean)
  const whole = normalize(rawQuery)
  if (!whole) return []
  return entries
    .flatMap((entry) => {
      const body = bodies[entry.id] ?? ""
      const phrase = matchEntry(entry, whole, body)
      if (phrase) return [phrase]
      const matches = terms.map((term) => matchEntry(entry, term, body))
      const first = matches[0]
      return first && matches.every(Boolean)
        ? [{ ...first, exact: false, score: first.score / 2 }]
        : []
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.entry.reading.localeCompare(b.entry.reading, "ja")
    )
}

/** 入力した名称が、別名として複数の異なる現象に完全一致する場合の候補 */
export const findAmbiguous = (results: SearchResult[]) => {
  const exact = results.filter((result) => result.exact)
  return exact.length > 1 ? exact : []
}
