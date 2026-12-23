import Link from "next/link"
import { Breadcrumb } from "@/components/Breadcrumb"
import { PageHeader, Prose } from "@/components/Layout"
import { createMetadata } from "@/lib/site"

const title = "編集方針"

export const metadata = createMetadata({
  title,
  description:
    "現象の分類、情報の確実性、別名と類似概念の区別、出典の選び方など、辞典を編集するうえでの方針です。",
  path: "/about/editorial-policy/",
})

const Page = () => (
  <>
    <Breadcrumb
      items={[
        { name: "サイトについて", path: "/about/" },
        { name: title, path: "/about/editorial-policy/" },
      ]}
    />
    <PageHeader title={title} />
    <Prose>
      <h2>有名であることと、確かであることを分ける</h2>
      <p>
        広く知られた名前でも、研究で十分に確かめられているとは限りません。そのため「概念の分類」と「情報の確実性」を別々に表示しています。
      </p>
      <ul>
        <li>
          <strong>概念の分類</strong>
          は、学術的な概念か、実証研究で確認された現象か、仮説や俗称かを示します。複数に当てはまることもあります。
        </li>
        <li>
          <strong>情報の確実性</strong>
          は、「確立している」「おおむね支持されている」「見解が分かれている」「学術的な裏づけが乏しい」の4段階です。
        </li>
      </ul>
      <h2>既存の名称と、当サイトが付けた名称を分ける</h2>
      <p>
        運営者が考案した名称は「当サイトによる命名」と明示し、
        <Link href="/originals/">オリジナル現象名</Link>
        にまとめています。一覧では既存の用語と分けて表示し、トップページの収録件数には含めません。
      </p>
      <h2>同義語と、似ている概念を分ける</h2>
      <p>
        同じ現象を指す名称だけを「別名」とし、一つのページにまとめています。似ていても異なる概念は別のページとし、何が共通し、何が違うのかを添えて結びつけます。複数の概念を指す名称には、その旨を記載します。
      </p>
      <h2>研究結果と、一般的な解釈を分ける</h2>
      <p>
        研究が直接示したことと、そこから広まった解釈を区別します。再現できなかった研究や異論がある場合は「限界・異論」に記載します。「日常での具体例」は理解を助けるための例であり、個々の出来事の原因を断定するものではありません。
      </p>
      <h2>分からないことは書かない</h2>
      <p>
        確認できない項目は空欄のまま表示を省きます。根拠が分からない関係性は登録しません。
      </p>
      <h2>見直し</h2>
      <p>
        各ページに最終確認日を表示し、確認から1年を過ぎた内容を見直しの対象とします。出典の扱いは
        <Link href="/about/references/">参考文献・出典について</Link>
        をご覧ください。
      </p>
    </Prose>
  </>
)

export default Page
