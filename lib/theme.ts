const mincho =
  '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "Noto Serif JP", serif'
const gothic =
  '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic", Meiryo, system-ui, sans-serif'

export const theme = {
  bg: "var(--bg)",
  surface: "var(--surface)",
  ink: "var(--ink)",
  muted: "var(--muted)",
  line: "var(--line)",
  accent: "var(--accent)",
  accentSoft: "var(--accent-soft)",
  onAccent: "var(--on-accent)",
  marker: "var(--marker)",
  heading: mincho,
  width: "68rem",
} as const

/** @media の条件にはCSS変数を使えないため、定数で共有する */
export const media = {
  wide: "@media (min-width: 60rem)",
  medium: "@media (min-width: 40rem)",
} as const

export const globalCss = `
*, *::before, *::after { box-sizing: border-box; }
* { margin: 0; }
:root {
  color-scheme: light;
  --bg: #ffffff;
  --surface: #ffffff;
  --ink: #1d2b28;
  --muted: #566865;
  --line: #d3e6e1;
  --accent: #007a6c;
  --accent-soft: #e6f8f3;
  --on-accent: #ffffff;
  --marker: #ffe84a;
}
html { scroll-padding-top: 1.5rem; -webkit-text-size-adjust: 100%; }
body {
  background: var(--bg);
  color: var(--ink);
  font-family: ${gothic};
  font-size: 1rem;
  line-height: 1.8;
  overflow-wrap: anywhere;
  line-break: strict;
}
h1, h2, h3 { line-height: 1.45; text-wrap: balance; word-break: auto-phrase; }
ul, ol { padding: 0; }
a { color: var(--accent); text-underline-offset: .2em; }
a:hover { text-decoration-thickness: 2px; }
button, input, select { font: inherit; color: inherit; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; border-radius: 2px; }
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
`
