import type { Metadata } from "next"

export const site = {
  name: "rephenomenon",
  url: "https://rephenomenon.reload.co.jp",
  tagline: "名前を知ると、日常の見え方が変わる。",
  description:
    "心理学から物理学まで、名前のついた現象・効果・法則・錯覚・パラドックス・思考実験を、別名や似ている概念との違い、出典とともに調べられる辞典です。",
  publisher: "株式会社リロード",
} as const

export const paths = {
  originals: "/originals/",
  phenomenon: (slug: string) => `/phenomena/${slug}/`,
  article: (slug: string) => `/articles/${slug}/`,
  category: (slug: string) => `/categories/${slug}/`,
  tag: (slug: string) => `/tags/${slug}/`,
}

export const absoluteUrl = (path: string) => `${site.url}${path}`

export const createMetadata = ({
  title,
  description,
  path,
  image = "/og.png",
  article,
}: {
  title: string
  description: string
  path: string
  image?: string
  article?: { publishedTime: string; modifiedTime: string }
}): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    title,
    description,
    url: path,
    siteName: site.name,
    locale: "ja_JP",
    images: [image],
    ...(article ? { type: "article", ...article } : { type: "website" }),
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
})

export const formatDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number)
  return [`${year}年`, month && `${month}月`, day && `${day}日`]
    .filter(Boolean)
    .join("")
}
