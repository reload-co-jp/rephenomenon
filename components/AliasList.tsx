import type { FC } from "react"
import { aliasTypeLabels, type Alias } from "@/lib/content/schema"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"

const List = styled("dl")`
  display: grid;
  grid-template-columns: minmax(6.5rem, auto) 1fr;
  gap: 0.5rem 1.25rem;
  max-width: ${theme.measure};
  & dt {
    color: ${theme.muted};
    font-size: 0.875rem;
    line-height: 2;
  }
  & small {
    display: block;
    color: ${theme.muted};
    font-size: 0.875rem;
    line-height: 1.6;
  }
`

export const AliasList: FC<{ aliases: Alias[] }> = ({ aliases }) => {
  const types = [...new Set(aliases.map(({ type }) => type))]
  return (
    <List>
      {types.map((type) => (
        <div key={type} style={{ display: "contents" }}>
          <dt>{aliasTypeLabels[type]}</dt>
          <dd>
            {aliases
              .filter((alias) => alias.type === type)
              .map(({ name, language, note, ambiguous }) => (
                <div key={name}>
                  <span lang={language}>{name}</span>
                  {(note || ambiguous) && (
                    <small>
                      {note}
                      {ambiguous && "この名称は別の概念を指すことがあります。"}
                    </small>
                  )}
                </div>
              ))}
          </dd>
        </div>
      ))}
    </List>
  )
}
