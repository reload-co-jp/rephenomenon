"use client"

import { useEffect } from "react"
import { adClientId } from "./GoogleAdSense"

declare global {
  interface Window {
    adsbygoogle?: object[]
  }
}

const enabled = process.env.NODE_ENV === "production"

/** 記事内広告。AdSense本体はレイアウトで読み込むため、ここでは広告枠だけを置く */
export const InArticleAd = () => {
  useEffect(() => {
    if (enabled) (window.adsbygoogle ??= []).push({})
  }, [])

  return enabled ? (
    <ins
      className="adsbygoogle"
      style={{ display: "block", textAlign: "center" }}
      data-ad-layout="in-article"
      data-ad-format="fluid"
      data-ad-client={adClientId}
      data-ad-slot="4625326006"
    />
  ) : null
}
