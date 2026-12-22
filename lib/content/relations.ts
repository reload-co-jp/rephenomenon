import type { Phenomenon, Relation, RelationType } from "./schema"

/** 画面上の役割。caused-by は cause-effect を結果側から見たもので、データには登録しない */
export type RelationRole = RelationType | "caused-by"

export const relationRoles: Record<
  RelationRole,
  { label: string; badge: string; inverse: RelationRole }
> = {
  similar: { label: "類似する現象", badge: "類似", inverse: "similar" },
  contrast: { label: "対照的な現象", badge: "対照", inverse: "contrast" },
  "confused-with": {
    label: "混同されやすい現象",
    badge: "混同注意",
    inverse: "confused-with",
  },
  broader: { label: "上位概念", badge: "上位", inverse: "narrower" },
  narrower: { label: "下位概念", badge: "下位", inverse: "broader" },
  "cause-effect": {
    label: "引き起こしうる現象",
    badge: "結果",
    inverse: "caused-by",
  },
  "caused-by": {
    label: "原因となりうる現象",
    badge: "原因",
    inverse: "cause-effect",
  },
  related: { label: "その他の関連現象", badge: "関連", inverse: "related" },
}

export const relationRoleOrder = Object.keys(relationRoles) as RelationRole[]

export type ResolvedRelation = Pick<
  Relation,
  "note" | "common" | "difference" | "sources"
> & { role: RelationRole; targetId: string }

/** 登録された関係と、他の現象から登録された関係の逆方向をまとめて返す */
export const resolveRelations = (
  phenomena: Phenomenon[],
  id: string
): ResolvedRelation[] => {
  const outgoing = phenomena
    .filter((phenomenon) => phenomenon.id === id)
    .flatMap(({ relations }) =>
      relations.map(({ type, ...rest }) => ({ ...rest, role: type }))
    )
  const incoming = phenomena.flatMap((phenomenon) =>
    phenomenon.relations
      .filter((relation) => relation.targetId === id)
      .map(({ type, ...rest }) => ({
        ...rest,
        targetId: phenomenon.id,
        role: relationRoles[type].inverse,
      }))
  )
  return [...outgoing, ...incoming].sort(
    (a, b) =>
      relationRoleOrder.indexOf(a.role) - relationRoleOrder.indexOf(b.role)
  )
}
