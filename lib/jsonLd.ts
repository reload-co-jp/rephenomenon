import {
  isOriginal,
  type Article,
  type Phenomenon,
  type Source,
} from "./content/schema"
import { absoluteUrl, paths, site } from "./site"

const publisher = {
  "@type": "Organization",
  name: site.publisher,
  alternateName: "ReLoad, Inc.",
  url: "https://reload.co.jp/",
}
const termSet = {
  "@type": "DefinedTermSet",
  "@id": absoluteUrl("/phenomena/#set"),
  name: `${site.name} 現象辞典`,
  url: absoluteUrl("/phenomena/"),
}
const originalTermSet = {
  "@type": "DefinedTermSet",
  "@id": absoluteUrl(`${paths.originals}#set`),
  name: `${site.name} オリジナル現象名`,
  url: absoluteUrl(paths.originals),
}

const citation = (source: Source) => ({
  "@type":
    source.type === "paper"
      ? "ScholarlyArticle"
      : source.type === "book"
        ? "Book"
        : "CreativeWork",
  name: source.title,
  ...(source.authors.length > 0 && {
    author: source.authors
      .slice(0, 10)
      .map((name) => ({ "@type": "Person", name })),
  }),
  ...(source.publishedAt && { datePublished: source.publishedAt }),
  ...(source.doi && { sameAs: `https://doi.org/${source.doi}` }),
  ...(source.url && { url: source.url }),
})

export const websiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: absoluteUrl("/"),
  description: site.description,
  inLanguage: "ja",
  publisher,
  potentialAction: {
    "@type": "SearchAction",
    target: `${absoluteUrl("/phenomena/")}?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
})

export const phenomenonJsonLd = (
  phenomenon: Phenomenon,
  summary: string,
  sources: Source[]
) => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  url: absoluteUrl(paths.phenomenon(phenomenon.slug)),
  name: phenomenon.name,
  inLanguage: "ja",
  dateModified: phenomenon.lastReviewedAt,
  publisher,
  citation: sources.map(citation),
  mainEntity: {
    "@type": "DefinedTerm",
    name: phenomenon.name,
    alternateName: [
      ...(phenomenon.englishName ? [phenomenon.englishName] : []),
      ...phenomenon.aliases.map(({ name }) => name),
    ],
    description: summary,
    termCode: phenomenon.id,
    url: absoluteUrl(paths.phenomenon(phenomenon.slug)),
    inDefinedTermSet: isOriginal(phenomenon) ? originalTermSet : termSet,
  },
})

export const articleJsonLd = (article: Article, sources: Source[]) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: article.title,
  description: article.description,
  datePublished: article.publishedAt,
  dateModified: article.updatedAt ?? article.publishedAt,
  mainEntityOfPage: absoluteUrl(paths.article(article.slug)),
  image: absoluteUrl(article.thumbnail ?? "/og.png"),
  inLanguage: "ja",
  author: publisher,
  publisher,
  citation: sources.map(citation),
})

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(({ name, path }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: absoluteUrl(path),
  })),
})
