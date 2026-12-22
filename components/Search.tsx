"use client"

import Link from "next/link"
import { useId, useState, type FC } from "react"
import { findAmbiguous, normalize, searchPhenomena } from "@/lib/search"
import { paths } from "@/lib/site"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"
import { matchLabels } from "./matchLabel"
import { useSearchIndex } from "./useSearchIndex"

const Form = styled("form")`
  position: relative;
  width: 100%;
`

export const SearchField = styled("div")`
  display: flex;
  background: ${theme.surface};
  border: 1px solid ${theme.muted};
  border-radius: 4px;
  &:focus-within {
    border-color: ${theme.accent};
    outline: 2px solid ${theme.accent};
  }
  & input {
    flex: 1;
    min-width: 0;
    padding: 0.5rem 0.75rem;
    border: 0;
    outline: 0;
    background: none;
    font-size: 1rem;
  }
  & button {
    flex: none;
    padding: 0.5rem 1rem;
    border: 0;
    border-radius: 0 3px 3px 0;
    background: ${theme.accent};
    color: ${theme.onAccent};
    font-size: 0.875rem;
    font-weight: 700;
    cursor: pointer;
  }
`

const Panel = styled("div")`
  position: absolute;
  inset: calc(100% + 0.375rem) 0 auto;
  z-index: 10;
  max-height: 70vh;
  overflow-y: auto;
  background: ${theme.surface};
  border: 1px solid ${theme.line};
  border-radius: 4px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.16);
  font-size: 0.9375rem;
  text-align: left;
  & > p {
    padding: 0.75rem 1rem;
    color: ${theme.muted};
    font-size: 0.875rem;
  }
  & ul {
    list-style: none;
  }
  & li a {
    display: block;
    padding: 0.625rem 1rem;
    border-bottom: 1px solid ${theme.line};
    color: ${theme.ink};
    line-height: 1.6;
    text-decoration: none;
  }
  & li a:hover,
  & li a:focus-visible {
    background: ${theme.accentSoft};
    outline-offset: -3px;
  }
  & small {
    display: block;
    color: ${theme.muted};
    font-size: 0.8125rem;
  }
`

/** 入力中に候補を表示し、送信すると現象辞典一覧で全件を表示する */
export const Search: FC = () => {
  const inputId = useId()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const { index, failed, request } = useSearchIndex()
  const results = index
    ? searchPhenomena(index.entries, query, index.bodies)
    : []
  const ambiguous = findAmbiguous(results)
  const visible = open && normalize(query) !== ""

  return (
    <Form
      action="/phenomena/"
      role="search"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false)
      }}
    >
      <SearchField>
        <input
          id={inputId}
          type="search"
          name="q"
          value={query}
          placeholder="名称・別名・英語名で探す"
          aria-label="現象を検索"
          autoComplete="off"
          onFocus={() => {
            request()
            setOpen(true)
          }}
          onChange={(event) => {
            request()
            setQuery(event.target.value)
            setOpen(true)
          }}
        />
        <button type="submit">検索</button>
      </SearchField>
      {visible && (
        <Panel>
          <p role="status">
            {failed
              ? "候補を読み込めませんでした。「検索」を押すと一覧から探せます。"
              : !index
                ? "読み込んでいます"
                : ambiguous.length > 0
                  ? `「${query}」は複数の異なる現象を指します。`
                  : results.length > 0
                    ? `${results.length}件の現象`
                    : "一致する現象はありません。別の言葉で試してください。"}
          </p>
          <ul>
            {results.slice(0, 8).map(({ entry, kind, matchedText }) => (
              <li key={entry.id}>
                <Link
                  href={paths.phenomenon(entry.slug)}
                  onClick={() => setOpen(false)}
                >
                  {entry.name}
                  <small>
                    {matchLabels[kind]}
                    {kind !== "name" && kind !== "text" && `：${matchedText}`}
                  </small>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </Form>
  )
}
