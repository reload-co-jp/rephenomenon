import Image from "next/image"
import { Breadcrumb } from "@/components/Breadcrumb"
import { CategoryBadge } from "@/components/CategoryBadge"
import { JsonLd } from "@/components/JsonLd"
import { CardGrid, PageHeader, Prose, Section } from "@/components/Layout"
import { MdxContent } from "@/components/MdxContent"
import { PhenomenonCard } from "@/components/PhenomenonCard"
import { RelatedArticles } from "@/components/RelatedArticles"
import { SourceList } from "@/components/SourceList"
import { TagList } from "@/components/TagList"
import {
  getArticle,
  getCategory,
  getContent,
  getPhenomenonById,
  getSources,
  getTag,
  toText,
} from "@/lib/content"
import { articleJsonLd } from "@/lib/jsonLd"
import { createMetadata, formatDate, paths } from "@/lib/site"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  getContent().articles.map(({ slug }) => ({ slug }))

export const generateMetadata = async ({ params }: Props) => {
  const { title, description, slug, thumbnail, publishedAt, updatedAt } =
    getArticle((await params).slug)
  return createMetadata({
    title,
    description,
    path: paths.article(slug),
    image: thumbnail,
    article: {
      publishedTime: publishedAt,
      modifiedTime: updatedAt ?? publishedAt,
    },
  })
}

const Meta = styled("div")`
  display: grid;
  gap: 0.625rem;
  margin-bottom: 2.5rem;
  color: ${theme.muted};
  font-size: 0.875rem;
`

const Row = styled("div")`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`

const Page = async ({ params }: Props) => {
  const article = getArticle((await params).slug)
  const sources = getSources(article.sources)
  return (
    <article>
      <JsonLd data={articleJsonLd(article, sources)} />
      <Breadcrumb
        items={[
          { name: "読み物", path: "/articles/" },
          { name: article.title, path: paths.article(article.slug) },
        ]}
      />
      <PageHeader title={article.title} lead={article.description} />
      <Meta>
        <p>
          <time dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}公開
          </time>
          {article.updatedAt && (
            <time dateTime={article.updatedAt}>
              、{formatDate(article.updatedAt)}更新
            </time>
          )}
        </p>
        <Row>
          {article.categories.map((slug) => (
            <CategoryBadge
              key={slug}
              slug={slug}
              name={getCategory(slug).name}
            />
          ))}
        </Row>
        {article.tags.length > 0 && <TagList tags={article.tags.map(getTag)} />}
      </Meta>
      {article.thumbnail && (
        <Image
          src={article.thumbnail}
          alt=""
          width={1200}
          height={630}
          style={{ width: "100%", height: "auto", marginBottom: "2.5rem" }}
        />
      )}
      <Prose>
        <MdxContent article={article} />
      </Prose>
      <Section title="この記事に登場した現象">
        <CardGrid>
          {article.relatedPhenomena.map(getPhenomenonById).map((item) => (
            <li key={item.id}>
              <PhenomenonCard
                phenomenon={{ ...item, summary: toText(item.summary) }}
              />
            </li>
          ))}
        </CardGrid>
      </Section>
      {article.relatedArticles.length > 0 && (
        <Section title="あわせて読む">
          <RelatedArticles articles={article.relatedArticles.map(getArticle)} />
        </Section>
      )}
      {sources.length > 0 && (
        <Section title="参考文献・出典">
          <SourceList sources={sources} />
        </Section>
      )}
    </article>
  )
}

export default Page
