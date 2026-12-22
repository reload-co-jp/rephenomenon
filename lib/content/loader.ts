import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { parse as parseYaml } from "yaml"
import { z } from "zod"
import {
  articleSchema,
  categorySchema,
  homeSchema,
  phenomenonSchema,
  sourceSchema,
  tagSchema,
  type Article,
  type ContentData,
} from "./schema"

const defaultRoot = path.join(process.cwd(), "content")

const parse = <T extends z.ZodType>(
  schema: T,
  value: unknown,
  file: string
): z.infer<T> => {
  const result = schema.safeParse(value)
  if (!result.success)
    throw new Error(`${file}\n${z.prettifyError(result.error)}`)
  return result.data
}

const readJson = (file: string): unknown => {
  try {
    return JSON.parse(readFileSync(file, "utf8"))
  } catch (error) {
    throw new Error(`${file}\n${(error as Error).message}`, { cause: error })
  }
}

const listFiles = (directory: string, extension: string) =>
  readdirSync(directory)
    .filter((file) => file.endsWith(extension))
    .sort()
    .map((file) => path.join(directory, file))

const assertFileName = (file: string, expected: string) => {
  if (path.parse(file).name !== expected)
    throw new Error(`${file}\nファイル名を「${expected}」に揃えてください`)
}

const loadArticle = (file: string): Article => {
  const match = readFileSync(file, "utf8").match(
    /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/
  )
  if (!match) throw new Error(`${file}\nFrontmatter がありません`)
  const article = parse(articleSchema, parseYaml(match[1]), file)
  assertFileName(file, article.slug)
  return { ...article, body: match[2] }
}

/** content/ を読み込み、スキーマを検証する。件数の増減でコードの変更は不要 */
export const loadContent = (root = defaultRoot): ContentData => {
  const errors: string[] = []
  const attempt = <T>(load: () => T): T[] => {
    try {
      return [load()]
    } catch (error) {
      errors.push((error as Error).message)
      return []
    }
  }
  const single = <T extends z.ZodType>(name: string, schema: T) => {
    const file = path.join(root, name)
    return attempt(() => parse(schema, readJson(file), file))[0]
  }

  const phenomena = listFiles(path.join(root, "phenomena"), ".json").flatMap(
    (file) =>
      attempt(() => {
        const phenomenon = parse(phenomenonSchema, readJson(file), file)
        assertFileName(file, phenomenon.slug)
        return phenomenon
      })
  )
  const sources = listFiles(path.join(root, "sources"), ".json").flatMap(
    (file) =>
      attempt(() => {
        const source = parse(sourceSchema, readJson(file), file)
        assertFileName(file, source.id)
        return source
      })
  )
  const articles = listFiles(path.join(root, "articles"), ".mdx").flatMap(
    (file) => attempt(() => loadArticle(file))
  )
  const categories = single("categories.json", z.array(categorySchema))
  const tags = single("tags.json", z.array(tagSchema))
  const home = single("home.json", homeSchema)

  if (errors.length > 0) throw new Error(errors.join("\n\n"))

  return {
    phenomena: phenomena.sort((a, b) =>
      a.reading.localeCompare(b.reading, "ja")
    ),
    sources,
    categories,
    tags,
    articles: articles.sort(
      (a, b) =>
        b.publishedAt.localeCompare(a.publishedAt) ||
        a.slug.localeCompare(b.slug)
    ),
    home,
  }
}
