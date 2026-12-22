import Link from "next/link"
import type { FC } from "react"
import { getPhenomenonById } from "@/lib/content"
import { parseInline } from "@/lib/content/inline"
import { paths } from "@/lib/site"
import { styled } from "@/lib/styled"

const Reference = styled("sup")`
  margin-inline: 0.1em;
  font-size: 0.75em;
  line-height: 0;
  & a {
    padding: 0.25em 0.1em;
    text-decoration: none;
  }
`

export const Citation: FC<{ id: string; sourceIds: string[] }> = ({
  id,
  sourceIds,
}) => {
  const number = sourceIds.indexOf(id) + 1
  return (
    <Reference>
      <a href={`#source-${id}`} aria-label={`出典${number}`}>
        [{number}]
      </a>
    </Reference>
  )
}

export const TermLink: FC<{ id: string; label?: string }> = ({ id, label }) => {
  const { slug, name } = getPhenomenonById(id)
  return <Link href={paths.phenomenon(slug)}>{label ?? name}</Link>
}

/** JSON本文の現象リンクと出典番号を展開する */
export const RichText: FC<{ text: string; sourceIds: string[] }> = ({
  text,
  sourceIds,
}) =>
  parseInline(text).map((token, index) => {
    if (token.type === "phenomenon")
      return <TermLink key={index} id={token.id} label={token.label} />
    if (token.type === "citation")
      return <Citation key={index} id={token.id} sourceIds={sourceIds} />
    return token.value
  })
