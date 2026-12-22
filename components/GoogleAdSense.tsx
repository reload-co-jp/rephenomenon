export const adClientId = "ca-pub-6542845006087970"

/**
 * 開発中の広告表示を避けるため、本番ビルドでだけ読み込む。
 * next/script が付ける data-nscript 属性に AdSense が警告を出すので、素の script を使う
 */
export const GoogleAdSense = () =>
  process.env.NODE_ENV === "production" ? (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adClientId}`}
      crossOrigin="anonymous"
    />
  ) : null
