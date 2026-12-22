import { phenomenonSchema, type ContentData } from "@/lib/content/schema"
import type { z } from "zod"

export const createPhenomenon = (
  id: string,
  values: Partial<z.input<typeof phenomenonSchema>> = {}
) =>
  phenomenonSchema.parse({
    id,
    slug: id,
    name: `現象${id}`,
    reading: "げんしょう",
    summary: "概要[@source]",
    categories: ["category"],
    classification: ["academic-concept"],
    confidence: { level: "established" },
    sources: ["source"],
    lastReviewedAt: "2026-01-01",
    ...values,
  })

export const createContent = (
  phenomena: ContentData["phenomena"],
  values: Partial<ContentData> = {}
): ContentData => ({
  phenomena,
  sources: [{ id: "source", type: "paper", title: "論文", authors: [] }],
  categories: [{ slug: "category", name: "分野", description: "説明" }],
  tags: [],
  articles: [],
  home: { featuredPhenomena: [], featuredArticles: [] },
  ...values,
})
