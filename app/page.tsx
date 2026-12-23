import Link from "next/link"
import { ArticleCard } from "@/components/ArticleCard"
import { JsonLd } from "@/components/JsonLd"
import { CardGrid, Section } from "@/components/Layout"
import { PhenomenonCard } from "@/components/PhenomenonCard"
import { Search } from "@/components/Search"
import { TagList } from "@/components/TagList"
import {
  getArticle,
  getContent,
  getPhenomenonById,
  toText,
} from "@/lib/content"
import { isOriginal } from "@/lib/content/schema"
import { websiteJsonLd } from "@/lib/jsonLd"
import { createMetadata, paths, site } from "@/lib/site"
import { styled } from "@/lib/styled"
import { media, theme } from "@/lib/theme"

export const metadata = {
  ...createMetadata({
    title: `${site.name}｜名前のついた現象の辞典`,
    description: site.description,
    path: "/",
  }),
  title: { absolute: `${site.name}｜名前のついた現象の辞典` },
}

const Hero = styled("div")`
  display: grid;
  gap: 2.5rem;
  padding-block: 1.5rem 0;
  ${media.wide} {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 4rem;
    align-items: center;
    padding-block: 3rem 1rem;
  }
  & h1 {
    font-family: ${theme.heading};
    font-size: clamp(2rem, 1.5rem + 2.4vw, 3.25rem);
  }
  & h1 span {
    display: inline-block;
  }
  & p {
    margin: 1rem 0 1.5rem;
  }
`

/* 日常の一場面に、名前がマーカーで書き込まれる */
const Experiences = styled("ul")`
  list-style: none;
  & a {
    display: block;
    padding: 1rem 0;
    border-bottom: 1px solid ${theme.line};
    color: ${theme.ink};
    line-height: 1.7;
    text-decoration: none;
  }
  & strong {
    display: table;
    margin-top: 0.25rem;
    padding-inline: 0.25em;
    background: linear-gradient(transparent 45%, ${theme.marker} 45%);
    font-family: ${theme.heading};
    font-size: 1.25rem;
  }
  & a:hover strong {
    background: ${theme.marker};
  }
`

const Pairs = styled("ul")`
  display: grid;
  gap: 0 2.5rem;
  list-style: none;
  ${media.medium} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  & li {
    padding-block: 1rem;
    border-top: 1px solid ${theme.line};
  }
  & h3 {
    font-size: 1.0625rem;
  }
  & p {
    margin-top: 0.375rem;
    font-size: 0.9375rem;
  }
`

const Categories = styled("ul")`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 1.5rem;
  list-style: none;
  ${media.wide} {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  & a {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    padding-block: 0.75rem;
    border-bottom: 1px solid ${theme.line};
    text-decoration: none;
  }
  & a:hover {
    border-color: ${theme.accent};
  }
  & span {
    color: ${theme.muted};
  }
`

const More = styled("p")`
  margin-top: 1.25rem;
`

const Page = () => {
  const { phenomena: all, categories, tags, home } = getContent()
  const phenomena = all.filter((item) => !isOriginal(item))
  const originals = all.filter(isOriginal)
  const featured = home.featuredPhenomena.map(getPhenomenonById)
  const experiences = featured
    .filter(({ experience }) => experience)
    .slice(0, 4)
  const picks = featured.filter((item) => !experiences.includes(item))
  const pairs = phenomena
    .flatMap((from) =>
      from.relations
        .filter(({ type }) => type === "confused-with")
        .map((relation) => ({
          from,
          target: getPhenomenonById(relation.targetId),
          difference: relation.difference,
        }))
    )
    .slice(0, 6)

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <Hero>
        <div>
          <h1>
            <span>名前を知ると、</span>
            <span>日常の見え方が</span>
            <span>変わる。</span>
          </h1>
          <p>
            名前のついた現象・効果・法則を{phenomena.length}
            件収録。別名からも引けて、似ている概念との違いまでたどれる辞典です。
          </p>
          <Search />
        </div>
        <Experiences aria-label="身近な体験と現象の名前">
          {experiences.map(({ id, slug, name, experience }) => (
            <li key={id}>
              <Link href={paths.phenomenon(slug)}>
                {experience}
                <strong>{name}</strong>
              </Link>
            </li>
          ))}
        </Experiences>
      </Hero>

      <Section title="分野から探す">
        <Categories>
          {categories.map(({ slug, name }) => (
            <li key={slug}>
              <Link href={paths.category(slug)}>
                {name}
                <span>
                  {
                    phenomena.filter((item) => item.categories.includes(slug))
                      .length
                  }
                </span>
              </Link>
            </li>
          ))}
        </Categories>
      </Section>

      <Section
        title="似ているけれど、違う"
        lead="混同されやすい現象の組み合わせと、その分かれ目です。"
      >
        <Pairs>
          {pairs.map(({ from, target, difference }) => (
            <li key={`${from.id}-${target.id}`}>
              <h3>
                <Link href={paths.phenomenon(from.slug)}>{from.name}</Link>
                {" と "}
                <Link href={paths.phenomenon(target.slug)}>{target.name}</Link>
              </h3>
              <p>{difference}</p>
            </li>
          ))}
        </Pairs>
      </Section>

      <Section title="読み物">
        {home.featuredArticles.map((slug) => (
          <ArticleCard key={slug} article={getArticle(slug)} />
        ))}
        <More>
          <Link href="/articles/">読み物をすべて見る</Link>
        </More>
      </Section>

      <Section title="注目の現象">
        <CardGrid>
          {picks.map((item) => (
            <li key={item.id}>
              <PhenomenonCard
                phenomenon={{ ...item, summary: toText(item.summary) }}
              />
            </li>
          ))}
        </CardGrid>
        <More>
          <Link href="/phenomena/">現象辞典をすべて見る</Link>
        </More>
      </Section>

      {originals.length > 0 && (
        <Section
          title="当サイトが命名した現象"
          lead="既存の用語ではなく、運営者が名前をつけたものです。"
        >
          <CardGrid>
            {originals.slice(0, 3).map((item) => (
              <li key={item.id}>
                <PhenomenonCard
                  phenomenon={{ ...item, summary: toText(item.summary) }}
                />
              </li>
            ))}
          </CardGrid>
          <More>
            <Link href={paths.originals}>オリジナル現象名をすべて見る</Link>
          </More>
        </Section>
      )}

      <Section title="タグから探す">
        <TagList tags={tags} />
      </Section>
    </>
  )
}

export default Page
