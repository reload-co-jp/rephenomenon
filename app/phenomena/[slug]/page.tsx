import Link from "next/link"
import { Fragment, type ReactNode } from "react"
import { AliasList } from "@/components/AliasList"
import { Breadcrumb } from "@/components/Breadcrumb"
import { CategoryBadge } from "@/components/CategoryBadge"
import { ExperimentList } from "@/components/ExperimentList"
import { InArticleAd } from "@/components/InArticleAd"
import { JsonLd } from "@/components/JsonLd"
import { PhenomenonComparison } from "@/components/PhenomenonComparison"
import { RelatedArticles } from "@/components/RelatedArticles"
import { RelatedPhenomena } from "@/components/RelatedPhenomena"
import { RelationList } from "@/components/RelationList"
import { RichText } from "@/components/RichText"
import { SourceList } from "@/components/SourceList"
import { TagList } from "@/components/TagList"
import {
  getArticlesFor,
  getCategory,
  getContent,
  getOnwardPaths,
  getPhenomenonBySlug,
  getRelations,
  getSources,
  getTag,
  toText,
} from "@/lib/content"
import type { RelationRole } from "@/lib/content/relations"
import {
  classificationLabels,
  confidenceLabels,
  isOriginal,
} from "@/lib/content/schema"
import { phenomenonJsonLd } from "@/lib/jsonLd"
import { createMetadata, formatDate, paths } from "@/lib/site"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  getContent().phenomena.map(({ slug }) => ({ slug }))

export const generateMetadata = async ({ params }: Props) => {
  const phenomenon = getPhenomenonBySlug((await params).slug)
  const { name, englishName, aliases, slug } = phenomenon
  const otherNames = aliases
    .filter(({ language }) => language === "ja")
    .map((alias) => alias.name)
  return createMetadata({
    title: `${name}とは${englishName ? `（${englishName}）` : ""}`,
    description: `${toText(phenomenon.summary)}${
      otherNames.length > 0 ? `別名：${otherNames.join("、")}。` : ""
    }`,
    path: paths.phenomenon(slug),
  })
}

const Entry = styled("header")`
  padding-bottom: 2rem;
  border-bottom: 1px solid ${theme.line};
  & h1 {
    display: table;
    padding-inline: 0.15em;
    margin-left: -0.15em;
    background: linear-gradient(transparent 62%, ${theme.marker} 62%);
    font-family: ${theme.heading};
    font-size: clamp(2rem, 1.5rem + 2.4vw, 3rem);
  }
`

const Names = styled("p")`
  margin-top: 0.5rem;
  color: ${theme.muted};
  & span + span::before {
    content: "｜";
  }
`

const Summary = styled("p")`
  margin-block: 1.25rem;
  font-size: 1.1875rem;
`

const OriginalNotice = styled("p")`
  margin-block: 1.25rem;
  padding: 0.75rem 1rem;
  border-left: 4px solid ${theme.accent};
  background: ${theme.accentSoft};
  font-size: 0.9375rem;
`

const Badges = styled("div")`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
`

const Contents = styled("nav")`
  margin-top: 2rem;
  font-size: 0.9375rem;
  & h2 {
    margin-bottom: 0.25rem;
    font-size: 0.9375rem;
  }
  & ol {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
    gap: 0 1.5rem;
    list-style: none;
  }
  & a {
    display: block;
    padding-block: 0.25rem;
    text-decoration: none;
  }
  & a:hover {
    text-decoration: underline;
  }
`

const Block = styled("section")`
  margin-top: 3rem;
  & > h2 {
    margin-bottom: 1rem;
    font-family: ${theme.heading};
    font-size: 1.5rem;
  }
  & > h3 {
    margin: 1.75rem 0 0.75rem;
    font-size: 1.0625rem;
  }
  & > p + p {
    margin-top: 1.25em;
  }
  & > ul:not([class]) {
    padding-left: 1.4em;
  }
  & > ul:not([class]) > li + li {
    margin-top: 0.625em;
  }
`

const Assessment = styled("dl")`
  margin-top: 2rem;
  padding: 1rem 1.25rem;
  background: ${theme.accentSoft};
  border-radius: 4px;
  font-size: 0.9375rem;
  & dt {
    font-size: 0.8125rem;
    font-weight: 700;
  }
  & dd + dt {
    margin-top: 0.75rem;
  }
`

const relationSections: { id: string; title: string; roles: RelationRole[] }[] =
  [
    { id: "similar", title: "類似する現象", roles: ["similar"] },
    {
      id: "contrast",
      title: "対比・混同されやすい現象",
      roles: ["contrast", "confused-with"],
    },
    {
      id: "hierarchy",
      title: "上位・下位概念",
      roles: ["broader", "narrower"],
    },
    {
      id: "related",
      title: "その他の関連現象",
      roles: ["cause-effect", "caused-by", "related"],
    },
  ]

