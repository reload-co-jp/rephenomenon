import { normalize } from "../search"
import { extractMdxReferences, parseInline } from "./inline"
import type { ContentData, Phenomenon, RelationType } from "./schema"

export type Issue = { level: "error" | "warning"; message: string }

const REVIEW_INTERVAL_DAYS = 365

/** 同じ2現象の間に併記しても矛盾しない組み合わせ */
const compatibleTypes: [RelationType, RelationType][] = [
  ["similar", "confused-with"],
  ["contrast", "confused-with"],
  ["similar", "cause-effect"],
]

const duplicates = (values: string[]) => [
  ...new Set(values.filter((value, index) => values.indexOf(value) !== index)),
]

export const phenomenonTexts = (phenomenon: Phenomenon): string[] => [
  phenomenon.summary,
  ...(phenomenon.confidence.note ? [phenomenon.confidence.note] : []),
  ...(phenomenon.description ?? []),
  ...(phenomenon.examples ?? []),
  ...(phenomenon.usages ?? []),
  ...(phenomenon.mechanism ?? []),
  ...(phenomenon.history ?? []),
  ...(phenomenon.experiments ?? []).flatMap(
    ({ title, period, participants, method, result }) =>
      [title, period, participants, method, result].filter(
        (value) => value !== undefined
      )
  ),
  ...(phenomenon.research ?? []),
  ...(phenomenon.conditions ?? []),
  ...(phenomenon.misconceptions ?? []),
  ...(phenomenon.limitations ?? []),
]

/** 上位・下位、または原因・結果をたどって自分に戻る経路を探す */
const findCycle = (edges: Map<string, string[]>): string[] | undefined => {
  const done = new Set<string>()
  const visit = (id: string, trail: string[]): string[] | undefined => {
    if (trail.includes(id)) return [...trail.slice(trail.indexOf(id)), id]
    if (done.has(id)) return undefined
    for (const next of edges.get(id) ?? []) {
      const cycle = visit(next, [...trail, id])
      if (cycle) return cycle
    }
    done.add(id)
    return undefined
  }
  for (const id of edges.keys()) {
    const cycle = visit(id, [])
    if (cycle) return cycle
  }
  return undefined
}

