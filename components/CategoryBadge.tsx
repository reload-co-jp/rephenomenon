import Link from "next/link"
import type { FC } from "react"
import { paths } from "@/lib/site"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"

const Badge = styled(Link)`
  display: inline-block;
  padding: 0.2rem 0.625rem;
  border: 1px solid ${theme.accent};
  border-radius: 3px;
  font-size: 0.8125rem;
  line-height: 1.5;
  text-decoration: none;
  &:hover {
    background: ${theme.accentSoft};
  }
`

export const CategoryBadge: FC<{ slug: string; name: string }> = ({
  slug,
  name,
}) => <Badge href={paths.category(slug)}>{name}</Badge>
