import Link from "next/link"
import { Breadcrumb } from "@/components/Breadcrumb"
import { CardGrid, PageHeader } from "@/components/Layout"
import { PhenomenonCard } from "@/components/PhenomenonCard"
import { getContent, toText } from "@/lib/content"
import { isOriginal } from "@/lib/content/schema"
import { createMetadata, paths } from "@/lib/site"

const title = "オリジナル現象名"

export const metadata = createMetadata({
  title,
  description:
    "まだ決まった呼び名が見当たらない振る舞いや出来事に、当サイトの運営者が名前をつけたものの一覧です。学術用語や既存の用語とは分けて掲載しています。",
  path: paths.originals,
})

const Page = () => (
  <>
    <Breadcrumb items={[{ name: title, path: paths.originals }]} />
    <PageHeader
      title={title}
      lead={
        <>
          当サイトの運営者が考案し、名前をつけた現象です。学術用語や広く使われている言葉ではありません。既存の用語は
          <Link href="/phenomena/">現象辞典</Link>に掲載しています。
        </>
      }
    />
    <CardGrid>
      {getContent()
        .phenomena.filter(isOriginal)
        .map((item) => (
          <li key={item.id}>
            <PhenomenonCard
              phenomenon={{ ...item, summary: toText(item.summary) }}
            />
          </li>
        ))}
    </CardGrid>
  </>
)

export default Page
