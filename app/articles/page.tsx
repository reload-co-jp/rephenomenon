import { ArticleCard } from "@/components/ArticleCard"
import { Breadcrumb } from "@/components/Breadcrumb"
import { PageHeader } from "@/components/Layout"
import { getContent } from "@/lib/content"
import { createMetadata } from "@/lib/site"

const title = "読み物"
const description =
  "複数の現象を組み合わせ、記憶、買い物、インターネット、確率などのテーマから読み解く記事の一覧です。"

export const metadata = createMetadata({
  title,
  description,
  path: "/articles/",
})

const Page = () => (
  <>
    <Breadcrumb items={[{ name: title, path: "/articles/" }]} />
    <PageHeader
      title={title}
      lead="一つの現象だけでは見えないつながりを、テーマごとに読み解きます。"
    />
    {getContent().articles.map((article) => (
      <ArticleCard key={article.slug} article={article} />
    ))}
  </>
)

export default Page
