import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"

/** 書き出し済みHTMLの内部リンク切れと、どこからもリンクされていないページを検出する */
const root = path.join(process.cwd(), "out")
const pages = readdirSync(root, { recursive: true, encoding: "utf8" }).filter(
  (file) => file.endsWith("index.html") && !file.startsWith("_")
)
const toPath = (file: string) =>
  `/${path.dirname(file).split(path.sep).join("/")}/`.replace("/./", "/")

const documents = new Map(
  pages.map((file) => [
    toPath(file),
    readFileSync(path.join(root, file), "utf8"),
  ])
)
const idsOf = (html: string) =>
  new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]))
const ids = new Map(
  [...documents].map(([page, html]) => [page, idsOf(html)] as const)
)

const errors: string[] = []
const linked = new Set(["/"])
for (const [page, html] of documents) {
  for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
    if (!href.startsWith("/") && !href.startsWith("#")) continue
    const url = new URL(href.replaceAll("&amp;", "&"), `https://local${page}`)
    const target = decodeURIComponent(url.pathname)
    const hash = decodeURIComponent(url.hash.slice(1))
    if (documents.has(target)) {
      if (target !== page) linked.add(target)
      if (hash && !ids.get(target)?.has(hash))
        errors.push(`${page}: リンク先の見出しがありません ${href}`)
    } else if (!existsSync(path.join(root, target)))
      errors.push(`${page}: リンク切れ ${href}`)
  }
}
for (const page of documents.keys())
  if (!linked.has(page) && !page.startsWith("/404"))
    errors.push(`${page}: どこからもリンクされていません`)

errors.forEach((message) => console.error(message))
console.log(`${documents.size}ページを確認、問題 ${errors.length}件`)
if (errors.length > 0) process.exitCode = 1
