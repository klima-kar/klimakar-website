# Szron design files

Reference for the **Szron** design the site was built from in October 2026. The live code in `src/`
and `sites/` is the source of truth; durable content and design rules are in the root `AGENTS.md`.
Don't copy markup or copy from here back over the site.

| File | What |
|---|---|
| `BRAND.md` | The brand book: content rules, colour, surfaces, type, radii, spacing, imagery, motion, focus, icons, homepage order and the subpage composition. Read it first. |
| `szron.css` | The original stylesheet: every token as a CSS variable and every `kk-` component class. |
| `tokens.json` | Tokens with usage notes and contrast ratios. |
| `components/<Name>.html` | Reference markup for each of the 27 components (interactive ones include their vanilla JS). |
| `homepage.dc.html` | The approved homepage design (Claude Design format: `{{holes}}`, `<sc-if>`, `<sc-for>`, logic in `renderVals()`). |
| `blob-map.json` | Every `/_blob/<id>` from the design → `{file, url, copy_from}`; `url` is the site path. |
| `assets/` | Source files for logos, partner logos, snowflakes, K marks and `lato-1.webp`. |

`src/styles/szron.css` is a patched copy of `szron.css`; see the patches with
`diff design/szron/szron.css src/styles/szron.css`. One non-obvious one: `.kk-frost` and
`.kk-btn--frost` declare `-webkit-backdrop-filter` before `backdrop-filter`, because Lightning CSS
keeps only the later declaration (see `css-target.mjs`).
