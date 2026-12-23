import { describe, expect, it } from "vitest"
import { loadContent } from "@/lib/content/loader"
import {
  phenomenonSchema,
  relationSchema,
  sourceSchema,
  type ContentData,
  type RelationType,
} from "@/lib/content/schema"
import { validateContent } from "@/lib/content/validate"
import { createContent, createPhenomenon } from "./fixtures"

const today = new Date("2026-06-01")
const messages = (data: ContentData, level: "error" | "warning" = "error") =>
  validateContent(data, today)
    .filter((issue) => issue.level === level)
    .map(({ message }) => message)
    .join("\n")
const relation = (targetId: string, type: RelationType) => ({
  targetId,
  type,
  note: "説明",
  common: "共通点",
  difference: "相違点",
})

describe("validateContent", () => {
  it("公開中のコンテンツにエラーがない", () => {
    const errors = validateContent(loadContent()).filter(
      ({ level }) => level === "error"
    )
    expect(errors).toEqual([])
  })

  it("存在しない現象・出典・カテゴリーを検出する", () => {
    const result = messages(
      createContent([
        createPhenomenon("a", {
          relations: [relation("missing", "related")],
          sources: ["source", "missing-source"],
          categories: ["missing-category"],
        }),
      ])
    )
    expect(result).toContain("現象「missing」が存在しません")
    expect(result).toContain("出典「missing-source」が存在しません")
    expect(result).toContain("カテゴリー「missing-category」が存在しません")
  })

  it("ID の重複を検出する", () => {
    expect(
      messages(createContent([createPhenomenon("a"), createPhenomenon("a")]))
    ).toContain("現象ID「a」が重複しています")
  })

  it("両側から登録された同じ関係を重複として検出する", () => {
    expect(
      messages(
        createContent([
          createPhenomenon("a", { relations: [relation("b", "similar")] }),
          createPhenomenon("b", { relations: [relation("a", "similar")] }),
        ])
      )
    ).toContain("重複または矛盾")
  })

  it("類似と対照のような矛盾を検出し、類似と混同の併記は認める", () => {
    const withTypes = (types: RelationType[]) =>
      messages(
        createContent([
          createPhenomenon("a", {
            relations: types.map((type) => relation("b", type)),
          }),
          createPhenomenon("b"),
        ])
      )
    expect(withTypes(["similar", "contrast"])).toContain("重複または矛盾")
    expect(withTypes(["similar", "confused-with"])).toBe("")
  })

  it("向きの異なる登録が混ざっていても、上位・下位の循環を検出する", () => {
    expect(
      messages(
        createContent([
          createPhenomenon("a", { relations: [relation("b", "broader")] }),
          createPhenomenon("b", { relations: [relation("c", "broader")] }),
          createPhenomenon("c", {
            relations: [relation("a", "broader")],
          }),
        ])
      )
    ).toContain("循環しています")
    expect(
      messages(
        createContent([
          createPhenomenon("a", {
            relations: [relation("b", "broader"), relation("c", "narrower")],
          }),
          createPhenomenon("b", { relations: [relation("c", "broader")] }),
          createPhenomenon("c"),
        ])
      )
    ).toContain("循環しています")
  })

  it("自分自身との関係を検出する", () => {
    expect(
      messages(
        createContent([
          createPhenomenon("a", { relations: [relation("a", "related")] }),
        ])
      )
    ).toContain("自分自身")
  })

  it("別名の衝突は、すべてに ambiguous を付けた場合だけ認める", () => {
    const withAlias = (ambiguous: boolean[]) =>
      messages(
        createContent(
          ambiguous.map((value, index) =>
            createPhenomenon(`p${index}`, {
              aliases: [
                {
                  name: index === 0 ? "カンサツ効果" : "かんさつ効果",
                  type: "synonym",
                  language: "ja",
                  ...(value && { ambiguous: true }),
                },
              ],
            })
          )
        )
      )
    expect(withAlias([false, false])).toContain("重複しています")
    expect(withAlias([true, false])).toContain("重複しています")
    expect(withAlias([true, true])).toBe("")
  })

  it("sources にない出典の引用と、壊れた記法を検出する", () => {
    const result = messages(
      createContent([
        createPhenomenon("a", {
          description: ["本文[@other]", "閉じ忘れ[@source"],
        }),
      ])
    )
    expect(result).toContain("sources にありません")
    expect(result).toContain("解釈できない")
  })

  it("実験の出典も sources に登録されているか確認する", () => {
    const experiment = { title: "実験", method: "方法", result: "結果" }
    const result = messages(
      createContent([
        createPhenomenon("a", {
          experiments: [{ ...experiment, sources: ["other"] }],
        }),
      ])
    )
    expect(result).toContain("出典「other」が sources にありません")
  })

  it("孤立した現象、使われない出典、古い確認日を警告する", () => {
    const result = messages(
      createContent([createPhenomenon("a", { lastReviewedAt: "2024-01-01" })], {
        sources: ["source", "unused"].map((id) => ({
          id,
          type: "paper",
          title: id,
          authors: [],
        })),
      }),
      "warning"
    )
    expect(result).toContain("孤立ページ")
    expect(result).toContain("「unused」はどこからも参照されていません")
    expect(result).toContain("日経過しています")
  })
})

describe("schema", () => {
  it("未知の項目、不正な種類、実在しない日付を拒否する", () => {
    const base = createPhenomenon("a")
    const accepts = (values: object) =>
      phenomenonSchema.safeParse({ ...base, ...values }).success
    expect(accepts({})).toBe(true)
    expect(accepts({ unknown: 1 })).toBe(false)
    expect(accepts({ classification: ["fact"] })).toBe(false)
    expect(accepts({ classification: ["original"] })).toBe(true)
    expect(accepts({ classification: ["original"], sources: [] })).toBe(true)
    expect(accepts({ sources: [] })).toBe(false)
    expect(accepts({ classification: ["original", "hypothesis"] })).toBe(false)
    expect(accepts({ lastReviewedAt: "2026-02-30" })).toBe(false)
    expect(accepts({ name: undefined })).toBe(false)
  })

  it("類似・対照・混同には共通点と相違点を求める", () => {
    const accepts = (type: string) =>
      relationSchema.safeParse({ targetId: "b", type, note: "説明" }).success
    expect(accepts("confused-with")).toBe(false)
    expect(accepts("related")).toBe(true)
    expect(accepts("caused-by")).toBe(false)
  })

  it("DOI の形式を確認する", () => {
    const source = { id: "a", type: "paper", title: "論文" }
    expect(
      sourceSchema.safeParse({ ...source, doi: "10.1037/x" }).success
    ).toBe(true)
    expect(
      sourceSchema.safeParse({ ...source, doi: "doi.org/x" }).success
    ).toBe(false)
  })
})
