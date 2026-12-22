import Link from "next/link"
import type { FC } from "react"
import { breadcrumbJsonLd } from "@/lib/jsonLd"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"
import { JsonLd } from "./JsonLd"

const Nav = styled("nav")`
  margin-bottom: 1.5rem;
  color: ${theme.muted};
  font-size: 0.8125rem;
  & ol {
    display: flex;
    flex-wrap: wrap;
    list-style: none;
  }
  & li + li::before {
    content: "/";
    margin-inline: 0.5rem;
  }
  & a {
    color: inherit;
  }
`

export const Breadcrumb: FC<{ items: { name: string; path: string }[] }> = ({
  items,
}) => {
  const trail = [{ name: "トップ", path: "/" }, ...items]
  return (
    <Nav aria-label="パンくずリスト">
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <ol>
        {trail.map(({ name, path }, index) => (
          <li key={path}>
            {index === trail.length - 1 ? (
              <span aria-current="page">{name}</span>
            ) : (
              <Link href={path}>{name}</Link>
            )}
          </li>
        ))}
      </ol>
    </Nav>
  )
}
