import Link from "next/link"
import type { FC } from "react"
import { getPhenomenonById } from "@/lib/content"
import type { Article } from "@/lib/content/schema"
import { formatDate, paths } from "@/lib/site"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"

const Card = styled("article")`
  padding-block: 1.25rem;
  border-top: 1px solid ${theme.line};
  & h3 {
    font-family: ${theme.heading};
    font-size: 1.25rem;
  }
  & h3 a {
    color: ${theme.ink};
  }
  & p {
    max-width: ${theme.measure};
    margin-top: 0.375rem;
  }
  & small {
    display: block;
    margin-top: 0.5rem;
    color: ${theme.muted};
    font-size: 0.8125rem;
  }
`

export const ArticleCard: FC<{ article: Article }> = ({ article }) => (
  <Card>
    <h3>
      <Link href={paths.article(article.slug)}>{article.title}</Link>
    </h3>
    <p>{article.description}</p>
    <small>
      <time dateTime={article.publishedAt}>
        {formatDate(article.publishedAt)}
      </time>
      {"　登場する現象："}
      {article.relatedPhenomena
        .slice(0, 4)
        .map((id) => getPhenomenonById(id).name)
        .join("、")}
      {article.relatedPhenomena.length > 4 && "ほか"}
    </small>
  </Card>
)
