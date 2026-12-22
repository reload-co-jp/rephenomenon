import type { FC, ReactNode } from "react"
import { styled } from "@/lib/styled"
import { media, theme } from "@/lib/theme"

export const Container = styled("div")`
  width: 100%;
  max-width: ${theme.width};
  margin-inline: auto;
  padding-inline: 1.25rem;
`

const Lead = styled("p")`
  max-width: ${theme.measure};
  margin-top: 0.75rem;
  color: ${theme.muted};
`

const PageTitle = styled("h1")`
  font-family: ${theme.heading};
  font-size: clamp(1.75rem, 1.4rem + 1.6vw, 2.5rem);
`

const Head = styled("header")`
  margin-bottom: 2rem;
`

export const PageHeader: FC<{ title: string; lead?: ReactNode }> = ({
  title,
  lead,
}) => (
  <Head>
    <PageTitle>{title}</PageTitle>
    {lead && <Lead>{lead}</Lead>}
  </Head>
)

const Block = styled("section")`
  margin-top: 4rem;
`

const BlockTitle = styled("h2")`
  margin-bottom: 1.25rem;
  font-family: ${theme.heading};
  font-size: 1.5rem;
`

const BlockLead = styled("p")`
  max-width: ${theme.measure};
  margin: -0.75rem 0 1.25rem;
  color: ${theme.muted};
`

export const Section: FC<{
  title: string
  lead?: ReactNode
  children: ReactNode
}> = ({ title, lead, children }) => (
  <Block>
    <BlockTitle>{title}</BlockTitle>
    {lead && <BlockLead>{lead}</BlockLead>}
    {children}
  </Block>
)

export const CardGrid = styled("ul")`
  display: grid;
  gap: 1rem;
  list-style: none;
  ${media.medium} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  ${media.wide} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`

export const Prose = styled("div")`
  max-width: ${theme.measure};
  & > * + * {
    margin-top: 1.25em;
  }
  & h2 {
    margin-top: 2.5em;
    font-family: ${theme.heading};
    font-size: 1.5rem;
  }
  & h3 {
    margin-top: 2em;
    font-size: 1.125rem;
  }
  & ul,
  & ol {
    padding-left: 1.5em;
  }
  & li + li {
    margin-top: 0.5em;
  }
  & blockquote {
    padding-left: 1rem;
    border-left: 3px solid ${theme.line};
    color: ${theme.muted};
  }
  & table {
    display: block;
    overflow-x: auto;
    border-collapse: collapse;
    font-size: 0.9375rem;
  }
  & th,
  & td {
    min-width: 8rem;
    padding: 0.6rem 0.75rem;
    border: 1px solid ${theme.line};
    text-align: left;
    vertical-align: top;
  }
  & th {
    background: ${theme.accentSoft};
  }
`
