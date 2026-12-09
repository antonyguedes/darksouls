<p align="center">
  <img src="docs/readme/banner-en.svg" width="100%" alt="The Journey of the Chosen Undead: the Darksign ablaze beside the title, with embers rising">
</p>

<p align="center"><b>English</b> · <a href="README.ptbr.md">Português</a></p>

<p align="center">
  <img src="docs/readme/stack-en.svg" height="30" alt="Astro 7 · React · Tailwind 4 · GSAP · Lenis · PT · EN · 100% static">
</p>

<p align="center">
  <i>“In the Age of Ancients, the world was unformed, shrouded by fog.”</i><br>
  <sub><a href="https://antonyguedes.github.io/darksouls/en">Dark Souls, the opening narration</a></sub>
  <sub></sub>
</p>

<p align="center"><img src="docs/readme/divider.svg" width="46%" alt=""></p>

A pixel-art chronicle of the Chosen Undead's journey, from the Northern Undead Asylum to the Kiln of the First Flame, in Portuguese (`/darksouls/`) and English (`/darksouls/en/`). The cover catches fire and opens onto the narrated prologue; every area is told over its own art; three secret passages hide inside the images; and in the end the choice is yours: link the fire or let it fade.

**Live at [antonyguedes.github.io/darksouls](https://antonyguedes.github.io/darksouls/en/).**

<p align="center">
  <img src="docs/readme/transicao-en.webp" width="100%" alt="The cover burns from the bottom up in pixel-art fire and opens onto the forest in the fog, where the prologue's first stanza is written">
</p>

## <img src="public/media/scenes/bonfire-sprite.gif" height="34" alt=""> Light the bonfire

```bash
pnpm install
pnpm dev       # http://localhost:4321/darksouls/ (or the next free port)
pnpm build     # builds dist/: a 100% static site (/index.html and /en/index.html)
pnpm preview
```

Every push to `main` publishes the site on GitHub Pages (`.github/workflows/deploy.yml`). The address comes from `site` + `base` in `astro.config.mjs`, and every media path goes through `asset()` (`src/content.ts`) so it works under `/darksouls/`.

## <img src="docs/readme/flame.svg" height="26" alt=""> The journey

| Chapter | Where it goes |
|---|---|
| **Prologue** | the Age of Ancients narration · Northern Undead Asylum |
| **Act I · The Bells of Awakening** | Firelink Shrine · Undead Burg · The Depths · Blighttown |
| **Act II · The City of the Gods** | Sen's Fortress · Anor Londo |
| **Act III · The Lord Souls** | Darkroot · Sif · Valley of Drakes · New Londo · The Four Kings · The Duke's Archives · Seath · Demon Ruins · Lost Izalith · Bed of Chaos · The Catacombs · Tomb of the Giants · Nito |
| **Final Act · The First Flame** | Kiln of the First Flame · Gwyn · the choice |

No navigation bar, no cards: each area arrives as it does in the game, its name between hairlines and its text told letter by letter, in embers, beside the art. Up top there is only the breadcrumb (where you are, with the journey map), the language switch and the pause button.

<p align="center">
  <img src="docs/readme/cena-en.webp" width="100%" alt="Firelink Shrine: the area banner and the narration beside the art, with the knight by the bonfire">
</p>

<p align="center">
  <img src="docs/readme/celular-en.webp" width="88%" alt="Three phone screens: the cover in Anor Londo, the prologue's first stanza in the fog and Firelink Shrine with its narration">
</p>

## <img src="docs/readme/darksign.svg" height="26" alt=""> The prologue

<p align="center">
  <img src="docs/readme/marca-sombria-en.webp" width="100%" alt="The prologue's dark stage with the Darksign burning behind the lines: and amongst the living are seen, carriers of the accursed Darksign">
</p>

Dark Souls' opening, stanza by stanza, written in time with the voice. The stage answers the text (fire, lightning, firestorms, miasma, embers, the Darksign) and ends on black, with *"This is your fate."* burning.

- **Text and timing:** `src/intro.ts`. Each English word lights up 0.1 s before it is spoken; the times come from forced alignment of the text to the recording, to the hundredth of a second. In Portuguese the lines are subtitles over the same spoken spans and follow the narrator's pauses (`ptSegs`).
- **Stage and clock:** `src/components/Intro.astro` + `src/scripts/intro.ts`. It plays while the stage is on screen; with sound on, the text follows the audio.
- **The voice starts on.** Browsers only allow sound after a key press, click or tap: whoever clicked "Begin the journey" (or anything before) hears it right away; whoever only scrolled finds the opening held on **"Press any key"** (**"Tap to begin"** on phones), like a title screen, and the narration starts from the top, voice and all, at the first gesture. "Mute the narration" on that screen tells the prologue in silence.
- **The audio:** `public/media/intro/narration.webm/m4a` is the full recording (`~/Vídeos/videoplayback.mp3`) from 0:01.88 to 4:50, without the 5.5 s of dead silence at the scene cut between "…accursed Darksign" and "Yes, indeed", with a fade-out over the last 5 s and its level matched (−17.5 LUFS). The generated pixel-art background is `ancients-wide/tall.png`.
- **Changed the audio?** Redo the timing with `tools/align.py` + `tools/intro_timing.py` and check it with `tools/sync_test.py`.
- **Reviewing a passage:** `/darksouls/en/?intro=110` starts the narration at 110 s (the battle).

<details>
<summary>The audio cut (ffmpeg)</summary>

```bash
ffmpeg -i videoplayback.mp3 -filter_complex "[0:a]asplit=2[s1][s2];[s1]atrim=1.88:221,asetpts=PTS-STARTPTS,afade=t=in:d=0.5,afade=t=out:st=219:d=0.12[a1];[s2]atrim=226.5:290,asetpts=PTS-STARTPTS,afade=t=in:d=0.12,afade=t=out:st=58.5:d=5[a2];[a1][a2]concat=n=2:v=0:a=1,volume=-3.2dB" edit.wav
```

Then AAC 96k (`.m4a`) and Opus 64k (`.webm`).
</details>

## <img src="docs/readme/flame.svg" height="26" alt=""> The fire

**Cover → prologue.** The cover stays pinned over the start of the prologue and burns from the bottom up as you scroll (90svh); the holes reveal the forest already waiting underneath, and the narration only begins once the cover has burned away. Clicking "Begin the journey" burns the cover in 2.6 s.

**Prologue → Stage 01.** After 50svh of breathing room, the dark stage catches fire from *"This is your fate."* and opens onto the Asylum, already lit underneath (another 100svh).

- **How it's made** (`src/scripts/burn.ts`): the outgoing layer is cut by a CSS mask (40 frames of a burn order) and the fire front (white-hot core, flame, embers, charred rim, glow and sparks) is drawn on a pixel-art canvas, on the same 480×270 grid as the prologue art.
- **The frames** (`public/media/burn/`): `rise-*` (bottom up) and `spread-*` (from the centre out); `-field.png` is the burn order and `-mask.png` the 40 frames. Generated by `tools/burn_assets.py`.
- **The distances** live in `--burn-a`, `--burn-room` and `--burn-b` (`src/styles/global.css`); the marks in `Prologue.astro` say where each thing happens (including when the breadcrumb switches to "Prologue" and when the Asylum lights up underneath).
- **The names in flames** (`FireName.astro` + `src/scripts/fire-name.ts`): in the footer, the credits (pixel art: zedotagger; design: devguedes) are real text, glowing like embers, and each name leads to that person's profile on X, in a new tab. Behind them, a pixel-art fire rises from the tops of the letters themselves (the name is drawn again in the same font and place to serve as fuel), in swaying tongues, with sparks, and it flares up while the mouse or the focus is on the name. It only runs while on screen and freezes with the pause button.
- With `prefers-reduced-motion` or `?qa=1` there is no moving fire: the sections simply follow each other and the names hold a still frame.

## <img src="docs/readme/darksign.svg" height="26" alt=""> Secrets

Three walls of the world are not what they seem. Each one opens a full-screen passage that plays by itself and brings you back to the scene you left.

<details>
<summary><b>A message on the ground: <i>“secret ahead”</i></b> (open it only if you want the spoiler)</summary>
<br>

| Scene | Trigger on the art | Leads to |
|------|-----------------|--------|
| Blighttown | the stone wall under the bridge (message "Illusory wall ahead") | The Great Hollow → Ash Lake |
| Anor Londo | the painting above the bonfire | Painted World of Ariamis → Priscilla |
| Darkroot Basin | the pale light on the left | Oolacile Sanctuary |

Each trigger's position lives in `secret.spot` (desktop, 0–1 image coordinates) and `secret.spotM` (the phone crop).

<p align="center"><img src="public/media/scenes/05-3-ash-lake-1280.webp" width="100%" alt="Ash Lake: a knight sits on white sand beside a bonfire with a sword thrust into it, facing a dark lake ringed by colossal trunks"></p>
</details>

## <img src="docs/readme/flame.svg" height="26" alt=""> The art

<img src="public/media/scenes/08-2-sif.gif" align="right" width="200" alt="Vertical animated pixel art: a huge grey wolf sleeps curled before an ivy-covered gravestone, a sword planted beside it, under the moon">

The stage art and its animations are by **[zedotagger](https://x.com/Zedotagger)**: every stage of the journey has its own, in the game's order, and some of them breathe in a loop. The prologue background and the transition fire were generated for the site. The design is by **[devguedes](https://x.com/devoguedes)**.

The footer signs the art and the design with the names written in flames, each one leading to that person's profile on X:

<p><img src="docs/readme/creditos-en.webp" width="460" alt="The credits written in pixel-art flames: zedotagger above the label Pixel art, and devguedes above the label Design"></p>

The art lives in `public/media/scenes/`: WebP at 1280, 1920 and 2720 px plus a vertical `-m` crop for phones, GIFs with a still frame for the no-motion mode, and the Asylum video.

<br clear="right">

<p align="center">
  <img src="public/media/scenes/03-undead-burg.gif" width="49%" alt="Undead Burg: a helmeted knight watches the sunset from a ruined parapet, between stone arches">
  <img src="public/media/scenes/07-2-solaire.gif" width="49%" alt="Anor Londo: a knight with a sun on his chest rests by a bonfire in a stone hall with a chandelier and a large framed panel on the wall">
  <img src="public/media/scenes/08-3-oolacile.gif" width="49%" alt="Oolacile Sanctuary: a wounded knight in dark armor kneels in a circular colonnade arena under an orange sky">
  <img src="public/media/scenes/14-tomb-of-the-giants.gif" width="49%" alt="Tomb of the Giants: a knight raises his sword and a skull lantern in a dark cave surrounded by skeletons">
</p>

<p align="center">
  <img src="docs/readme/final-en.webp" width="100%" alt="The end: the bonfire and the choice between linking the fire and letting it fade; the fire was linked and the Age of Fire goes on">
</p>

<br>

<p align="center"><img src="docs/readme/bastidores-en.svg" width="100%" alt="Behind the scenes: for whoever works on the code"></p>

## Code map

```text
src/
├─ content.ts            all the copy in { pt, en } and the media: chapters, scenes, secrets, finale, footer. Edit only here
├─ intro.ts              the prologue's stanzas and the voice's timing
├─ pages/                index.astro (PT) and en/index.astro (EN): they only pick the language
├─ layouts/Base.astro    <head>, HUD, smooth scrolling and film grain
├─ components/
│  ├─ Journey.astro      the whole page
│  ├─ Hud.astro          breadcrumb (with the journey map), language and pause
│  ├─ Hero.astro         the cover
│  ├─ Prologue.astro     the prologue and the fire transitions' marks
│  ├─ Intro.astro        the narration's stage
│  ├─ Act.astro          the act's title card and its scenes
│  ├─ Scene.astro        art, area banner (or the boss's title) and the narration
│  ├─ SceneMedia.astro   the art itself
│  ├─ Secret.astro       the secret passage
│  ├─ Tale.astro         told text: the letters catch fire one by one, then cool
│  ├─ FireName.astro     a name written in flames
│  ├─ FogGate.astro      the fog between chapters
│  └─ Finale.astro       the final choice and the footer
├─ scripts/
│  ├─ journey.ts         scene changes on scroll, on-demand loading, breadcrumb, map,
│  │                     language links (they keep the current scene), secrets, fog and the final choice
│  ├─ intro.ts           the prologue's clock
│  ├─ burn.ts            the fire transitions
│  └─ fire-name.ts       the name's fire
└─ styles/global.css     palette, type and everything that moves

public/media/            the art (scenes/), the narration (intro/), the fire's frames (burn/), the fog and the cover
tools/                   scripts to redo the timing, the fire and the READMEs' images
docs/readme/             the READMEs' images (the English README's files end in -en)
SCENE-BRIEF.md           the art direction (in Portuguese)
astro.config.mjs         the published site + base (/darksouls)
.github/workflows/       deploy.yml: publishes to GitHub Pages on every push to main
```

## Swapping or adding an artwork

1. Make the files with `vips` (WebP Q86, `smart_subsample`): `<slug>-1280.webp`, `-1920.webp`, `-2720.webp` and the vertical crop `-m.webp` (1148×1530, centred on the character).
2. Point the scene at it in `src/content.ts` (`media: { kind: "image", base: "/media/scenes/<slug>" }`) and write `body: { pt, en }`.
3. `side` decides which side the text sits on, on desktop (the opposite of the character); `bright: true` strengthens the shadow behind the text on very bright artworks.

## Tools

| Script | What it does | How to run it |
|---|---|---|
| `tools/align.py` | forced alignment of the text to the voice (torchaudio MMS_FA, on the CPU) | `uv run tools/align.py AUDIO_16K_MONO.wav TEXT.txt OUT.json` |
| `tools/intro_timing.py` | builds the timed stanzas for `src/intro.ts` | `python3 tools/intro_timing.py OUT.json src/intro.ts` |
| `tools/sync_test.py` | plays the prologue in the browser and measures when each word lights up | `uv run tools/sync_test.py http://127.0.0.1:4322/darksouls src/intro.ts` |
| `tools/burn_assets.py` | builds the burn order and the masks in `public/media/burn/` | `uv run tools/burn_assets.py public/media/burn` |
| `tools/readme_art.py` | builds the READMEs' vector art, in English and Portuguese (banner, Darksign, closing, icons) | `uv run tools/readme_art.py` |
| `tools/readme_shots.py` | captures the running site, at `/en/` and `/`, for the READMEs' images | `uv run tools/readme_shots.py http://127.0.0.1:4322/darksouls` |

## Scale and accessibility

- Desktop (≥ 1024px) runs at 75% of the base scale, the equivalent of the browser's 75% zoom. Phones and tablets stay at 100%.
- The page shows no scrollbar (`scrollbar-width: none` + `::-webkit-scrollbar`); it still scrolls by wheel, touch and keyboard, and the breadcrumb with its map tells you where you are.
- A pause button (GIFs, video, particles, the names' fire and the secrets' advance), remembered between visits.
- Secrets: `Esc` goes back, click/tap or `→` moves on; focus returns to the trigger.
- `prefers-reduced-motion`: every artwork becomes a fixed panel in its own scene, texts appear whole, GIFs and videos become still frames.
- `?qa=1`: everything revealed at once, for screenshots.

## Before publishing

- [ ] The narration (text and voice) belongs to FromSoftware: for a public site, think twice about using the audio.

---

<sub>A non-profit fan tribute, not affiliated with FromSoftware or Bandai Namco. Dark Souls and its characters belong to their owners. Pixel art: <a href="https://x.com/Zedotagger">zedotagger</a> · Design: <a href="https://x.com/devoguedes">devguedes</a>.</sub>

<p align="center">
  <img src="docs/readme/destino-en.svg" width="100%" alt="This is your fate.">
</p>
