import type { FC } from "react"
import { getContent, toText } from "@/lib/content"
import { isOriginal } from "@/lib/content/schema"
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
  const groups = [
    {
      label: "現象",
      items: members.filter((item) => !isOriginal(item)),
    },
    { label: "当サイトが命名した現象", items: members.filter(isOriginal) },
  ]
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
      {groups.map(
        ({ label, items }) =>
          items.length > 0 && (
            <Section key={label} title={`${label}（${items.length}件）`}>
              <CardGrid>
                {items.map((item) => (
                  <li key={item.id}>
                    <PhenomenonCard
                      phenomenon={{ ...item, summary: toText(item.summary) }}
                    />
                  </li>
                ))}
              </CardGrid>
            </Section>
          )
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
