import { evaluate } from "@mdx-js/mdx"
import Link from "next/link"
import type { ComponentProps, FC } from "react"
import * as runtime from "react/jsx-runtime"
import remarkGfm from "remark-gfm"
import type { Article } from "@/lib/content/schema"
import { Citation, TermLink } from "./RichText"

const Anchor: FC<ComponentProps<"a">> = ({ href = "", children, ...props }) =>
  href.startsWith("/") ? (
    <Link href={href}>{children}</Link>
  ) : (
    <a href={href} {...props}>
      {children}
    </a>
  )

/** 狭い画面では表だけを横スクロールさせる */
const Table: FC<ComponentProps<"table">> = (props) => (
  <div style={{ overflowX: "auto" }}>
    <table {...props} />
  </div>
)

/** MDX本文で <Term id="現象ID" /> と <Cite id="出典ID" /> を使えるようにする */
export const MdxContent = async ({ article }: { article: Article }) => {
  const { default: Content } = await evaluate(article.body, {
    ...runtime,
    remarkPlugins: [remarkGfm],
  })
  return (
    <Content
      components={{
        a: Anchor,
        table: Table,
        Term: ({ id, children }: { id: string; children?: string }) => (
          <TermLink id={id} label={children} />
        ),
        Cite: ({ id }: { id: string }) => (
          <Citation id={id} sourceIds={article.sources} />
        ),
      }}
    />
  )
}
