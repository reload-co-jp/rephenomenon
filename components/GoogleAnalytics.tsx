import Script from "next/script"

const measurementId = "G-SHR4CRJXXD"

/** 開発中のアクセスを計測に混ぜないよう、本番ビルドでだけ読み込む */
export const GoogleAnalytics = () =>
  process.env.NODE_ENV === "production" ? (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${measurementId}');`}
      </Script>
    </>
  ) : null
