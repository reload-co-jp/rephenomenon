import Link from "next/link"
import type { FC } from "react"
import { styled } from "@/lib/styled"
import { media, theme } from "@/lib/theme"
import { paths, site } from "@/lib/site"
import { Container } from "./Layout"
import { Search } from "./Search"

const Bar = styled("header")`
  background: ${theme.surface};
  border-bottom: 1px solid ${theme.line};
`

const Row = styled("div")`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.5rem 1.5rem;
  align-items: center;
  padding-block: 0.875rem;
  ${media.wide} {
    grid-template-columns: auto auto minmax(16rem, 22rem);
    justify-content: space-between;
  }
`

const Brand = styled(Link)`
  color: ${theme.ink};
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  text-decoration: none;
`

const Nav = styled("nav")`
  & ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0 1.25rem;
    list-style: none;
  }
  & a {
    display: inline-block;
    padding-block: 0.375rem;
    color: ${theme.ink};
    font-size: 0.9375rem;
    text-decoration: none;
  }
  & a:hover {
    text-decoration: underline;
  }
`

const SkipLink = styled("a")`
  position: absolute;
  left: 0.5rem;
  top: -4rem;
  z-index: 20;
  padding: 0.5rem 1rem;
  background: ${theme.accent};
  color: ${theme.onAccent};
  &:focus {
    top: 0.5rem;
  }
`

export const Header: FC = () => (
  <Bar>
    <SkipLink href="#main">本文へ移動</SkipLink>
    <Container>
      <Row>
        <Brand href="/">{site.name}</Brand>
        <Nav aria-label="メインメニュー">
          <ul>
            <li>
              <Link href="/phenomena/">現象辞典</Link>
            </li>
            <li>
              <Link href={paths.originals}>オリジナル</Link>
            </li>
            <li>
              <Link href="/articles/">読み物</Link>
            </li>
            <li>
              <Link href="/about/">サイトについて</Link>
            </li>
          </ul>
        </Nav>
        <Search />
      </Row>
    </Container>
  </Bar>
)
