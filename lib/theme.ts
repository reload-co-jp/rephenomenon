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
  measure: "42rem",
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
  color-scheme: light dark;
  --bg: #f5f7f6;
  --surface: #ffffff;
  --ink: #17231f;
  --muted: #56645f;
  --line: #d5ddd9;
  --accent: #0c5c4c;
  --accent-soft: #e2efea;
  --on-accent: #ffffff;
  --marker: #f7e36b;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #111917;
    --surface: #18221f;
    --ink: #e6ece9;
    --muted: #9fb0a9;
    --line: #2e3c37;
    --accent: #7fd1b9;
    --accent-soft: #1f342d;
    --on-accent: #0c1a16;
    --marker: #6b5f12;
  }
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
