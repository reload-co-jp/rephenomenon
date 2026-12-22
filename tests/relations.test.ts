import { describe, expect, it } from "vitest"
import { resolveRelations } from "@/lib/content/relations"
import type { RelationType } from "@/lib/content/schema"
import { createPhenomenon } from "./fixtures"

const roles = (type: RelationType) => {
  const phenomena = [
    createPhenomenon("a", {
      relations: [
        {
          targetId: "b",
          type,
          note: "説明",
          common: "共通点",
          difference: "相違点",
        },
      ],
    }),
    createPhenomenon("b"),
  ]
  return [
    resolveRelations(phenomena, "a")[0].role,
    resolveRelations(phenomena, "b")[0].role,
  ]
}

describe("resolveRelations", () => {
  it.each([
    ["broader", "narrower"],
    ["narrower", "broader"],
    ["cause-effect", "caused-by"],
    ["similar", "similar"],
    ["contrast", "contrast"],
    ["confused-with", "confused-with"],
    ["related", "related"],
  ] as const)("%s は相手側で %s として表示する", (type, inverse) => {
    expect(roles(type)).toEqual([type, inverse])
  })

  it("逆方向の関係は登録元の現象を指す", () => {
    const phenomena = [
      createPhenomenon("a", {
        relations: [{ targetId: "b", type: "broader", note: "説明" }],
      }),
      createPhenomenon("b"),
    ]
    expect(resolveRelations(phenomena, "b")).toEqual([
      { targetId: "a", role: "narrower", note: "説明" },
    ])
  })
})
