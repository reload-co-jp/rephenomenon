import type { ComponentPropsWithRef, ElementType, FC, JSX } from "react"

/**
 * React 標準の <style href precedence> を利用した CSS-in-JS。
 * サーバーコンポーネントでそのまま動き、同じスタイルは React が一度だけ <head> に出力する。
 * 入れ子は CSS 標準の nesting（&:hover、@media など）で書く。
 */
const hash = (value: string) => {
  let result = 5381
  for (const char of value)
    result = ((result * 33) ^ (char.codePointAt(0) ?? 0)) >>> 0
  return result.toString(36)
}

const minify = (css: string) => css.replace(/\s+/g, " ").trim()

export const styled =
  <T extends ElementType>(tag: T) =>
  (strings: TemplateStringsArray, ...values: (string | number)[]) => {
    const css = minify(String.raw({ raw: strings }, ...values))
    const name = `c${hash(css)}`
    const style = (
      <style href={name} precedence="component">
        {`.${name}{${css}}`}
      </style>
    )
    const Tag = tag as ElementType
    const Styled: FC<ComponentPropsWithRef<T>> = ({ className, ...props }) => (
      <>
        {style}
        <Tag className={className ? `${name} ${className}` : name} {...props} />
      </>
    )
    return Styled
  }

export const GlobalStyle: FC<{ css: string }> = ({ css }): JSX.Element => {
  const minified = minify(css)
  return (
    <style href={`g${hash(minified)}`} precedence="global">
      {minified}
    </style>
  )
}
