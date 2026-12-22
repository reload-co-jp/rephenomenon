/** @type {import('next').NextConfig} */

// 独自ドメイン（https://rephenomenon.reload.co.jp/）のルートで公開するため basePath は設定しない
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
}

export default nextConfig
