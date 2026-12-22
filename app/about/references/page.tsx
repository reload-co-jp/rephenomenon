import { Breadcrumb } from "@/components/Breadcrumb"
import { PageHeader, Prose, Section } from "@/components/Layout"
import { SourceList } from "@/components/SourceList"
import { getContent } from "@/lib/content"
import { sourceTypeLabels } from "@/lib/content/schema"
import { createMetadata } from "@/lib/site"

const title = "参考文献・出典について"

export const metadata = createMetadata({
  title,
  description:
    "出典の選び方と表記のしかた、サイト全体で参照している論文・書籍・資料の一覧です。",
  path: "/about/references/",
})

const Page = () => {
  const { sources } = getContent()
  const types = Object.entries(sourceTypeLabels).map(([type, label]) => ({
    type,
    label,
    items: sources.filter((source) => source.type === type),
  }))
  return (
    <>
      <Breadcrumb
        items={[
          { name: "サイトについて", path: "/about/" },
          { name: title, path: "/about/references/" },
        ]}
      />
      <PageHeader title={title} />
      <Prose>
        <p>
          原著論文、メタ分析、レビュー論文、大学・研究機関の資料を優先しています。本文中の番号は、各ページ末尾の出典に対応します。
        </p>
        <p>
          DOI（論文などに付与される恒久的な識別子）がある文献は、DOIからリンクしています。リンク先の閲覧に購読や購入が必要な場合があります。
        </p>
        <p>現在{sources.length}件の出典を参照しています。</p>
      </Prose>
      {types
        .filter(({ items }) => items.length > 0)
        .map(({ type, label, items }) => (
          <Section key={type} title={`${label}（${items.length}件）`}>
            <SourceList sources={items} />
          </Section>
        ))}
    </>
  )
}

export default Page
