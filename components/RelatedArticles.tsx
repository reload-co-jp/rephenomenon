import type { FC } from "react"
import type { Article } from "@/lib/content/schema"
import { ArticleCard } from "./ArticleCard"

export const RelatedArticles: FC<{ articles: Article[] }> = ({ articles }) =>
  articles.map((article) => (
    <ArticleCard key={article.slug} article={article} />
  ))