const Page = async ({ params }: Props) => {
  const phenomenon = getPhenomenonBySlug((await params).slug)
  const { name, englishName, aliases, confidence } = phenomenon
  const original = isOriginal(phenomenon)
  const relations = getRelations(phenomenon.id)
  const sourceIds = [
    ...new Set([
      ...phenomenon.sources,
      ...relations.flatMap(({ sources }) => sources ?? []),
    ]),
  ]
  const sources = getSources(sourceIds)
  const articles = getArticlesFor(phenomenon.id)

  const rich = (text: string) => <RichText text={text} sourceIds={sourceIds} />
  const prose = (texts?: string[]) =>
    texts?.map((text) => <p key={text}>{rich(text)}</p>)
  const list = (texts?: string[]) =>
    texts && (
      <ul>
        {texts.map((text) => (
          <li key={text}>{rich(text)}</li>
        ))}
      </ul>
    )

  const comparable = relations.some(({ common, difference }) =>
    Boolean(common && difference)
  )
  const sections: { id: string; title: string; body: ReactNode }[] = [
    {
      id: "examples",
      title: "日常での具体例",
      body: list(phenomenon.examples),
    },
    {
      id: "usages",
      title: "言葉の使い方",
      body: list(phenomenon.usages),
    },
    {
      id: "description",
      title: "詳しい説明",
      body: prose(phenomenon.description),
    },
    {
      id: "mechanism",
      title: "発生する仕組み",
      body: prose(phenomenon.mechanism),
    },
    {
      id: "history",
      title: original ? "語源・由来" : "歴史・研究背景",
      body: (phenomenon.history || phenomenon.research) && (
        <>
          {prose(phenomenon.history)}
          {phenomenon.research && <h3>研究で分かっていること</h3>}
          {prose(phenomenon.research)}
        </>
      ),
    },
    {
      id: "experiments",
      title: "実際に行われた実験・調査",
      body: phenomenon.experiments && (
        <ExperimentList
          experiments={phenomenon.experiments}
          sourceIds={sourceIds}
        />
      ),
    },
    {
      id: "conditions",
      title: original ? "特徴" : "成立条件・適用範囲",
      body: list(phenomenon.conditions),
    },
    {
      id: "misconceptions",
      title: "誤解されやすい点",
      body: list(phenomenon.misconceptions),
    },
    {
      id: "limitations",
      title: "限界・異論",
      body: list(phenomenon.limitations),
    },
    {
      id: "aliases",
      title: "別名・関連用語",
      body: aliases.length > 0 && <AliasList aliases={aliases} />,
    },
    ...relationSections.map(({ id, title, roles }) => {
      const members = relations.filter(({ role }) => roles.includes(role))
      return {
        id,
        title,
        body: members.length > 0 && (
          <RelationList relations={members} sourceIds={sourceIds} />
        ),
      }
    }),
    {
      id: "comparison",
      title: "違いを比べる",
      body: comparable && (
        <PhenomenonComparison phenomenon={phenomenon} relations={relations} />
      ),
    },
    {
      id: "articles",
      title: "この現象が登場する読み物",
      body: articles.length > 0 && <RelatedArticles articles={articles} />,
    },
    {
      id: "onward",
      title: "さらに先の現象へ",
      body: getOnwardPaths(phenomenon.id).length > 0 && (
        <RelatedPhenomena phenomenonId={phenomenon.id} />
      ),
    },
    {
      id: "sources",
      title: "参考文献・出典",
      body: sources.length > 0 && <SourceList sources={sources} />,
    },
  ].filter(({ body }) => body)

  return (
    <article>
      <JsonLd
        data={phenomenonJsonLd(phenomenon, toText(phenomenon.summary), sources)}
      />
      <Breadcrumb
        items={[
          original
            ? { name: "オリジナル現象名", path: paths.originals }
            : { name: "現象辞典", path: "/phenomena/" },
          { name, path: paths.phenomenon(phenomenon.slug) },
        ]}
      />
      <Entry>
        <h1>{name}</h1>
        <Names>
          {englishName && <span lang="en">{englishName}</span>}
          {aliases
            .filter(({ language }) => language === "ja")
            .slice(0, 3)
            .map((alias) => (
              <span key={alias.name}>{alias.name}</span>
            ))}
        </Names>
        {original && (
          <OriginalNotice>
            当サイトの運営者が考案した名称です。学術用語や、広く使われている言葉ではありません。
            <Link href={paths.originals}>オリジナル現象名について</Link>
          </OriginalNotice>
        )}
        <Summary>{rich(phenomenon.summary)}</Summary>
        <Badges>
          {phenomenon.categories.map((slug) => (
            <CategoryBadge
              key={slug}
              slug={slug}
              name={getCategory(slug).name}
            />
          ))}
        </Badges>
        {phenomenon.tags.length > 0 && (
          <TagList tags={phenomenon.tags.map(getTag)} />
        )}
      </Entry>
      <Contents aria-label="目次">
        <h2>目次</h2>
        <ol>
          {sections.map(({ id, title }) => (
            <li key={id}>
              <a href={`#${id}`}>{title}</a>
            </li>
          ))}
        </ol>
      </Contents>
      <Assessment>
        <dt>概念の分類</dt>
        <dd>
          {phenomenon.classification
            .map((value) => classificationLabels[value])
            .join("、")}
        </dd>
        <dt>情報の確実性</dt>
        <dd>
          {confidenceLabels[confidence.level]}
          {confidence.note && <>。{rich(confidence.note)}</>}
        </dd>
        <dt>最終確認日</dt>
        <dd>
          <time dateTime={phenomenon.lastReviewedAt}>
            {formatDate(phenomenon.lastReviewedAt)}
          </time>
          {"（"}
          <Link href="/about/editorial-policy/">編集方針</Link>
          {"）"}
        </dd>
      </Assessment>
      {sections.map(({ id, title, body }) => (
        <Fragment key={id}>
          <Block id={id}>
            <h2>{title}</h2>
            <Fragment>{body}</Fragment>
          </Block>
          {/* 現象の要点を読み終えたところで、話題が切り替わる位置に置く */}
          {id === "description" && (
            <div style={{ marginTop: "3rem" }}>
              <InArticleAd />
            </div>
          )}
        </Fragment>
      ))}
    </article>
  )
}

export default Page
