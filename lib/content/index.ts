import type { SearchEntry, SearchIndex } from "../search"
import { toPlainText } from "./inline"
import { loadContent } from "./loader"
import {
  resolveRelations,
  type RelationRole,
  type ResolvedRelation,
} from "./relations"
import type { ContentData, Phenomenon, Source } from "./schema"
import { phenomenonTexts, validateContent } from "./validate"

// 開発中は編集を反映できるよう短時間だけ保持し、ビルド中は一度だけ読み込む
const cacheDuration = process.env.NODE_ENV === "production" ? Infinity : 1000
let cache: { data: ContentData; loadedAt: number } | undefined

export const getContent = (): ContentData => {
  if (cache && Date.now() - cache.loadedAt < cacheDuration) return cache.data
  const data = loadContent()
  const errors = validateContent(data).filter(({ level }) => level === "error")
  if (errors.length > 0)
    throw new Error(errors.map(({ message }) => message).join("\n"))
  cache = { data, loadedAt: Date.now() }
  return data
}

const required = <T>(value: T | undefined, label: string): T => {
  if (!value) throw new Error(`${label} が見つかりません`)
  return value
}

export const getPhenomenonById = (id: string) =>
  required(
    getContent().phenomena.find((phenomenon) => phenomenon.id === id),
    `現象「${id}」`
  )
export const getPhenomenonBySlug = (slug: string) =>
  required(
    getContent().phenomena.find((phenomenon) => phenomenon.slug === slug),
    `現象「${slug}」`
  )
export const getArticle = (slug: string) =>
  required(
    getContent().articles.find((article) => article.slug === slug),
    `読み物「${slug}」`
  )
export const getCategory = (slug: string) =>
  required(
    getContent().categories.find((category) => category.slug === slug),
    `カテゴリー「${slug}」`
  )
export const getTag = (slug: string) =>
  required(
    getContent().tags.find((tag) => tag.slug === slug),
    `タグ「${slug}」`
  )
export const getSources = (ids: string[]): Source[] =>
  ids.map((id) =>
    required(
      getContent().sources.find((source) => source.id === id),
      `出典「${id}」`
    )
  )

export type LinkedRelation = ResolvedRelation & { target: Phenomenon }

export const getRelations = (id: string): LinkedRelation[] =>
  resolveRelations(getContent().phenomena, id).map((relation) => ({
    ...relation,
    target: getPhenomenonById(relation.targetId),
  }))

export type OnwardPath = {
  via: Phenomenon
  role: RelationRole
  target: Phenomenon
}

/** 直接は関係づけられていない、もう一歩先の現象 */
export const getOnwardPaths = (id: string, limit = 6): OnwardPath[] => {
  const direct = getRelations(id)
  const seen = new Set([id, ...direct.map(({ targetId }) => targetId)])
  const candidates = direct.map(({ target: via }) =>
    getRelations(via.id).map(({ role, target }) => ({ via, role, target }))
  )
  const paths: OnwardPath[] = []
  // 経由する現象が偏らないよう、順番に1件ずつ取り出す
  while (paths.length < limit && candidates.some((list) => list.length > 0))
    for (const list of candidates) {
      const next = list.shift()
      if (next && !seen.has(next.target.id) && paths.length < limit) {
        seen.add(next.target.id)
        paths.push(next)
      }
    }
  return paths
}

export const getArticlesFor = (phenomenonId: string) =>
  getContent().articles.filter(({ relatedPhenomena }) =>
    relatedPhenomena.includes(phenomenonId)
  )

export const toText = (value: string) =>
  toPlainText(
    value,
    (id) => getContent().phenomena.find((item) => item.id === id)?.name
  )

export const getSearchEntries = (): SearchEntry[] =>
  getContent().phenomena.map((phenomenon) => ({
    id: phenomenon.id,
    slug: phenomenon.slug,
    name: phenomenon.name,
    reading: phenomenon.reading,
    englishName: phenomenon.englishName,
    aliases: phenomenon.aliases.map(({ name, type }) => ({ name, type })),
    summary: toText(phenomenon.summary),
    experience: phenomenon.experience,
    categories: phenomenon.categories.map((slug) => {
      const { name } = getCategory(slug)
      return { slug, name }
    }),
    tags: phenomenon.tags.map((slug) => getTag(slug).name),
    classification: phenomenon.classification,
    relationRoles: [
      ...new Set(getRelations(phenomenon.id).map(({ role }) => role)),
    ],
  }))

export const getSearchIndex = (): SearchIndex => ({
  entries: getSearchEntries(),
  bodies: Object.fromEntries(
    getContent().phenomena.map((phenomenon) => [
      phenomenon.id,
      phenomenonTexts(phenomenon).map(toText).join(""),
    ])
  ),
})
