import Link from "next/link"
import type { FC, ReactNode } from "react"
import { relationRoles } from "@/lib/content/relations"
import { toText, type LinkedRelation } from "@/lib/content"
import type { Phenomenon } from "@/lib/content/schema"
import { paths } from "@/lib/site"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"

const Scroll = styled("div")`
  overflow-x: auto;
  border: 1px solid ${theme.line};
  border-radius: 4px;
  background: ${theme.surface};
`

const Table = styled("table")`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.875rem;
  line-height: 1.7;
  & th,
  & td {
    min-width: 13rem;
    padding: 0.75rem 0.875rem;
    border-bottom: 1px solid ${theme.line};
    text-align: left;
    vertical-align: top;
  }
  & tr:last-child > * {
    border-bottom: 0;
  }
  & tr > :first-child {
    position: sticky;
    left: 0;
    min-width: 5.5rem;
    width: 5.5rem;
    background: ${theme.accentSoft};
    font-weight: 700;
  }
  & thead th {
    font-size: 0.9375rem;
  }
  & thead small {
    display: block;
    color: ${theme.muted};
    font-weight: 400;
  }
`

/** 基準となる現象と、共通点・相違点が登録された現象を並べて比較する */
export const PhenomenonComparison: FC<{
  phenomenon: Phenomenon
  relations: LinkedRelation[]
}> = ({ phenomenon, relations }) => {
  // 同じ現象が「類似」と「混同」の両方に登録されていても列は一つにする
  const targets = relations.filter(
    ({ common, difference, targetId }, index) =>
      common &&
      difference &&
      relations.findIndex((other) => other.targetId === targetId) === index
  )
  if (targets.length === 0) return null

  const all = [phenomenon, ...targets.map(({ target }) => target)]
  const rows: { label: string; cells: ReactNode[] }[] = [
    { label: "定義", cells: all.map(({ summary }) => toText(summary)) },
    { label: "対象", cells: all.map(({ profile }) => profile?.subject) },
    { label: "仕組み", cells: all.map(({ profile }) => profile?.mechanism) },
    {
      label: "具体例",
      cells: all.map(({ examples }) => examples && toText(examples[0])),
    },
    { label: "共通点", cells: ["—", ...targets.map(({ common }) => common)] },
    {
      label: "相違点",
      cells: ["—", ...targets.map(({ difference }) => difference)],
    },
  ]
  return (
    // 横スクロールをキーボードでも操作できるようにする
    <Scroll role="region" aria-label="現象の比較表" tabIndex={0}>
      <Table>
        <thead>
          <tr>
            <td />
            <th scope="col">{phenomenon.name}</th>
            {targets.map(({ target, role }) => (
              <th scope="col" key={target.id}>
                <Link href={paths.phenomenon(target.slug)}>{target.name}</Link>
                <small>{relationRoles[role].label}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows
            .filter(({ cells }) => cells.some(Boolean))
            .map(({ label, cells }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {cells.map((cell, index) => (
                  <td key={all[index].id}>{cell ?? "—"}</td>
                ))}
              </tr>
            ))}
        </tbody>
      </Table>
    </Scroll>
  )
}
