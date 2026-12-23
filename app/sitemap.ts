import type { MetadataRoute } from "next"
import { getContent } from "@/lib/content"
import { absoluteUrl, paths } from "@/lib/site"

export const dynamic = "force-static"

const sitemap = (): MetadataRoute.Sitemap => {
  const { phenomena, articles, categories, tags } = getContent()
  return [
    ...[
      "/",
      "/phenomena/",
      paths.originals,
      "/articles/",
      "/about/",
      "/about/editorial-policy/",
      "/about/references/",
      "/about/privacy/",
    ].map((path) => ({ url: absoluteUrl(path) })),
    ...phenomena.map(({ slug, lastReviewedAt }) => ({
      url: absoluteUrl(paths.phenomenon(slug)),
      lastModified: lastReviewedAt,
    })),
    ...articles.map(({ slug, publishedAt, updatedAt }) => ({
      url: absoluteUrl(paths.article(slug)),
      lastModified: updatedAt ?? publishedAt,
    })),
    ...categories.map(({ slug }) => ({
      url: absoluteUrl(paths.category(slug)),
    })),
    ...tags.map(({ slug }) => ({ url: absoluteUrl(paths.tag(slug)) })),
  ]
}

export default sitemap
