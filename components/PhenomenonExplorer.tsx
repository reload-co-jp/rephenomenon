"use client"

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FC,
  type ReactNode,
} from "react"
import { relationRoleOrder, relationRoles } from "@/lib/content/relations"
import { classificationLabels, isOriginal } from "@/lib/content/schema"
import {
  findAmbiguous,
  normalize,
  searchPhenomena,
  type SearchEntry,
} from "@/lib/search"
import { styled } from "@/lib/styled"
import { media, theme } from "@/lib/theme"
import { CardGrid } from "./Layout"
import { matchLabels } from "./matchLabel"
import { PhenomenonCard } from "./PhenomenonCard"
import { SearchField } from "./Search"
import { useSearchIndex } from "./useSearchIndex"

const Filters = styled("form")`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  padding: 1.25rem;
  background: ${theme.accentSoft};
  border-radius: 4px;
  ${media.wide} {
    grid-template-columns: minmax(0, 2fr) repeat(3, minmax(0, 1fr));
  }
  & label {
    display: block;
    margin-bottom: 0.25rem;
    font-size: 0.8125rem;
    font-weight: 700;
  }
  & select {
    width: 100%;
    height: 2.75rem;
    padding: 0 0.5rem;
    background: ${theme.surface};
    border: 1px solid ${theme.muted};
    border-radius: 4px;
    font-size: 1rem;
  }
  & input {
    height: calc(2.75rem - 2px);
  }
`

const Status = styled("p")`
  margin: 1.5rem 0 1rem;
  color: ${theme.muted};
  font-size: 0.9375rem;
`

const Notice = styled("p")`
  margin-bottom: 1rem;
  padding: 0.75rem 1rem;
  border-left: 4px solid ${theme.accent};
  background: ${theme.surface};
`

const Row = styled("section")`
  margin-top: 2rem;
  & h2 {
    margin-bottom: 0.75rem;
    font-size: 1rem;
  }
`

const ClearButton = styled("button")`
  margin-left: 0.75rem;
  padding: 0.25rem 0.5rem;
  border: 0;
  background: none;
  color: ${theme.accent};
  text-decoration: underline;
  cursor: pointer;
`

const rows = [
  ["あ行", "あいうえおぁぃぅぇぉゔ"],
  ["か行", "かきくけこがぎぐげご"],
  ["さ行", "さしすせそざじずぜぞ"],
  ["た行", "たちつてとだぢづでど"],
  ["な行", "なにぬねの"],
  ["は行", "はひふへほばびぶべぼぱぴぷぺぽ"],
  ["ま行", "まみむめも"],
  ["や行", "やゆよ"],
  ["ら行", "らりるれろ"],
  ["わ行", "わをん"],
] as const

/** 既存の現象を五十音順に並べ、当サイトが命名したものは最後に分けて置く */
const groups: { label: string; includes: (entry: SearchEntry) => boolean }[] = [
  ...rows.map(([label, letters]) => ({
    label,
    includes: (entry: SearchEntry) =>
      !isOriginal(entry) && letters.includes(entry.reading[0]),
  })),
  { label: "当サイトが命名した現象", includes: isOriginal },
]

const filterKeys = ["q", "category", "relation", "classification"] as const
type FilterValues = Record<(typeof filterKeys)[number], string>

const toFilters = (search: string): FilterValues => {
  const params = new URLSearchParams(search)
  return {
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
    relation: params.get("relation") ?? "",
    classification: params.get("classification") ?? "",
  }
}
const emptyFilters = toFilters("")
const subscribe = () => () => {}

