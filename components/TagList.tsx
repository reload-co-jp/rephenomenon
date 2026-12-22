import Link from "next/link"
import type { FC } from "react"
import { paths } from "@/lib/site"
import { styled } from "@/lib/styled"

const List = styled("ul")`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.875rem;
  list-style: none;
  font-size: 0.875rem;
  & a {
    display: inline-block;
    padding-block: 0.125rem;
    text-decoration: none;
  }
  & a:hover {
    text-decoration: underline;
  }
`

export const TagList: FC<{
  tags: { slug: string; name: string; count?: number }[]
}> = ({ tags }) => (
  <List aria-label="タグ">
    {tags.map(({ slug, name, count }) => (
      <li key={slug}>
        <Link href={paths.tag(slug)}>
          #{name}
          {count !== undefined && `（${count}）`}
        </Link>
      </li>
    ))}
  </List>
)
