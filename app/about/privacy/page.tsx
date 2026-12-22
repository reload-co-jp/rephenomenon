import { Breadcrumb } from "@/components/Breadcrumb"
import { PageHeader, Prose } from "@/components/Layout"
import { createMetadata, formatDate, site } from "@/lib/site"

const title = "プライバシーポリシー"
const establishedAt = "2026-12-22"

export const metadata = createMetadata({
  title,
  description:
    "アクセス解析と広告配信でのCookieの利用、第三者による情報の取得、無効にする方法についてのご案内です。",
  path: "/about/privacy/",
})

const Page = () => (
  <>
    <Breadcrumb
      items={[
        { name: "サイトについて", path: "/about/" },
        { name: title, path: "/about/privacy/" },
      ]}
    />
    <PageHeader title={title} />
    <Prose>
      <p>
        {site.publisher}（以下「当社」）が運営する{site.name}
        （以下「当サイト」）での、利用者に関する情報の取り扱いについて説明します。
      </p>
      <h2>当サイトで取得する情報</h2>
      <p>
        当サイトには会員登録やお問い合わせフォームがなく、氏名やメールアドレスの入力を求めることはありません。一方、アクセス解析と広告配信のために外部のサービスを利用しており、閲覧したページ、閲覧日時、IPアドレス、ブラウザや端末の種類、Cookieなどの識別子が、各サービスの提供者に送信されます。
      </p>
      <h2>アクセス解析</h2>
      <p>
        利用状況を把握し、内容を改善するために、Google LLCの「Google
        アナリティクス」を利用しています。Google
        アナリティクスはCookieなどを使って閲覧の情報を収集します。Googleによる情報の扱いは
        <a href="https://policies.google.com/technologies/partner-sites">
          Google のサービスを使用するサイトやアプリから収集した情報の Google
          による使用
        </a>
        をご覧ください。
      </p>
      <p>
        収集を望まない場合は、
        <a href="https://tools.google.com/dlpage/gaoptout">
          Google アナリティクス オプトアウト アドオン
        </a>
        をブラウザに追加すると無効にできます。
      </p>
      <h2>広告配信</h2>
      <p>
        当サイトは、第三者配信の広告サービス「Google AdSense」を利用しています。
      </p>
      <ul>
        <li>
          Googleなどの第三者配信事業者は、Cookieを使用して、当サイトや他のサイトへの過去のアクセス情報に基づいた広告を配信します。
        </li>
        <li>
          Googleは広告用のCookieを使用することで、当サイトや他のサイトへのアクセス情報に基づいた適切な広告を、Googleとそのパートナーが利用者に表示できるようにします。
        </li>
        <li>
          Googleのパーソナライズ広告は、
          <a href="https://myadcenter.google.com/">マイ アド センター</a>
          で無効にできます。
        </li>
        <li>
          Google以外の第三者配信事業者によるパーソナライズ広告のCookieは、
          <a href="https://www.aboutads.info/">www.aboutads.info</a>
          で無効にできます。
        </li>
      </ul>
      <p>
        広告でのCookieの使われ方は
        <a href="https://policies.google.com/technologies/ads">
          Google の広告に関するポリシー
        </a>
        で説明されています。
      </p>
      <h2>Cookieを無効にする方法</h2>
      <p>
        Cookieはブラウザの設定で削除したり、受け取りを拒否したりできます。無効にしても、当サイトの内容は閲覧できます。
      </p>
      <h2>サイトの配信</h2>
      <p>
        当サイトはGitHub, Inc.の「GitHub
        Pages」で配信しています。同社は安全性の確保のため、アクセスした利用者のIPアドレスを記録します。詳しくは
        <a href="https://docs.github.com/ja/site-policy/privacy-policies/github-general-privacy-statement">
          GitHub のプライバシーに関する声明
        </a>
        をご覧ください。
      </p>
      <h2>外部サイトへのリンク</h2>
      <p>
        出典や広告などのリンク先での情報の取り扱いは、それぞれのサイトの方針によります。
      </p>
      <h2>改定</h2>
      <p>
        利用するサービスの変更などに応じて、この方針を改めることがあります。改定した内容は、このページに掲載した時点から適用します。
      </p>
      <h2>お問い合わせ</h2>
      <p>
        この方針についてのお問い合わせは、
        <a href="https://reload.co.jp/#contact">
          {site.publisher}のお問い合わせフォーム
        </a>
        からお寄せください。
      </p>
      <p>
        <time dateTime={establishedAt}>{formatDate(establishedAt)}</time>制定
      </p>
    </Prose>
  </>
)

export default Page