/** 検索語・カテゴリー・関係性・分類で絞り込む。条件はURLに反映し、共有できる */
export const PhenomenonExplorer: FC<{ entries: SearchEntry[] }> = ({
  entries,
}) => {
  // 静的HTMLには全件を出力し、表示後にURLの条件を適用する
  const initialSearch = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => ""
  )
  const [edited, setEdited] = useState<FilterValues>()
  const filters = edited ?? toFilters(initialSearch)
  const { index, request } = useSearchIndex()
  const hasQuery = normalize(filters.q) !== ""

  useEffect(() => {
    if (hasQuery) request()
  }, [hasQuery, request])

  const update = (values: Partial<FilterValues>) => {
    const next = { ...filters, ...values }
    setEdited(next)
    const params = new URLSearchParams(
      filterKeys.flatMap((key) => (next[key] ? [[key, next[key]]] : []))
    ).toString()
    try {
      window.history.replaceState(
        null,
        "",
        params ? `?${params}` : window.location.pathname
      )
    } catch {
      // ブラウザーがURL更新の頻度を制限しても、絞り込み自体は続ける
    }
  }

  const candidates = entries.filter(
    (entry) =>
      (!filters.category ||
        entry.categories.some(({ slug }) => slug === filters.category)) &&
      (!filters.relation ||
        entry.relationRoles.some((role) => role === filters.relation)) &&
      (!filters.classification ||
        entry.classification.some((value) => value === filters.classification))
  )
  const results = searchPhenomena(candidates, filters.q, index?.bodies)
  const ambiguous = findAmbiguous(results)
  const count = hasQuery ? results.length : candidates.length
  const filtered = filterKeys.some((key) => filters[key])

  const categories = [
    ...new Map(
      entries.flatMap((entry) =>
        entry.categories.map(({ slug, name }) => [slug, name] as const)
      )
    ),
  ]
  const usedRoles = relationRoleOrder.filter((role) =>
    entries.some(({ relationRoles: roles }) => roles.includes(role))
  )

  const select = (
    key: keyof FilterValues,
    label: string,
    options: (readonly [string, string])[]
  ): ReactNode => (
    <div>
      <label htmlFor={`filter-${key}`}>{label}</label>
      <select
        id={`filter-${key}`}
        name={key}
        value={filters[key]}
        onChange={(event) => update({ [key]: event.target.value })}
      >
        <option value="">すべて</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </div>
  )

  return (
    <>
      <Filters
        role="search"
        aria-label="現象の絞り込み"
        onSubmit={(event) => event.preventDefault()}
      >
        <div>
          <label htmlFor="filter-q">検索語</label>
          <SearchField>
            <input
              id="filter-q"
              type="search"
              name="q"
              autoComplete="off"
              placeholder="名称・別名・体験など"
              value={filters.q}
              onChange={(event) => update({ q: event.target.value })}
            />
          </SearchField>
        </div>
        {select("category", "カテゴリー", categories)}
        {select(
          "relation",
          "他の現象との関係",
          usedRoles.map(
            (role) => [role, `${relationRoles[role].label}がある`] as const
          )
        )}
        {select("classification", "分類", Object.entries(classificationLabels))}
      </Filters>

      <Status role="status">
        {count > 0
          ? `${count}件の現象`
          : "条件に合う現象はありません。検索語を短くするか、絞り込みを減らしてください。"}
        {filtered && (
          <ClearButton type="button" onClick={() => update(emptyFilters)}>
            条件をすべて外す
          </ClearButton>
        )}
      </Status>

      {ambiguous.length > 0 && (
        <Notice>
          「{filters.q}」は複数の異なる現象を指す名称です：
          {ambiguous.map(({ entry }) => entry.name).join("、")}
        </Notice>
      )}

      {hasQuery ? (
        <CardGrid>
          {results.map(({ entry, kind, matchedText }) => (
            <li key={entry.id}>
              <PhenomenonCard
                phenomenon={entry}
                match={
                  <>
                    {matchLabels[kind]}
                    {kind !== "text" && (
                      <>
                        ：<mark>{matchedText}</mark>
                      </>
                    )}
                  </>
                }
              />
            </li>
          ))}
        </CardGrid>
      ) : (
        groups.map(({ label, includes }) => {
          const members = candidates.filter(includes)
          return (
            members.length > 0 && (
              <Row key={label}>
                <h2>{label}</h2>
                <CardGrid>
                  {members.map((entry) => (
                    <li key={entry.id}>
                      <PhenomenonCard phenomenon={entry} />
                    </li>
                  ))}
                </CardGrid>
              </Row>
            )
          )
        })
      )}
    </>
  )
}
