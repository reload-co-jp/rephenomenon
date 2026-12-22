import { loadContent } from "../lib/content/loader"
import { validateContent } from "../lib/content/validate"

try {
  const data = loadContent()
  const issues = validateContent(data)
  for (const { level, message } of issues)
    console.log(`${level === "error" ? "エラー" : "警告"}: ${message}`)
  const relations = data.phenomena.flatMap(({ relations }) => relations).length
  console.log(
    `現象 ${data.phenomena.length}件 / 読み物 ${data.articles.length}本 / 関係 ${relations}件 / 出典 ${data.sources.length}件 / カテゴリー ${data.categories.length}種`
  )
  const errors = issues.filter(({ level }) => level === "error").length
  console.log(`エラー ${errors}件、警告 ${issues.length - errors}件`)
  if (errors > 0) process.exitCode = 1
} catch (error) {
  console.error((error as Error).message)
  process.exitCode = 1
}
