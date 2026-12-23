import type { FC } from "react"
import type { Experiment } from "@/lib/content/schema"
import { styled } from "@/lib/styled"
import { theme } from "@/lib/theme"
import { Citation, RichText } from "./RichText"

const List = styled("div")`
  & section {
    padding-block: 1.25rem;
    border-top: 1px solid ${theme.line};
  }
  & section:last-child {
    border-bottom: 1px solid ${theme.line};
  }
  & h3 {
    font-size: 1.0625rem;
  }
  & dl {
    display: grid;
    grid-template-columns: 4em minmax(0, 1fr);
    gap: 0.5rem 1rem;
    margin-top: 0.75rem;
    font-size: 0.9375rem;
  }
  & dt {
    color: ${theme.muted};
    font-weight: 700;
  }
`

/** 実験・調査ごとに、時期・対象・方法・結果をまとめて表示する */
export const ExperimentList: FC<{
  experiments: Experiment[]
  sourceIds: string[]
}> = ({ experiments, sourceIds }) => (
  <List>
    {experiments.map(
      ({ title, period, participants, method, result, sources }) => (
        <section key={title}>
          <h3>
            {title}
            {sources.map((id) => (
              <Citation key={id} id={id} sourceIds={sourceIds} />
            ))}
          </h3>
          <dl>
            {[
              ["時期", period],
              ["対象", participants],
              ["方法", method],
              ["結果", result],
            ].map(
              ([label, value]) =>
                value && (
                  <div key={label} style={{ display: "contents" }}>
                    <dt>{label}</dt>
                    <dd>
                      <RichText text={value} sourceIds={sourceIds} />
                    </dd>
                  </div>
                )
            )}
          </dl>
        </section>
      )
    )}
  </List>
)
