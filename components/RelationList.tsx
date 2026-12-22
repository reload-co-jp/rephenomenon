import Link from "next/link"
import type { FC } from "react"
import { relationRoles } from "@/lib/content/relations"
import type { LinkedRelation } from "@/lib/content"
import { paths } from "@/lib/site"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"
import { Citation } from "./RichText"

const List = styled("ul")`
  max-width: ${theme.measure};
  list-style: none;
  & li {
    padding-block: 0.875rem;
    border-top: 1px solid ${theme.line};
  }
  & li:last-child {
    border-bottom: 1px solid ${theme.line};
  }
  & a {
    font-weight: 700;
  }
  & p {
    margin-top: 0.25rem;
    font-size: 0.9375rem;
  }
`

export const RelationBadge = styled("span")`
  display: inline-block;
  margin-right: 0.625rem;
  padding: 0.05rem 0.5rem;
  border-radius: 3px;
  background: ${theme.accentSoft};
  font-size: 0.75rem;
`

/** 名称・関係性の種類・説明をまとめて表示する */
export const RelationList: FC<{
  relations: LinkedRelation[]
  sourceIds: string[]
}> = ({ relations, sourceIds }) => (
  <List>
    {relations.map(({ role, target, note, sources }) => (
      <li key={`${role}-${target.id}`}>
        <RelationBadge>{relationRoles[role].badge}</RelationBadge>
        <Link href={paths.phenomenon(target.slug)}>{target.name}</Link>
        <p>
          {note}
          {sources?.map((id) => (
            <Citation key={id} id={id} sourceIds={sourceIds} />
          ))}
        </p>
      </li>
    ))}
  </List>
)
