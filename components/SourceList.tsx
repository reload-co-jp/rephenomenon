import type { FC } from "react"
import { sourceTypeLabels, type Source } from "@/lib/content/schema"
import { formatDate } from "@/lib/site"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"

const List = styled("ol")`
  max-width: ${theme.measure};
  padding-left: 2em;
  font-size: 0.9375rem;
  line-height: 1.7;
  & li + li {
    margin-top: 0.75rem;
  }
  & li:target {
    background: ${theme.accentSoft};
  }
  & small {
    display: block;
    color: ${theme.muted};
    font-size: 0.8125rem;
  }
`

const formatAuthors = (authors: string[]) =>
  authors.length > 4
    ? `${authors.slice(0, 3).join(", ")} ほか${authors.length - 3}名`
    : authors.join(", ")

export const SourceList: FC<{ sources: Source[] }> = ({ sources }) => (
  <List>
    {sources.map((source) => {
      const href = source.doi ? `https://doi.org/${source.doi}` : source.url
      const details = [
        source.publication,
        source.publishedAt && formatDate(source.publishedAt),
      ].filter(Boolean)
      return (
        <li key={source.id} id={`source-${source.id}`}>
          {source.authors.length > 0 && `${formatAuthors(source.authors)}. `}
          {href ? <a href={href}>{source.title}</a> : source.title}
          <small>
            {sourceTypeLabels[source.type]}
            {details.length > 0 && `｜${details.join("、")}`}
            {source.doi && `｜DOI: ${source.doi}`}
            {source.accessedAt && `｜${formatDate(source.accessedAt)}閲覧`}
          </small>
        </li>
      )
    })}
  </List>
)
