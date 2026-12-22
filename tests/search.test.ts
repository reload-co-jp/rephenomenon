import { describe, expect, it } from "vitest"
import { getSearchIndex } from "@/lib/content"
import { findAmbiguous, normalize, searchPhenomena } from "@/lib/search"

const { entries, bodies } = getSearchIndex()
const search = (query: string) => searchPhenomena(entries, query, bodies)
const top = (query: string) => {
  const [result] = search(query)
  return [result.entry.id, result.kind]
}

describe("searchPhenomena", () => {
  it.each([
    ["バーナム効果", "barnum-effect", "name"],
    ["ばーなむ", "barnum-effect", "name"],
    ["フォアラー効果", "barnum-effect", "synonym"],
    ["forer EFFECT", "barnum-effect", "english-name"],
    ["ｂａｒｎｕｍ", "barnum-effect", "englishName"],
    ["ゼイガルニク", "zeigarnik-effect", "variant"],
    ["コンコルド効果", "sunk-cost-effect", "popular-name"],
    ["モンティホール問題", "monty-hall-problem", "name"],
    ["RHI", "rubber-hand-illusion", "abbreviation"],
  ])("「%s」で %s に到達し、一致した名称の種類が分かる", (query, id, kind) => {
    expect(top(query)).toEqual([id, kind])
  })

  it("複数の概念を指す別名は、すべての候補を示す", () => {
    const candidates = findAmbiguous(search("観察者効果"))
    expect(candidates.map(({ entry }) => entry.id).sort()).toEqual([
      "hawthorne-effect",
      "observer-effect-physics",
    ])
    expect(findAmbiguous(search("バーナム効果"))).toEqual([])
  })

  it("タグ、カテゴリー、体験、本文からも見つかる", () => {
    const ids = (query: string) => search(query).map(({ entry }) => entry.id)
    expect(ids("錯覚")).toContain("rubber-hand-illusion")
    expect(ids("言語学")).toContain("zipfs-law")
    expect(ids("サイレン")).toContain("doppler-effect")
    expect(ids("コンセント")).toContain("pareidolia")
    expect(ids("記憶 部屋")).toContain("doorway-effect")
  })

  it("記号や空白だけの検索語では何も返さない", () => {
    expect(search(" ・ ")).toEqual([])
    expect(search("存在しない言葉xyz")).toEqual([])
  })
})

describe("normalize", () => {
  it("表記の揺れをそろえる", () => {
    expect(normalize("ブーバ／キキ効果")).toBe(normalize("ブーバ/キキ効果"))
    expect(normalize("Baader–Meinhof")).toBe(normalize("baader-meinhof"))
  })
})
