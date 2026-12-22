import Link from "next/link"
import { PageHeader } from "@/components/Layout"

export const metadata = { title: "ページが見つかりません" }

const NotFound = () => (
  <>
    <PageHeader
      title="ページが見つかりません"
      lead="URLが変わったか、入力に誤りがある可能性があります。上部の検索から現象名で探せます。"
    />
    <Link href="/phenomena/">現象辞典の一覧へ</Link>
  </>
)

export default NotFound
