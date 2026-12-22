import Link from "next/link"
import type { FC } from "react"
import { getContent } from "@/lib/content"
import { paths, site } from "@/lib/site"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"
import { Container } from "./Layout"

const Bar = styled("footer")`
  margin-top: 6rem;
  padding-block: 2.5rem;
  background: ${theme.accentSoft};
  border-top: 1px solid ${theme.line};
  font-size: 0.875rem;
  & ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1.25rem;
    margin-bottom: 1rem;
    list-style: none;
  }
  & a {
    display: inline-block;
    padding-block: 0.25rem;
    color: ${theme.ink};
  }
  & p {
    color: ${theme.muted};
  }
`

export const Footer: FC = () => (
  <Bar>
    <Container>
      <nav aria-label="カテゴリー">
        <ul>
          {getContent().categories.map(({ slug, name }) => (
            <li key={slug}>
              <Link href={paths.category(slug)}>{name}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label="サイト情報">
        <ul>
          <li>
            <Link href="/about/">サイトについて</Link>
          </li>
          <li>
            <Link href="/about/editorial-policy/">編集方針</Link>
          </li>
          <li>
            <Link href="/about/references/">参考文献・出典について</Link>
          </li>
          <li>
            <Link href="/about/privacy/">プライバシーポリシー</Link>
          </li>
          <li>
            <a href="https://reload.co.jp/">運営会社</a>
          </li>
        </ul>
      </nav>
      <p>
        <small>&copy; {site.publisher}（ReLoad, Inc.）</small>
      </p>
    </Container>
  </Bar>
)
