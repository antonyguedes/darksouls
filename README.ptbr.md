<p align="center">
  <img src="docs/readme/banner.svg" width="100%" alt="The Journey of the Chosen Undead: a Marca Sombria arde ao lado do título, com brasas subindo">
</p>

<p align="center"><a href="README.md">English</a> · <b>Português</b></p>

<p align="center">
  <img src="docs/readme/stack.svg" height="30" alt="Astro 7 · React · Tailwind 4 · GSAP · Lenis · PT · EN · 100% estático">
</p>

<p align="center">
  <i>“Na Era dos Antigos, o mundo era disforme, envolto em névoa.”</i><br>
  <sub><a href="https://antonyguedes.github.io/darksouls/">Dark Souls, abertura</a></sub>
</p>

<p align="center"><img src="docs/readme/divider.svg" width="46%" alt=""></p>

Uma crônica em pixel art da jornada do Morto-Vivo Escolhido, do Asilo do Norte à Fornalha da Primeira Chama, em português (`/darksouls/`) e inglês (`/darksouls/en/`). A capa pega fogo e abre o prólogo narrado; cada área é contada sobre a própria arte; três passagens secretas se escondem nas imagens; e no fim a escolha é sua: ligar a chama ou deixá-la apagar.

**No ar em [antonyguedes.github.io/darksouls](https://antonyguedes.github.io/darksouls/).**

<p align="center">
  <img src="docs/readme/transicao.webp" width="100%" alt="A capa queima de baixo para cima em fogo de pixel art e se abre sobre a floresta na névoa, onde a primeira estrofe do prólogo é escrita">
</p>

## <img src="public/media/scenes/bonfire-sprite.gif" height="34" alt=""> Acender a fogueira

```bash
pnpm install
pnpm dev       # http://localhost:4321/darksouls/ (ou a próxima porta livre)
pnpm build     # gera dist/: site 100% estático (/index.html e /en/index.html)
pnpm preview
```

Cada push na `main` publica o site no GitHub Pages (`.github/workflows/deploy.yml`). O endereço vem de `site` + `base` em `astro.config.mjs`, e todas as mídias passam por `asset()` (`src/content.ts`) para funcionar sob `/darksouls/`.

## <img src="docs/readme/flame.svg" height="26" alt=""> A jornada

| Capítulo | Por onde se passa |
|---|---|
| **Prólogo** | a narração da Era dos Antigos · Northern Undead Asylum |
| **Ato I · Os Sinos do Despertar** | Firelink Shrine · Undead Burg · The Depths · Blighttown |
| **Ato II · A Cidade dos Deuses** | Sen's Fortress · Anor Londo |
| **Ato III · As Almas dos Lordes** | Darkroot · Sif · Valley of Drakes · New Londo · Os Quatro Reis · The Duke's Archives · Seath · Demon Ruins · Lost Izalith · Leito do Caos · The Catacombs · Tomb of the Giants · Nito |
| **Ato Final · A Primeira Chama** | Kiln of the First Flame · Gwyn · a escolha |

Não há barra de navegação nem cards: cada área chega como no jogo, com o nome entre filetes e o texto contado letra por letra, em brasa, ao lado da arte. No alto ficam só o breadcrumb (onde você está, com o mapa da jornada), o idioma e a pausa.

<p align="center">
  <img src="docs/readme/cena.webp" width="100%" alt="Firelink Shrine: o banner da área e a narração ao lado da arte, com o cavaleiro junto à fogueira">
</p>

<p align="center">
  <img src="docs/readme/celular.webp" width="88%" alt="Três telas no celular: a capa em Anor Londo, a primeira estrofe do prólogo na névoa e Firelink Shrine com a narração">
</p>

## <img src="docs/readme/darksign.svg" height="26" alt=""> O prólogo

<p align="center">
  <img src="docs/readme/marca-sombria.webp" width="100%" alt="O palco escuro do prólogo com a Marca Sombria em chamas atrás das linhas: e entre os vivos surgem os portadores da amaldiçoada Marca Sombria">
</p>

A abertura de Dark Souls, estrofe por estrofe, escrita no tempo da voz. O palco responde ao texto (fogo, raios, tempestade, miasma, brasas, a Marca Sombria) e termina no preto, com *"Este é o seu destino."* queimando.

- **Texto e tempos:** `src/intro.ts`. Cada palavra em inglês acende 0,1 s antes de ser dita; os tempos vêm de alinhamento forçado do texto com a gravação, com precisão de centésimos. Em PT as linhas são legendas nos mesmos trechos falados e respeitam as pausas do narrador (`ptSegs`).
- **Palco e relógio:** `src/components/Intro.astro` + `src/scripts/intro.ts`. Toca enquanto o palco está na tela; com som, o texto segue o áudio.
- **A voz começa ligada.** O navegador só libera som depois de uma tecla, clique ou toque: quem clicou em "Começar a jornada" (ou em qualquer coisa antes) ouve direto; quem só rolou encontra a abertura parada em **"Pressione qualquer tecla"** (**"Toque para começar"** no celular), como numa tela de título, e a narração começa do início, com voz, no primeiro gesto. "Silenciar a narração" nessa tela conta o prólogo sem som.
- **O áudio:** `public/media/intro/narration.webm/m4a` é a gravação completa (`~/Vídeos/videoplayback.mp3`) de 0:01,88 até 4:50, sem os 5,5 s de silêncio morto do corte de cena entre "…accursed Darksign" e "Yes, indeed", com fade-out nos últimos 5 s e volume igualado (−17,5 LUFS). O fundo em pixel art gerado é `ancients-wide/tall.png`.
- **Trocou o áudio?** Refaça os tempos com `tools/align.py` + `tools/intro_timing.py` e confira com `tools/sync_test.py`.
- **Revisar um trecho:** `/darksouls/?intro=110` começa a narração aos 110 s (a batalha).

<details>
<summary>O corte do áudio (ffmpeg)</summary>

```bash
ffmpeg -i videoplayback.mp3 -filter_complex "[0:a]asplit=2[s1][s2];[s1]atrim=1.88:221,asetpts=PTS-STARTPTS,afade=t=in:d=0.5,afade=t=out:st=219:d=0.12[a1];[s2]atrim=226.5:290,asetpts=PTS-STARTPTS,afade=t=in:d=0.12,afade=t=out:st=58.5:d=5[a2];[a1][a2]concat=n=2:v=0:a=1,volume=-3.2dB" edit.wav
```

Depois, AAC 96k (`.m4a`) e Opus 64k (`.webm`).
</details>

## <img src="docs/readme/flame.svg" height="26" alt=""> O fogo

**Capa → prólogo.** A capa fica presa sobre o começo do prólogo e queima de baixo para cima enquanto se rola (90svh); os buracos mostram a floresta que já está embaixo, e a narração só começa quando a capa acaba de queimar. Clicar em "Começar a jornada" queima a capa em 2,6 s.

**Prólogo → Fase 01.** Depois de 50svh de folga, o palco escuro pega fogo a partir de *"Este é o seu destino."* e se abre sobre o Asilo, que já está aceso embaixo (mais 100svh).

- **Como é feito** (`src/scripts/burn.ts`): a camada que sai é recortada por uma máscara CSS (40 quadros da ordem de queima) e a frente do fogo (núcleo incandescente, chama, brasa, borda carbonizada, brilho e faíscas) é desenhada num canvas em pixel art, na mesma grade 480×270 da arte do prólogo.
- **Os quadros** (`public/media/burn/`): `rise-*` (de baixo para cima) e `spread-*` (do centro para fora); `-field.png` é a ordem de queima e `-mask.png`, os 40 quadros. Gerados por `tools/burn_assets.py`.
- **As distâncias** ficam em `--burn-a`, `--burn-room` e `--burn-b` (`src/styles/global.css`); as marcas em `Prologue.astro` dizem onde cada coisa acontece (inclusive quando o breadcrumb passa a "Prólogo" e quando o Asilo acende embaixo).
- **Os nomes em chamas** (`FireName.astro` + `src/scripts/fire-name.ts`): no rodapé, os créditos (pixel art: zedotagger; design: devguedes) são texto de verdade, em brasa, e cada nome leva ao perfil no X, em nova aba. Atrás deles, um fogo em pixel art sobe do topo das próprias letras (o nome é redesenhado na mesma fonte e posição para servir de combustível), em línguas que balançam, com faíscas, e se aviva quando o mouse ou o foco passa pelo nome. Só roda enquanto está na tela e congela com a pausa.
- Com `prefers-reduced-motion` ou `?qa=1` não há fogo em movimento: as seções só se seguem e os nomes ficam num quadro parado.

## <img src="docs/readme/darksign.svg" height="26" alt=""> Segredos

Três paredes do mundo não são o que parecem. Cada uma abre uma passagem em tela cheia que avança sozinha e devolve você à cena de onde saiu.

<details>
<summary><b>Mensagem no chão: <i>“segredo adiante”</i></b> (abra só se quiser o spoiler)</summary>
<br>

| Cena | Gatilho na arte | Leva a |
|------|-----------------|--------|
| Blighttown | a parede de pedra sob a ponte (mensagem "Parede ilusória adiante") | The Great Hollow → Ash Lake |
| Anor Londo | o quadro acima da fogueira | Painted World of Ariamis → Priscilla |
| Darkroot Basin | a luz pálida à esquerda | Oolacile Sanctuary |

A posição de cada gatilho fica em `secret.spot` (desktop, coordenadas 0–1 da imagem) e `secret.spotM` (o recorte do celular).

<p align="center"><img src="public/media/scenes/05-3-ash-lake-1280.webp" width="100%" alt="Ash Lake: um cavaleiro sentado na areia branca ao lado de uma fogueira com uma espada cravada, diante de um lago escuro cercado por troncos colossais"></p>
</details>

## <img src="docs/readme/flame.svg" height="26" alt=""> As artes

<img src="public/media/scenes/08-2-sif.gif" align="right" width="200" alt="Pixel art vertical animada: um enorme lobo cinzento dorme enrolado diante de uma lápide coberta de hera, com uma espada cravada ao lado, sob a lua">

As artes das fases e as suas animações são de **[zedotagger](https://x.com/Zedotagger)**: cada fase da jornada tem a sua, na ordem do jogo, e algumas respiram em loop. O fundo do prólogo e o fogo das transições foram gerados para o site. O design é de **[devguedes](https://x.com/devoguedes)**.

O rodapé assina a arte e o design com os nomes escritos em chamas, cada um levando ao perfil no X:

<p><img src="docs/readme/creditos.webp" width="460" alt="Os créditos escritos em chamas de pixel art: zedotagger sobre o rótulo Pixel art, e devguedes sobre o rótulo Design"></p>

As artes ficam em `public/media/scenes/`: WebP em 1280, 1920 e 2720 px mais um recorte vertical `-m` para o celular, GIFs com um quadro parado para o modo sem movimento, e o vídeo do Asilo.

<br clear="right">

<p align="center">
  <img src="public/media/scenes/03-undead-burg.gif" width="49%" alt="Undead Burg: um cavaleiro de elmo observa o pôr do sol do alto de um parapeito em ruínas, entre arcos de pedra">
  <img src="public/media/scenes/07-2-solaire.gif" width="49%" alt="Anor Londo: um cavaleiro com um sol no peito descansa junto a uma fogueira, num salão de pedra com um lustre e um grande quadro na parede">
  <img src="public/media/scenes/08-3-oolacile.gif" width="49%" alt="Oolacile Sanctuary: um cavaleiro de armadura escura, ferido, ajoelhado numa arena circular de colunas sob um céu alaranjado">
  <img src="public/media/scenes/14-tomb-of-the-giants.gif" width="49%" alt="Tomb of the Giants: um cavaleiro ergue a espada e uma lanterna de crânio numa caverna escura cercada de esqueletos">
</p>

<p align="center">
  <img src="docs/readme/final.webp" width="100%" alt="O fim: a fogueira e a escolha entre ligar a chama ou deixá-la apagar; a chama foi ligada e a Era do Fogo continua">
</p>

<br>

<p align="center"><img src="docs/readme/bastidores.svg" width="100%" alt="Bastidores: para quem vai mexer no código"></p>

## Mapa do código

```text
src/
├─ content.ts            toda a copy em { pt, en } e as mídias: capítulos, cenas, segredos, final, rodapé. Edite só aqui
├─ intro.ts              as estrofes do prólogo e os tempos da voz
├─ pages/                index.astro (PT) e en/index.astro (EN): só escolhem o idioma
├─ layouts/Base.astro    <head>, HUD, rolagem suave e grão de filme
├─ components/
│  ├─ Journey.astro      a página inteira
│  ├─ Hud.astro          breadcrumb (com o mapa da jornada), idioma e pausa
│  ├─ Hero.astro         a capa
│  ├─ Prologue.astro     o prólogo e as marcas das transições de fogo
│  ├─ Intro.astro        o palco da narração
│  ├─ Act.astro          a cartela do ato e as cenas
│  ├─ Scene.astro        arte, banner da área (ou título do chefe) e a narração
│  ├─ SceneMedia.astro   a arte em si
│  ├─ Secret.astro       a passagem secreta
│  ├─ Tale.astro         o texto contado: as letras pegam fogo uma a uma e esfriam
│  ├─ FireName.astro     um nome escrito em chamas
│  ├─ FogGate.astro      a névoa entre capítulos
│  └─ Finale.astro       a escolha final e o rodapé
├─ scripts/
│  ├─ journey.ts         troca de cenas pelo scroll, carregamento sob demanda, breadcrumb, mapa,
│  │                     links de idioma (mantêm a cena atual), segredos, névoa e a escolha final
│  ├─ intro.ts           o relógio do prólogo
│  ├─ burn.ts            as transições de fogo
│  └─ fire-name.ts       o fogo do nome
└─ styles/global.css     paleta, tipografia e tudo o que se move

public/media/            as artes (scenes/), a narração (intro/), os quadros do fogo (burn/), a névoa e a capa
tools/                   scripts para refazer os tempos, o fogo e as imagens dos READMEs
docs/readme/             as imagens dos READMEs (as do README em inglês terminam em -en)
SCENE-BRIEF.md           a direção de arte
astro.config.mjs         site + base (/darksouls) da publicação
.github/workflows/       deploy.yml: publica no GitHub Pages a cada push na main
```

## Trocar ou adicionar uma arte

1. Gere os arquivos com `vips` (WebP Q86, `smart_subsample`): `<slug>-1280.webp`, `-1920.webp`, `-2720.webp` e o recorte vertical `-m.webp` (1148×1530, centrado no personagem).
2. Aponte a cena em `src/content.ts` (`media: { kind: "image", base: "/media/scenes/<slug>" }`) e escreva `body: { pt, en }`.
3. `side` decide de que lado o texto fica no desktop (o oposto do personagem); `bright: true` reforça a sombra atrás do texto em artes muito claras.

## Ferramentas

| Script | O que faz | Como rodar |
|---|---|---|
| `tools/align.py` | alinhamento forçado do texto com a voz (torchaudio MMS_FA, na CPU) | `uv run tools/align.py AUDIO_16K_MONO.wav TEXTO.txt SAIDA.json` |
| `tools/intro_timing.py` | gera as estrofes com os tempos para `src/intro.ts` | `python3 tools/intro_timing.py SAIDA.json src/intro.ts` |
| `tools/sync_test.py` | toca o prólogo no navegador e mede quando cada palavra acende | `uv run tools/sync_test.py http://127.0.0.1:4322/darksouls src/intro.ts` |
| `tools/burn_assets.py` | gera a ordem de queima e as máscaras de `public/media/burn/` | `uv run tools/burn_assets.py public/media/burn` |
| `tools/readme_art.py` | gera a arte vetorial dos READMEs, em inglês e português (banner, Marca Sombria, fecho, ícones) | `uv run tools/readme_art.py` |
| `tools/readme_shots.py` | captura o site rodando, em `/en/` e `/`, para as imagens dos READMEs | `uv run tools/readme_shots.py http://127.0.0.1:4322/darksouls` |

## Escala e acessibilidade

- Desktop (≥ 1024px) roda a 75% da escala base, o equivalente ao zoom de 75% do navegador. Celular e tablet ficam em 100%.
- A página não mostra barra de rolagem (`scrollbar-width: none` + `::-webkit-scrollbar`); rola normalmente por roda, toque e teclado, e o breadcrumb com o mapa mostra onde se está.
- Botão de pausa (GIFs, vídeo, partículas, o fogo dos nomes e o avanço dos segredos), lembrado entre visitas.
- Segredos: `Esc` volta, clique/toque ou `→` avança; o foco volta para o gatilho.
- `prefers-reduced-motion`: cada arte vira um painel fixo na própria cena, os textos aparecem inteiros, GIFs e vídeos viram quadros estáticos.
- `?qa=1`: tudo revelado de uma vez, para screenshots.

## Antes de publicar

- [ ] A narração (texto e voz) é da FromSoftware: para um site público, avalie o uso do áudio.

---

<sub>Uma homenagem de fã, sem fins lucrativos e sem vínculo com a FromSoftware ou a Bandai Namco. Dark Souls e seus personagens pertencem aos seus donos. Pixel art: <a href="https://x.com/Zedotagger">zedotagger</a> · Design: <a href="https://x.com/devoguedes">devguedes</a>.</sub>

<p align="center">
  <img src="docs/readme/destino.svg" width="100%" alt="Este é o seu destino.">
</p>
