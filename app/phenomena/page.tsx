import { Breadcrumb } from "@/components/Breadcrumb"
import { PageHeader } from "@/components/Layout"
import { PhenomenonExplorer } from "@/components/PhenomenonExplorer"
import { getSearchEntries } from "@/lib/content"
import { createMetadata } from "@/lib/site"

const title = "現象辞典"
const description =
  "名前のついた現象・効果・法則・錯覚・パラドックス・思考実験の一覧。正式名称、別名、英語名、身近な体験から探し、カテゴリーや他の現象との関係で絞り込めます。"

export const metadata = createMetadata({
  title,
  description,
  path: "/phenomena/",
})

const Page = () => (
  <>
    <Breadcrumb items={[{ name: title, path: "/phenomena/" }]} />
    <PageHeader
      title={title}
      lead="正式名称を知らなくても、別名や英語名、「どんな体験か」から探せます。"
    />
    <PhenomenonExplorer entries={getSearchEntries()} />
  </>
)

export default Page
