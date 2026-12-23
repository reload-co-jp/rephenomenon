# rephenomenon

名前のついた現象・効果・法則・錯覚・パラドックス・思考実験などの辞典サイトです。別名、似ている概念との違い、出典をたどれます。

- 公開先: https://rephenomenon.reload.co.jp/
- 構成: Next.js（App Router、静的書き出し）/ React / TypeScript / Zod / MDX

## 開発

```bash
pnpm install
pnpm dev
```

| コマンド                       | 説明                                                              |
| ------------------------------ | ----------------------------------------------------------------- |
| `pnpm build`                   | コンテンツ検証、`out/` への書き出し、内部リンクと孤立ページの検査 |
| `pnpm validate`                | コンテンツの検証のみ                                              |
| `pnpm check:links`             | 書き出し済みの `out/` の検査のみ                                  |
| `pnpm test`                    | テスト                                                            |
| `pnpm lint` / `pnpm typecheck` | ESLint / 型検査                                                   |
| `pnpm format`                  | Prettier による整形                                               |

## コンテンツの追加

`content/` にファイルを追加するだけで、ページ、検索、一覧、サイトマップに反映されます。形式の定義は `lib/content/schema.ts` にあります。

| 場所                       | 内容                                   |
| -------------------------- | -------------------------------------- |
| `content/phenomena/*.json` | 現象。ファイル名は `slug` と同じにする |
| `content/articles/*.mdx`   | 読み物。ファイル名は `slug` と同じ     |
| `content/sources/*.json`   | 出典。ファイル名は `id` と同じ         |
| `content/categories.json`  | カテゴリー                             |
| `content/tags.json`        | タグ                                   |
| `content/home.json`        | トップページで紹介する現象と読み物     |

### 本文の記法

| 用途           | 現象のJSON                             | 読み物のMDX                                                   |
| -------------- | -------------------------------------- | ------------------------------------------------------------- |
| 現象へのリンク | `[[anchoring]]`、`[[anchoring\|基準]]` | `<Term id="anchoring" />`、`<Term id="anchoring">基準</Term>` |
| 出典番号       | `[@asch-1956]`                         | `<Cite id="asch-1956" />`                                     |

現象の `experiments` には、実際に行われた実験・調査を `title`、`period`、`participants`、`method`、`result`、`sources` に分けて書きます。`period` と `participants` は、確認できない場合は省きます。

本文で使ったIDは、`sources` や `relatedPhenomena` にも登録します。漏れは検証で検出します。

### オリジナルの現象名

運営者が考案した名称も `content/phenomena/*.json` に置き、`classification` を `["original"]` だけにします。`/originals/` に掲載され、五十音順の一覧では別枠に表示され、トップページの収録件数には含まれません。各ページにも、当サイトによる命名であることが表示されます。

- 見出しは「歴史・研究背景」が「語源・由来」（`history`）に、「成立条件・適用範囲」が「特徴」（`conditions`）に変わります。
- 名称を使った例文は `usages` に書きます。
- `sources` には、語源となった資料などを登録します。示せる資料がない場合は省けます。

### 関係性

`relations` は片方の現象にだけ登録します。相手側のページには、意味を反転した関係が自動で表示されます。

| `type`          | 意味                  | 相手側での表示 |
| --------------- | --------------------- | -------------- |
| `similar`       | 類似する現象          | 同じ           |
| `contrast`      | 対照的な現象          | 同じ           |
| `confused-with` | 混同されやすい現象    | 同じ           |
| `related`       | その他の関連          | 同じ           |
| `broader`       | `targetId` が上位概念 | 下位概念       |
| `narrower`      | `targetId` が下位概念 | 上位概念       |
| `cause-effect`  | `targetId` が結果     | 原因           |

- `note` は両方のページに表示されるため、「この現象」ではなく現象名で書きます。
- `similar`、`contrast`、`confused-with` には、比較表に使う `common` と `difference` が必要です。

### 別名

同じ現象を指す名称だけを `aliases` に登録します。複数の現象を指す名称には、該当するすべての別名に `ambiguous: true` を付けます。

## スタイル

`lib/styled.tsx` の `styled` を使います。React 標準の `<style href precedence>` による CSS-in-JS で、色などの共通の値は `lib/theme.ts` にあります。

## デプロイ

`main` への push で GitHub Pages に公開されます。独自ドメインのルートで公開する前提のため、`basePath` は設定していません。リポジトリの Settings → Pages で、Source を GitHub Actions、Custom domain を `rephenomenon.reload.co.jp` に設定してください。
