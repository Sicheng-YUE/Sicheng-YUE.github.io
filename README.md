# YUE Sicheng — personal homepage

A single-page academic homepage with a dark academic-green "glass" theme.
Plain HTML, CSS and vanilla JS: no framework, no build step, no third-party
scripts, no cookies and no GitHub API calls. The single third-party request is a
1x1 image that counts a visit in GoatCounter (see "Visit counter" below).

The layout follows the information structure of
[jiancheng25.github.io](https://jiancheng25.github.io/): a sticky profile
column on the left and a bento grid on the right. The code and copy here are
original. The reference repository has no license, so nothing was copied from it.

## Preview

```bash
cd /home/user/Desktop/code/GitHub_profile
python3 -m http.server 8000
# open http://127.0.0.1:8000/
```

If port 8000 is taken, use any free port (for example `python3 -m http.server 8791`).
You can also open `index.html` directly from disk. Everything works except
the copy-email button, which then falls back to `execCommand`.

## Files

| File          | Purpose |
|---------------|---------|
| `index.html`  | All content and markup, plus the inline SVG icon sprite (`<symbol id="i-…">`), the avatar and the project covers |
| `styles.css`  | Design tokens (`:root`), glass cards, layout, all components, responsive breakpoints |
| `i18n.js`     | Chinese translations (`zh`) keyed by `data-i18n` / `data-i18n-attr`, plus runtime strings in both languages |
| `script.js`   | Language switch, day/night switch, background-effect switch, placeholder-link toast, copy email, reveal-on-scroll, active nav link, and the contribution heatmap (hard-coded real counts) |
| `bg-field.js` | Interactive background: trustworthy spiking neural network (default) or cell tissue, both reacting to the cursor |
| `icons.html`  | Visual library of all icons, avatar options and floating-icon presets (generated) |
| `assets/icons/` | Icon source files, one SVG per icon, plus `manifest.json` (names, categories, EN/中文 labels, tags) |
| `assets/avatars/` | Avatar options (SVG): `avatar-monogram` (in use), `avatar-labcoat`, `avatar-ecg`, `avatar-dna`, `avatar-shield` |
| `tools/build_icons.py` | Optional maintenance tool: syncs used icons into index.html's sprite and regenerates icons.html |
| `visits.json` | Visit total shown in the header; refreshed daily by the workflow below |
| `README.md`   | This file |

## What is real and what is still missing

The page now carries real content supplied by the owner:

- name **YUE Sicheng** / **Sicheng Yue**, M.S. student in Biomedical Engineering, SUSTech, Shenzhen;
- emails `12632707@mail.sustech.edu.cn` and `yscgoogling@gmail.com` (click to copy);
- education: SUSTech (2026.09 – present), Henan University B.Eng. in Computer Science (2022.09 – 2026.06);
- Google Scholar and GitHub links (github.com/Sicheng-YUE);
- research directions, About, Currently, News (homepage launch, M.S. start, B.Eng. graduation),
  skills, one project (this site) and the GitHub/contribution cards.

### Not there yet (add when available)

| Missing | Where it goes |
|---------|---------------|
| Photo | `<img class="avatar-img" src="assets/avatars/avatar-monogram.svg">` — replace `src` with a square image (≥ 240px). The monogram stands in until then |
| CV PDF | No CV button is shown. To add one: put the PDF at `assets/cv.pdf`, restore a nav link to it, and add the button to the CTA row |
| ORCID | Social row currently has GitHub, Scholar and email. Add the icon back if an ORCID iD exists |
| Publications | The Publications section and nav entry were removed (no papers yet). Restore from git history when the first paper exists |
| More projects | One project is shown; the grid spans the full width for a single item and goes 3-up again when you add more |
| Advisor names | Not included in the education timeline; add a `.tl-advisor` block if wanted |

The page never calls the GitHub API. The GitHub stat numbers and the contribution heatmap are
hand-copied: update them when they change.

### Heatmap data

`script.js` holds a `DATA` object of real contribution counts for 2025-12-07 … 2026-12-08
(days with zero are omitted). To refresh it:

```bash
gh api graphql -f query='query{user(login:"Sicheng-YUE"){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}' \
  --jq '[.data.user.contributionsCollection.contributionCalendar.weeks[].contributionDays[]|select(.contributionCount>0)]'
```

Paste the result into `DATA` in `script.js` and update the "updated" date on the card.

## Visit counter

The header shows a small eye + number, in two halves:

1. **Counting** — `index.html` ends with a 1x1 `<img>` pointing at
   `https://sicheng-yue-io.goatcounter.com/count`, so every page load records one
   pageview. No cookies, no fingerprinting, no third-party script; if the image fails
   the page is unaffected.
2. **Displaying** — the number comes from `visits.json`, a local file. A daily job on
   the home server reads the GoatCounter total and pushes a new `visits.json` only
   when the number changed, so visitors never call the API. At most one day old.

Where it lives:

- GoatCounter site: `sicheng-yue-io.goatcounter.com` (account: hanshangoogling@gmail.com)
- Refresh job: on **MS** at `/home/user/Desktop/scripts/DSH/ghp-visits/` —
  `refresh.sh` + `refresh.py` + a clone of this repo in `repo/` pushed over a
  read-write deploy key; cron runs it at 15:10 server time (07:10 Beijing);
  log in `refresh.log`.
- Run it by hand: `ssh MS` then `/home/user/Desktop/scripts/DSH/ghp-visits/refresh.sh`
  (`--force` rewrites `visits.json` even when the total is unchanged).

Workflow files (`.github/workflows/`) cannot be pushed with the current GitHub token
(no `workflow` scope), which is why the daily job runs on MS instead of GitHub Actions.

## Themes (day / night)

The round button at the bottom right toggles `html[data-theme]` between `day`
(the default) and `night`. The choice is saved in `localStorage` (`ys-theme`) and
restored before first paint. All colours are tokens at the top of `styles.css`:

| Token | Day | Night |
|-------|-----|-------|
| background gradient | `#0a3b2f → #127055 → #2b8f8a` (green → teal) plus mint/cyan glows | `#03100d → #061c18 → #072327` (deep green-ink → teal) plus mint / teal / deep-sea glows |
| text / secondary | `#fff` / white at 84% | `#eef8f3` / 78% |
| accent as text (`--accent-ink`) | light mint `#b6f7dc` | mint `#84e6c0` |
| accent fills (`--accent`) | `#5ccfa2` | `#5ccfa2` |
| glass / border | white 8% / white 20% | mint-tinted 4.5% / 13% (`--tint-rgb` 160,240,210) |
| warm note (`--warm`, "First Author" only) | apricot `#ffd3a8` | `#f7c697` |
| background effect strength (`--field-alpha`) | 1 | 0.9 |

The idea is borrowed from the reference site. Text uses pure white and white
alpha instead of grey-green, which keeps it from looking muddy. Borders are
bright, and the gradient shifts hue rather than staying in one dark band. Night mode
follows the same idea in the dark: no neutral grey anywhere. The base is a very dark
green-ink that drifts toward teal and is lit by soft coloured glows; glass, borders and
small fills (`--tint-rgb`) are tinted mint; cards get a faint mint top edge; and the light
illustrated avatar is toned down slightly (`brightness(.86)`) so it does not glare.

## Languages (EN / 中文)

The switch at the bottom right sets the page language. English is the text written in
`index.html`; Chinese comes from `i18n.js`. The choice is saved in `localStorage`
(`ys-lang`), and `<html lang>` and the page title follow it.

- To translate an element, add `data-i18n="some.key"` and put `"some.key": "中文"`
  in `I18N.zh`. The value may contain HTML.
- For attributes (aria-label, title, tooltip), use
  `data-i18n-attr="aria-label:key1|data-label:key2"`.
- Paper titles, author lists and venue names are deliberately not translated.
- When you edit real content, update **both** the English in `index.html` and
  the matching key in `i18n.js`. Any key missing from `zh` falls back to English.

## Background (cursor effect)

`bg-field.js` draws on a fixed canvas behind the glass cards. Two effects are offered,
switched by the **Neurons | Cells** button (神经元 | 细胞) in the bottom-right toolbar,
below the day/night button and the language switch (the toolbar is ordered short → long;
on phones, where the button shows only icons, it sits above the language switch). The choice is saved in
`localStorage` (`ys-field`) and restored before first paint; on phones the button shows
icons only.

- **Neurons** (default) — a "trustworthy" spiking network. The cursor stimulates nearby
  neurons; spikes travel along axons for at most three synapses, fading each hop, so the
  response stays around the cursor. Each neuron carries a dashed uncertainty halo that
  tightens only where cursor-evoked evidence arrives and relaxes back over a few seconds.
  Spontaneous activity is a faint flicker that never propagates.
- **Cells** — soft cells on a hexagonal packing. The cursor pushes them aside (they
  stretch along their motion) and stains the nuclei it passes, like a histology slide
  under a probe.

Two more modes exist for experiments: `vortex` (the earlier drifting strokes) and `off`.
Set the default on the `<html>` tag (a saved choice from the button wins):

```html
<html lang="en" data-theme="day" data-field="neural">   <!-- neural (default) | cells | vortex | off -->
```

Colours follow `--ink-rgb` / `--warm-rgb`, and `--field-alpha` scales the whole effect per
theme. On touch screens, tap or drag to stimulate. With reduced motion turned on the
background draws one still frame and ignores the cursor; it pauses when the tab is hidden.
`icons.html` has buttons to preview every mode. More concepts with live demos (uncertainty
field, lens, biosignal, reaction–diffusion) are in `lab/background-concepts.html`.

## Avatar and floating icons

The avatar (currently the `YS` monogram) sits in a slowly rotating mint → cyan → apricot ring with a soft halo. Three icons float around
it (`.deco-1` top-left, `.deco-2` right, `.deco-3` below). To change them, edit the three
`<use href="#i-…">` names in `index.html`. `icons.html` shows six ready-made sets:
trustworthy medical AI (the default), imaging, clinical, privacy and federated learning, explainability,
and biosignals. Clicking a set copies its three `<use>` lines.

## Icon library

There are 78 original stroke icons on a 24×24 grid, with a 1.8px stroke and round caps, coloured by `currentColor`:
23 biomedical, 17 trustworthy-AI, 9 academic and 29 interface icons. Browse them at
`http://127.0.0.1:8000/icons.html`. Search works in English or Chinese, and clicking an icon copies its snippet.

```html
<svg class="icon" aria-hidden="true"><use href="#i-brain-circuit"/></svg>
```

`index.html` only carries the icons it uses, inside the `ICON-SPRITE` markers. After you start using
a new icon, or add or edit one, run:

```bash
python3 tools/build_icons.py   # syncs the sprite in index.html and regenerates icons.html
```

To add an icon, save `assets/icons/NAME.svg` (copy any existing file as a template so the
stroke attributes match), add `{name, category, en, zh, tags}` to `assets/icons/manifest.json`,
then run the script. The script stops with an error if `index.html` references an icon that does not exist.

## Responsive behaviour

| Width | Layout |
|-------|--------|
| > 1180px | Sticky sidebar (360px) + 6-column bento |
| 1041–1180px | Narrower sidebar; GitHub and Contributions cards go full-width |
| 821–1040px | Single column; the sidebar becomes a 2-column block (profile beside contact and education) |
| 561–820px | Everything stacks; research cards in 2 columns; the nav links are hidden |
| ≤ 560px | Phone: 16px gutter; one column everywhere |

`prefers-reduced-motion` turns off the hover lifts, reveal animations, pulse and theme cross-fade.
The floating toolbar shrinks on phones, and the footer keeps clear space for it.

## Deploying (GitHub Pages)

`lab/` and `tools/` are development extras (design experiments and the icon build
script). They are listed in `.gitignore` and are **not** part of the published site.

Push these files to the root of the repository named `<username>.github.io` (`Sicheng-YUE.github.io`) and enable Pages on the `main` branch. Pages serves them as-is; no build step. The site then lives at https://sicheng-yue.github.io/.
