import type { FC } from "react"
import { getOnwardPaths, toText } from "@/lib/content"
import { relationRoles } from "@/lib/content/relations"
import { CardGrid } from "./Layout"
import { PhenomenonCard } from "./PhenomenonCard"

/** 直接の関係の先にある現象を、たどった経路とともに表示する */
export const RelatedPhenomena: FC<{ phenomenonId: string }> = ({
  phenomenonId,
}) => (
  <CardGrid>
    {getOnwardPaths(phenomenonId).map(({ via, role, target }) => (
      <li key={target.id}>
        <PhenomenonCard
          phenomenon={{ ...target, summary: toText(target.summary) }}
          match={`「${via.name}」の${relationRoles[role].label}`}
        />
      </li>
    ))}
  </CardGrid>
)
