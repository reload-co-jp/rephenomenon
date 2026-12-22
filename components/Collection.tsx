import type { FC } from "react"
import { getContent, toText } from "@/lib/content"
import { ArticleCard } from "./ArticleCard"
import { Breadcrumb } from "./Breadcrumb"
import { CardGrid, PageHeader, Section } from "./Layout"
import { PhenomenonCard } from "./PhenomenonCard"

/** カテゴリーやタグに属する現象と読み物をまとめて表示する */
export const Collection: FC<{
  kind: "categories" | "tags"
  slug: string
  title: string
  lead?: string
  path: string
}> = ({ kind, slug, title, lead, path }) => {
  const { phenomena, articles } = getContent()
  const members = phenomena.filter((item) => item[kind].includes(slug))
  const reads = articles.filter((item) => item[kind].includes(slug))
  return (
    <>
      <Breadcrumb
        items={[
          { name: "現象辞典", path: "/phenomena/" },
          { name: title, path },
        ]}
      />
      <PageHeader title={title} lead={lead} />
      {members.length > 0 && (
        <Section title={`現象（${members.length}件）`}>
          <CardGrid>
            {members.map((item) => (
              <li key={item.id}>
                <PhenomenonCard
                  phenomenon={{ ...item, summary: toText(item.summary) }}
                />
              </li>
            ))}
          </CardGrid>
        </Section>
      )}
      {reads.length > 0 && (
        <Section title="読み物">
          {reads.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </Section>
      )}
    </>
  )
}
