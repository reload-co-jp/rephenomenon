import { fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { ExperimentList } from "@/components/ExperimentList"
import { PhenomenonComparison } from "@/components/PhenomenonComparison"
import { PhenomenonExplorer } from "@/components/PhenomenonExplorer"
import { RichText } from "@/components/RichText"
import {
  getOnwardPaths,
  getPhenomenonById,
  getRelations,
  getSearchEntries,
} from "@/lib/content"

afterEach(() => window.history.replaceState(null, "", "/"))

describe("RichText", () => {
  it("現象リンクと出典番号を展開する", () => {
    render(
      <p>
        <RichText text="[[anchoring|基準]]の影響[@b]" sourceIds={["a", "b"]} />
      </p>
    )
    expect(screen.getByRole("link", { name: "基準" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/phenomena\/anchoring\/?$/)
    )
    expect(screen.getByRole("link", { name: "出典2" })).toHaveAttribute(
      "href",
      "#source-b"
    )
  })
})

describe("ExperimentList", () => {
  it("登録した項目と出典だけを表示する", () => {
    render(
      <ExperimentList
        experiments={[
          { title: "実験A", method: "手順", result: "結果文", sources: ["b"] },
        ]}
        sourceIds={["a", "b"]}
      />
    )
    expect(screen.getByRole("heading", { name: /実験A/ })).toBeInTheDocument()
    expect(screen.getByText("方法")).toBeInTheDocument()
    expect(screen.queryByText("対象")).not.toBeInTheDocument()
    expect(screen.getByRole("link", { name: "出典2" })).toHaveAttribute(
      "href",
      "#source-b"
    )
  })
})

describe("PhenomenonComparison", () => {
  it("登録した側と逆側の両方で比較表を表示する", () => {
    for (const [id, other] of [
      ["echo-chamber", "フィルターバブル"],
      ["filter-bubble", "エコーチェンバー"],
    ]) {
      const { unmount } = render(
        <PhenomenonComparison
          phenomenon={getPhenomenonById(id)}
          relations={getRelations(id)}
        />
      )
      expect(
        screen.getByRole("columnheader", { name: new RegExp(other) })
      ).toBeInTheDocument()
      expect(screen.getByRole("row", { name: /^相違点/ })).toBeInTheDocument()
      unmount()
    }
  })
})

describe("getOnwardPaths", () => {
  it("直接の関係と自分自身を含めない", () => {
    const direct = getRelations("confirmation-bias").map(
      ({ targetId }) => targetId
    )
    const onward = getOnwardPaths("confirmation-bias").map(
      ({ target }) => target.id
    )
    expect(onward.length).toBeGreaterThan(0)
    expect(onward).not.toContain("confirmation-bias")
    expect(onward.filter((id) => direct.includes(id))).toEqual([])
  })
})

describe("PhenomenonExplorer", () => {
  it("検索語で絞り込み、一致した名称の種類を示してURLに残す", () => {
    const entries = getSearchEntries()
    render(<PhenomenonExplorer entries={entries} />)
    expect(screen.getByRole("status")).toHaveTextContent(
      `${entries.length}件の現象`
    )
    fireEvent.change(screen.getByLabelText("検索語"), {
      target: { value: "フォアラー効果" },
    })
    const card = screen.getByRole("article")
    expect(within(card).getByRole("link")).toHaveTextContent("バーナム効果")
    expect(card).toHaveTextContent("別名に一致：フォアラー効果")
    expect(new URLSearchParams(window.location.search).get("q")).toBe(
      "フォアラー効果"
    )
  })

  it("関係性の種類で絞り込める", () => {
    const entries = getSearchEntries()
    const expected = entries
      .filter(({ id }) =>
        getRelations(id).some(({ role }) => role === "broader")
      )
      .map(({ name }) => name)
    render(<PhenomenonExplorer entries={entries} />)
    fireEvent.change(screen.getByLabelText("他の現象との関係"), {
      target: { value: "broader" },
    })
    const names = screen
      .getAllByRole("article")
      .map((card) => within(card).getByRole("link").textContent)
    expect(names).toHaveLength(expected.length)
    expect(names).toEqual(expect.arrayContaining(expected))
    expect(names).toContain("マンデラ効果")
    expect(names.length).toBeLessThan(entries.length)
  })

  it("当サイトが命名した現象を五十音の一覧から分ける", () => {
    render(<PhenomenonExplorer entries={getSearchEntries()} />)
    const sectionOf = (name: string) =>
      screen.getByRole("heading", { level: 2, name }).closest("section")!
    const name = "ピラトの手洗い"
    expect(
      within(sectionOf("当サイトが命名した現象")).getByRole("link", { name })
    ).toBeInTheDocument()
    expect(
      within(sectionOf("は行")).queryByRole("link", { name })
    ).not.toBeInTheDocument()
  })

  it("曖昧な名称では複数の候補を知らせる", () => {
    window.history.replaceState(null, "", "/phenomena/?q=観察者効果")
    render(<PhenomenonExplorer entries={getSearchEntries()} />)
    expect(
      screen.getByText(/複数の異なる現象を指す名称です/)
    ).toBeInTheDocument()
  })
})
