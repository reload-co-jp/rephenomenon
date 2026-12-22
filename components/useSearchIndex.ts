"use client"

import { useCallback, useState } from "react"
import type { SearchIndex } from "@/lib/search"

let pending: Promise<SearchIndex> | undefined

const load = () => {
  pending ??= fetch("/search-index.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return response.json() as Promise<SearchIndex>
    })
    .catch((error) => {
      // 次の操作で再試行できるようにする
      pending = undefined
      throw error
    })
  return pending
}

/** 検索索引を、検索が必要になった時点で一度だけ読み込む */
export const useSearchIndex = () => {
  const [index, setIndex] = useState<SearchIndex>()
  const [failed, setFailed] = useState(false)
  const request = useCallback(() => {
    load().then(
      (value) => {
        setIndex(value)
        setFailed(false)
      },
      () => setFailed(true)
    )
  }, [])
  return { index, failed, request }
}
