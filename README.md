# Klima-Kar — website

Static [Astro](https://astro.build/) site of the Klima-Kar workshop in Wrocław, and two one-page brand sites
built from `sites/`. Commands are the scripts in `package.json`; `npm run check` is what CI runs.

| | Main site | Webasto | Eberspächer |
|---|---|---|---|
| Production (OVH) | <https://klima-kar.wroclaw.pl/> | <https://webasto.wroclaw.pl/> | <https://eberspaecher.wroclaw.pl/> |
| Preview (GitHub Pages, every push to `main`) | <http://demo.klima-kar.pl/> | `/strony/webasto/` | `/strony/eberspaecher/` |

## Running production

Merging deploys only the preview. Production gets the `site-build` artifact of `production-build.yml`, uploaded by
infra on the owner's command; nothing is deleted on the server. Afterwards run `npm run check:production`.
PHP (contact form, panel) runs only there.

Files that exist only in the FTP root, next to `www/`; never delete, build or upload them from this repo:

- `klimakar-formularz.key`, `klimakar-formularz-limity.json`: the contact form's token key and rate limits;
- `klimakar-panel-proby.json`: failed panel logins;
- `www/status.json`: the notice and days off the owner edits at `/panel/`; all three sites read it in the browser.

**Panel password:** `npm run panel:haslo` writes `prywatne/panel-haslo.txt` (for the owner) and
`prywatne/klimakar-panel.php` (the hash), which goes to the FTP root, not into `www/`. `prywatne/` is never committed.