export const validateContent = (
  data: ContentData,
  today = new Date()
): Issue[] => {
  const issues: Issue[] = []
  const error = (message: string) => issues.push({ level: "error", message })
  const warning = (message: string) =>
    issues.push({ level: "warning", message })

  const { phenomena, sources, categories, tags, articles, home } = data
  const known = {
    現象: new Set(phenomena.map(({ id }) => id)),
    出典: new Set(sources.map(({ id }) => id)),
    カテゴリー: new Set(categories.map(({ slug }) => slug)),
    タグ: new Set(tags.map(({ slug }) => slug)),
    読み物: new Set(articles.map(({ slug }) => slug)),
  }
  const assertKnown = (
    owner: string,
    kind: keyof typeof known,
    ids: string[]
  ) => {
    for (const id of new Set(ids))
      if (!known[kind].has(id))
        error(`${owner}: ${kind}「${id}」が存在しません`)
  }

  // ID・slug の重複
  const uniqueKeys: [string, string[]][] = [
    ["現象ID", phenomena.map(({ id }) => id)],
    ["現象slug", phenomena.map(({ slug }) => slug)],
    ["現象名", phenomena.map(({ name }) => normalize(name))],
    ["出典ID", sources.map(({ id }) => id)],
    ["DOI", sources.flatMap(({ doi }) => (doi ? [doi.toLowerCase()] : []))],
    ["カテゴリーslug", categories.map(({ slug }) => slug)],
    ["タグslug", tags.map(({ slug }) => slug)],
    ["読み物slug", articles.map(({ slug }) => slug)],
  ]
  for (const [label, values] of uniqueKeys)
    for (const value of duplicates(values))
      error(`${label}「${value}」が重複しています`)

  // 名称・別名の重複と曖昧性
  const names = new Map<
    string,
    { id: string; name: string; ambiguous: boolean }[]
  >()
  const addName = (id: string, name: string, ambiguous: boolean) => {
    const key = normalize(name)
    names.set(key, [...(names.get(key) ?? []), { id, name, ambiguous }])
  }
  for (const { id, name, englishName, aliases } of phenomena) {
    addName(id, name, false)
    if (englishName) addName(id, englishName, false)
    aliases.forEach((alias) =>
      addName(id, alias.name, alias.ambiguous ?? false)
    )
  }
  for (const entries of names.values()) {
    const ids = new Set(entries.map(({ id }) => id))
    const literal = duplicates(entries.map(({ id, name }) => `${id}: ${name}`))
    for (const value of literal) error(`${value} が同じ現象内で重複しています`)
    if (ids.size > 1 && entries.some(({ ambiguous }) => !ambiguous))
      error(
        `名称「${entries[0].name}」が ${[...ids].join(", ")} で重複しています。複数の概念を指す別名なら、すべてに ambiguous: true を付けてください`
      )
    if (ids.size === 1 && entries.some(({ ambiguous }) => ambiguous))
      warning(
        `${[...ids][0]}: 別名「${entries[0].name}」は ambiguous ですが、他に該当する現象がありません`
      )
  }

  const usedSources = new Set<string>()
  const linkedPhenomena = new Set<string>()

  for (const phenomenon of phenomena) {
    const { id } = phenomenon
    assertKnown(id, "カテゴリー", phenomenon.categories)
    assertKnown(id, "タグ", phenomenon.tags)
    assertKnown(id, "出典", phenomenon.sources)
    phenomenon.sources.forEach((source) => usedSources.add(source))

    const tokens = phenomenonTexts(phenomenon).flatMap(parseInline)
    const cited = [
      ...tokens.flatMap((token) =>
        token.type === "citation" ? [token.id] : []
      ),
      ...(phenomenon.experiments ?? []).flatMap(({ sources: ids }) => ids),
    ]
    const mentioned = tokens.flatMap((token) =>
      token.type === "phenomenon" ? [token.id] : []
    )
    assertKnown(id, "現象", mentioned)
    const relationSources = phenomenon.relations.flatMap(
      ({ sources: ids }) => ids ?? []
    )
    assertKnown(id, "出典", relationSources)
    relationSources.forEach((source) => usedSources.add(source))
    for (const source of new Set(cited))
      if (!phenomenon.sources.includes(source))
        error(`${id}: 本文で引用した出典「${source}」が sources にありません`)
    for (const source of phenomenon.sources)
      if (!cited.includes(source))
        warning(`${id}: 出典「${source}」が本文の主張と対応づけられていません`)
    if (
      phenomenonTexts(phenomenon).some((value) =>
        /\[@|\[\[/.test(
          parseInline(value)
            .map((token) => (token.type === "text" ? token.value : ""))
            .join("")
        )
      )
    )
      error(`${id}: 解釈できない引用・リンク記法があります`)

    const age =
      (today.getTime() - Date.parse(phenomenon.lastReviewedAt)) / 86_400_000
    if (age > REVIEW_INTERVAL_DAYS)
      warning(`${id}: 最終確認から${Math.floor(age)}日経過しています`)
    if (age < -1) error(`${id}: 最終確認日が未来の日付です`)
  }

  // 関係性
  const pairs = new Map<
    string,
    { from: string; to: string; type: RelationType }[]
  >()
  const hierarchy = new Map<string, string[]>()
  const causality = new Map<string, string[]>()
  const addEdge = (edges: Map<string, string[]>, from: string, to: string) =>
    edges.set(from, [...(edges.get(from) ?? []), to])

  for (const { id, relations } of phenomena) {
    assertKnown(
      id,
      "現象",
      relations.map(({ targetId }) => targetId)
    )
    for (const { targetId, type } of relations) {
      if (targetId === id) {
        error(`${id}: 自分自身との関係が登録されています`)
        continue
      }
      linkedPhenomena.add(id).add(targetId)
      const key = [id, targetId].sort().join(" / ")
      pairs.set(key, [
        ...(pairs.get(key) ?? []),
        { from: id, to: targetId, type },
      ])
      if (type === "broader") addEdge(hierarchy, id, targetId)
      if (type === "narrower") addEdge(hierarchy, targetId, id)
      if (type === "cause-effect") addEdge(causality, id, targetId)
    }
  }
  for (const [key, entries] of pairs) {
    entries.forEach((a, index) =>
      entries.slice(index + 1).forEach((b) => {
        const compatible = compatibleTypes.some(
          (types) => types.includes(a.type) && types.includes(b.type)
        )
        if (a.type === b.type || !compatible)
          error(
            `${key}: 関係が重複または矛盾しています（${a.from} → ${a.to}: ${a.type}、${b.from} → ${b.to}: ${b.type}）。逆方向は自動で表示されるため、片方だけに登録してください`
          )
      })
    )
  }
  for (const [label, edges] of [
    ["上位・下位概念", hierarchy],
    ["原因・結果", causality],
  ] as const) {
    const cycle = findCycle(edges)
    if (cycle) error(`${label}が循環しています: ${cycle.join(" → ")}`)
  }

  // 読み物
  for (const article of articles) {
    const owner = `articles/${article.slug}`
    assertKnown(owner, "カテゴリー", article.categories)
    assertKnown(owner, "タグ", article.tags)
    assertKnown(owner, "現象", article.relatedPhenomena)
    assertKnown(owner, "読み物", article.relatedArticles)
    assertKnown(owner, "出典", article.sources)
    if (article.relatedArticles.includes(article.slug))
      error(`${owner}: 自分自身が関連記事に登録されています`)
    if (article.updatedAt && article.updatedAt < article.publishedAt)
      error(`${owner}: updatedAt が publishedAt より前の日付です`)
    const references = extractMdxReferences(article.body)
    assertKnown(owner, "現象", references.phenomena)
    for (const id of new Set(references.phenomena))
      if (!article.relatedPhenomena.includes(id))
        error(`${owner}: 本文の現象「${id}」が relatedPhenomena にありません`)
    for (const id of new Set(references.sources))
      if (!article.sources.includes(id))
        error(`${owner}: 本文で引用した出典「${id}」が sources にありません`)
    article.relatedPhenomena.forEach((id) => linkedPhenomena.add(id))
    article.sources.forEach((id) => usedSources.add(id))
  }

  assertKnown("home.json", "現象", home.featuredPhenomena)
  assertKnown("home.json", "読み物", home.featuredArticles)

  // 孤立・未使用
  for (const { id } of phenomena)
    if (!linkedPhenomena.has(id))
      warning(`${id}: 他の現象や読み物とつながっていない孤立ページです`)
  for (const { id } of sources)
    if (!usedSources.has(id))
      warning(`出典「${id}」はどこからも参照されていません`)
  for (const [kind, items] of [
    ["categories", categories],
    ["tags", tags],
  ] as const)
    for (const { slug, name } of items)
      if (
        ![...phenomena, ...articles].some((item) => item[kind].includes(slug))
      )
        warning(`${kind}「${name}」に属するコンテンツがありません`)

  return issues
}
