import { z } from "zod"

/** 用語の種類とラベル。値の追加はここだけで完結する */
export const aliasTypeLabels = {
  synonym: "同義語・別名",
  "english-name": "英語名",
  abbreviation: "略称",
  variant: "表記揺れ",
  "popular-name": "通称・俗称",
  "historical-name": "旧称",
} as const

export const classificationLabels = {
  "academic-concept": "学術的な概念",
  "empirical-effect": "実証研究で確認された現象",
  hypothesis: "仮説",
  "popular-term": "通称・俗称",
  "internet-origin": "インターネット発祥",
  debated: "議論がある",
  original: "当サイトによる命名",
} as const

/** 運営者が考案した名称か。既存の現象とは分けて表示する */
export const isOriginal = ({
  classification,
}: {
  classification: readonly string[]
}) => classification.includes("original")

export const confidenceLabels = {
  established: "確立している",
  supported: "おおむね支持されている",
  contested: "見解が分かれている",
  anecdotal: "学術的な裏づけが乏しい",
} as const

export const sourceTypeLabels = {
  paper: "学術論文",
  book: "書籍",
  "academic-source": "大学・研究機関の資料",
  encyclopedia: "辞典・百科事典",
  website: "ウェブサイト",
  "historical-source": "歴史的資料",
} as const

const relationTypes = [
  "similar",
  "contrast",
  "broader",
  "narrower",
  "related",
  "confused-with",
  "cause-effect",
] as const

const keysOf = <T extends Record<string, string>>(labels: T) =>
  Object.keys(labels) as [keyof T & string, ...(keyof T & string)[]]

const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "小文字英数字とハイフンのみ使用できます")
const text = z.string().trim().min(1)
/** 段落・項目の配列。本文中では [[現象ID]]・[[現象ID|表示名]]・[@出典ID] を使用できる */
const paragraphs = z.array(text).min(1)
const isRealDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}
const fullDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD 形式で指定してください")
  .refine(isRealDate, "実在しない日付です")
const partialDate = z
  .string()
  .regex(
    /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/,
    "YYYY、YYYY-MM、YYYY-MM-DD のいずれかで指定してください"
  )
const slugs = z
  .array(slug)
  .refine((ids) => new Set(ids).size === ids.length, "値が重複しています")

export const aliasSchema = z.strictObject({
  name: text,
  type: z.enum(keysOf(aliasTypeLabels)),
  language: z.string().regex(/^[a-z]{2}$/),
  /** 完全な同義とは言えない場合の使い分けなど */
  note: text.optional(),
  /** 別の概念も指す名称。衝突するすべての別名に付ける */
  ambiguous: z.boolean().optional(),
})

export const relationSchema = z
  .strictObject({
    targetId: slug,
    /** targetId 側の役割。broader は「targetId が上位概念」、cause-effect は「targetId が結果」を表す */
    type: z.enum(relationTypes),
    /** 両方の現象のページに表示されるため、「この現象」ではなく名称で書く */
    note: text,
    common: text.optional(),
    difference: text.optional(),
    sources: slugs.optional(),
  })
  .refine(
    (relation) =>
      !["similar", "contrast", "confused-with"].includes(relation.type) ||
      (relation.common && relation.difference),
    "similar / contrast / confused-with には common と difference が必要です"
  )

/** 実際に行われた実験・調査・観測。確認できない項目は省く */
export const experimentSchema = z.strictObject({
  title: text,
  /** 発表年、または実施した時期 */
  period: text.optional(),
  /** 誰が、または何を対象に行ったか */
  participants: text.optional(),
  method: text,
  result: text,
  sources: slugs.min(1),
})

export const phenomenonSchema = z
  .strictObject({
    id: slug,
    slug,
    name: text,
    /** 五十音順の並べ替えに使う読み（ひらがな） */
    reading: z.string().regex(/^[ぁ-んー]+$/, "ひらがなで指定してください"),
    englishName: text.optional(),
    aliases: z.array(aliasSchema).default([]),
    summary: text.max(140),
    /** 名前を知らない人が思い当たる、日常の一場面 */
    experience: text.max(60).optional(),
    categories: slugs.min(1),
    tags: slugs.default([]),
    /** original は、既存の名称を表す他の分類と併記できない */
    classification: z
      .array(z.enum(keysOf(classificationLabels)))
      .min(1)
      .refine(
        (values) => values.length === 1 || !values.includes("original"),
        "original は他の分類と併記できません"
      ),
    confidence: z.strictObject({
      level: z.enum(keysOf(confidenceLabels)),
      note: text.optional(),
    }),
    /** 比較表に表示する短い説明 */
    profile: z
      .strictObject({ subject: text.optional(), mechanism: text.optional() })
      .optional(),
    description: paragraphs.optional(),
    examples: paragraphs.optional(),
    /** 名称そのものを会話や文章で使う例 */
    usages: paragraphs.optional(),
    mechanism: paragraphs.optional(),
    history: paragraphs.optional(),
    experiments: z.array(experimentSchema).min(1).optional(),
    research: paragraphs.optional(),
    conditions: paragraphs.optional(),
    misconceptions: paragraphs.optional(),
    limitations: paragraphs.optional(),
    relations: z.array(relationSchema).default([]),
    /** 当サイトが命名した現象に限り、省略できる */
    sources: slugs.default([]),
    lastReviewedAt: fullDate,
  })
  .refine(
    (phenomenon) => phenomenon.sources.length > 0 || isOriginal(phenomenon),
    { path: ["sources"], message: "出典を1件以上登録してください" }
  )

export const sourceSchema = z.strictObject({
  id: slug,
  type: z.enum(keysOf(sourceTypeLabels)),
  title: text,
  authors: z.array(text).default([]),
  publication: text.optional(),
  publishedAt: partialDate.optional(),
  doi: z
    .string()
    .regex(/^10\.\d{4,9}\/\S+$/)
    .optional(),
  url: z.url().optional(),
  accessedAt: fullDate.optional(),
})

export const categorySchema = z.strictObject({
  slug,
  name: text,
  description: text,
})
export const tagSchema = z.strictObject({
  slug,
  name: text,
  description: text.optional(),
})

export const articleSchema = z.strictObject({
  title: text,
  slug,
  description: text.max(140),
  publishedAt: fullDate,
  updatedAt: fullDate.optional(),
  categories: slugs.min(1),
  tags: slugs.default([]),
  relatedPhenomena: slugs.min(1),
  relatedArticles: slugs.default([]),
  sources: slugs.default([]),
  thumbnail: z.string().startsWith("/").optional(),
})

export const homeSchema = z.strictObject({
  featuredPhenomena: slugs,
  featuredArticles: slugs,
})

export type Alias = z.infer<typeof aliasSchema>
export type AliasType = Alias["type"]
export type Experiment = z.infer<typeof experimentSchema>
export type Relation = z.infer<typeof relationSchema>
export type RelationType = Relation["type"]
export type Phenomenon = z.infer<typeof phenomenonSchema>
export type Classification = Phenomenon["classification"][number]
export type ConfidenceLevel = Phenomenon["confidence"]["level"]
export type Source = z.infer<typeof sourceSchema>
export type Category = z.infer<typeof categorySchema>
export type Tag = z.infer<typeof tagSchema>
export type Article = z.infer<typeof articleSchema> & { body: string }
export type Home = z.infer<typeof homeSchema>

export type ContentData = {
  phenomena: Phenomenon[]
  sources: Source[]
  categories: Category[]
  tags: Tag[]
  articles: Article[]
  home: Home
}
