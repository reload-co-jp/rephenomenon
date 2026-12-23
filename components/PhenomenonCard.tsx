import Link from "next/link"
import type { FC, ReactNode } from "react"
import { classificationLabels, isOriginal } from "@/lib/content/schema"
import { paths } from "@/lib/site"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"

const Card = styled("article")`
  position: relative;
  height: 100%;
  padding: 1.125rem 1.25rem 1.25rem;
  background: ${theme.surface};
  border: 1px solid ${theme.line};
  border-radius: 4px;
  &:hover {
    border-color: ${theme.accent};
  }
  & h3 {
    font-family: ${theme.heading};
    font-size: 1.1875rem;
  }
  & h3 a {
    color: ${theme.ink};
    text-decoration: none;
  }
  & h3 a::after {
    content: "";
    position: absolute;
    inset: 0;
  }
  & h3 a:hover {
    text-decoration: underline;
  }
`

const English = styled("p")`
  color: ${theme.muted};
  font-size: 0.8125rem;
  line-height: 1.5;
`

const Original = styled("p")`
  color: ${theme.accent};
  font-size: 0.8125rem;
  font-weight: 700;
`

const Summary = styled("p")`
  margin-top: 0.625rem;
  font-size: 0.9375rem;
  line-height: 1.7;
`

const Match = styled("p")`
  margin-top: 0.625rem;
  font-size: 0.8125rem;
  line-height: 1.6;
  & mark {
    padding-inline: 0.2em;
    background: ${theme.marker};
    color: inherit;
  }
`

export type PhenomenonCardItem = {
  slug: string
  name: string
  englishName?: string
  summary: string
  classification: readonly string[]
}

export const PhenomenonCard: FC<{
  phenomenon: PhenomenonCardItem
  match?: ReactNode
}> = ({
  phenomenon: { slug, name, englishName, summary, classification },
  match,
}) => (
  <Card>
    <h3>
      <Link href={paths.phenomenon(slug)}>{name}</Link>
    </h3>
    {englishName && <English lang="en">{englishName}</English>}
    {isOriginal({ classification }) && (
      <Original>{classificationLabels.original}</Original>
    )}
    {match && <Match>{match}</Match>}
    <Summary>{summary}</Summary>
  </Card>
)
