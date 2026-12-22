import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Footer } from "@/components/Footer"
import { GoogleAdSense } from "@/components/GoogleAdSense"
import { GoogleAnalytics } from "@/components/GoogleAnalytics"
import { Header } from "@/components/Header"
import { Container } from "@/components/Layout"
import { site } from "@/lib/site"
import { GlobalStyle } from "@/lib/styled"
import { globalCss } from "@/lib/theme"

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s｜${site.name}` },
  description: site.description,
}

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="ja">
    <body>
      <GlobalStyle css={globalCss} />
      <Header />
      <main id="main">
        <Container style={{ paddingTop: "2rem" }}>{children}</Container>
      </main>
      <Footer />
      <GoogleAdSense />
      <GoogleAnalytics />
    </body>
  </html>
)

export default RootLayout
