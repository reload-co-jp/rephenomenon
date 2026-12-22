export type InlineToken =
  | { type: "text"; value: string }
  | { type: "phenomenon"; id: string; label?: string }
  | { type: "citation"; id: string }

const pattern = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]|\[@([a-z0-9-]+)\]/g

/** JSON本文の [[現象ID|表示名]] と [@出典ID] を分解する */
export const parseInline = (value: string): InlineToken[] => {
  const tokens: InlineToken[] = []
  let position = 0
  for (const match of value.matchAll(pattern)) {
    if (match.index > position)
      tokens.push({ type: "text", value: value.slice(position, match.index) })
    tokens.push(
      match[3]
        ? { type: "citation", id: match[3] }
        : { type: "phenomenon", id: match[1], label: match[2] }
    )
    position = match.index + match[0].length
  }
  if (position < value.length)
    tokens.push({ type: "text", value: value.slice(position) })
  return tokens
}

/** 記法を取り除いた文字列。検索や構造化データに使う */
export const toPlainText = (
  value: string,
  nameOf: (id: string) => string | undefined
) =>
  parseInline(value)
    .map((token) => {
      if (token.type === "text") return token.value
      if (token.type === "citation") return ""
      return token.label ?? nameOf(token.id) ?? ""
    })
    .join("")

/** MDX本文で使われた <Term id> と <Cite id> を取り出す */
export const extractMdxReferences = (body: string) => {
  const collect = (tag: string) =>
    [...body.matchAll(new RegExp(`<${tag}\\s+id="([^"]+)"`, "g"))].map(
      (match) => match[1]
    )
  return { phenomena: collect("Term"), sources: collect("Cite") }
}
