import Link from "next/link"
import { Breadcrumb } from "@/components/Breadcrumb"
import { PageHeader, Prose } from "@/components/Layout"
import { createMetadata, site } from "@/lib/site"

const title = "サイトについて"

export const metadata = createMetadata({
  title,
  description: `${site.name}の目的、使い方、運営者についてのご案内です。`,
  path: "/about/",
})

const Page = () => (
  <>
    <Breadcrumb items={[{ name: title, path: "/about/" }]} />
    <PageHeader title={title} lead={site.tagline} />
    <Prose>
      <p>
        {site.name}
        は、名前のついた現象・効果・法則・錯覚・パラドックス・思考実験などを集めた辞典です。心理学に限らず、経済学、社会学、物理学、生物学、言語学、統計学、哲学など、幅広い分野を扱います。
      </p>
      <p>
        なんとなく感じていたことに名前があると分かると、同じ場面に出会ったときに気づけるようになります。その入口になることを目指しています。
      </p>
      <h2>このサイトでできること</h2>
      <ul>
        <li>
          正式名称、別名、英語名、身近な体験から
          <Link href="/phenomena/">現象を探す</Link>
        </li>
        <li>
          既存の用語とは分けて掲載した、
          <Link href="/originals/">当サイトが命名した現象</Link>を読む
        </li>
        <li>似ている現象や混同されやすい現象の、共通点と相違点を比べる</li>
        <li>上位概念や関連する現象をたどって、別の分野へ移る</li>
        <li>
          複数の現象を組み合わせた<Link href="/articles/">読み物</Link>を読む
        </li>
      </ul>
      <h2>ご利用にあたって</h2>
      <p>
        掲載内容は一般的な知識の紹介です。診断、治療、投資などの判断は、専門家や一次資料にご確認ください。情報の扱い方は
        <Link href="/about/editorial-policy/">編集方針</Link>と
        <Link href="/about/references/">参考文献・出典について</Link>
        で説明しています。
      </p>
      <h2>運営</h2>
      <p>
        <a href="https://reload.co.jp/">{site.publisher}（ReLoad, Inc.）</a>
      </p>
    </Prose>
  </>
)

export default Page
