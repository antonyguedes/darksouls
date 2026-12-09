// src/content.ts: TODA a copy (PT-BR e inglês) e as mídias do site ficam aqui.
// Cada texto é { pt, en }. Itens marcados com TODO precisam ser confirmados antes de publicar.

export type Lang = "pt" | "en";
export type T = Record<Lang, string>;
export const tr = (t: T, lang: Lang) => t[lang];

export const base = import.meta.env.BASE_URL.replace(/\/$/, "");
export const asset = (p: string) => `${base}${p.startsWith("/") ? p : `/${p}`}`;

export const langs: Record<Lang, { html: string; path: string; code: string; name: string; locale: string }> = {
  pt: { html: "pt-BR", path: `${base}/`, code: "PT", name: "Ler em português", locale: "pt_BR" },
  en: { html: "en", path: `${base}/en/`, code: "EN", name: "Read in English", locale: "en_US" },
};

export const site = {
  name: "The Journey of the Chosen Undead",
  themeColor: "#120e0f",
  meta: {
    title: { pt: "The Journey of the Chosen Undead · Crônica de Dark Souls", en: "The Journey of the Chosen Undead · A Dark Souls Chronicle" },
    description: {
      pt: "Uma crônica em pixel art da jornada do Morto-Vivo Escolhido: 15 terras de Lordran, do Asilo do Norte à Fornalha da Primeira Chama, até a escolha final.",
      en: "A pixel-art chronicle of the Chosen Undead's journey: 15 lands of Lordran, from the Northern Undead Asylum to the Kiln of the First Flame, up to the final choice.",
    },
  },
};

export const ui = {
  where: { pt: "Onde você está", en: "Where you are" },
  map: { pt: "Mapa da jornada", en: "Journey map" },
  root: { pt: "Jornada", en: "Journey" },
  language: { pt: "Idioma", en: "Language" },
  stage: { pt: "Fase", en: "Stage" },
  secret: { pt: "Segredo", en: "Secret" },
  pause: { pt: "Pausar cenas animadas", en: "Pause animated scenes" },
  play: { pt: "Retomar cenas animadas", en: "Resume animated scenes" },
  skip: { pt: "Toque para continuar", en: "Tap to continue" },
};

export const hero = {
  eyebrow: { pt: "Dark Souls", en: "Dark Souls" },
  headline: "The Journey of the\n*Chosen* Undead",
  lede: {
    pt: "A Primeira Chama se apaga e a maldição marca os vivos. Acompanhe o Morto-Vivo Escolhido do Asilo do Norte à Fornalha da Primeira Chama, terra por terra, até a escolha final.",
    en: "The First Flame is fading and the curse marks the living. Follow the Chosen Undead from the Northern Asylum to the Kiln of the First Flame, land by land, up to the final choice.",
  },
  cta: { label: { pt: "Começar a jornada", en: "Begin the journey" }, href: "#prologo" },
  media: {
    // Arte 7 (Anor Londo), mantida como abertura.
    src: asset("/media/hero.mp4"),
    webm: asset("/media/hero.webm"),
    mobileSrc: asset("/media/hero-720.mp4"),
    poster: asset("/media/hero-poster.webp"),
    edgeColor: "#120e0f",
    objectPosition: "50% 50%",
    mobileObjectPosition: "48% 50%",
  },
};

/* ---------------------------------------------------------------------------------------------
 * Cenas. kind: "area" abre com o banner da área (nome em inglês, como nas artes); "boss" mostra o
 * nome do chefe numa barra de vida no rodapé da cena; "moment" tem só um título curto.
 * `side` diz de que lado o texto fica no desktop (oposto ao personagem). No celular as fotos usam
 * um recorte vertical já centrado no personagem (-m.webp).
 * Segredos: um ponto clicável na arte (coordenadas 0–1 da imagem; `spotM` = recorte do celular)
 * abre uma sequência de cenas que avança sozinha e depois volta para a cena de origem.
 * ------------------------------------------------------------------------------------------- */

export type SceneMedia =
  /** base → base-1280/1920/2720.webp + base-m.webp (recorte vertical para celular) */
  | { kind: "image"; base: string; alt: T; position?: string }
  | { kind: "gif"; src: string; still: string; width: number; height: number; alt: T; position?: string; mobilePosition?: string }
  | { kind: "video"; mp4: string; webm: string; mobile: string; poster: string; still: string; once?: boolean; alt: T; position?: string; mobilePosition?: string }
  /** arte vertical: no desktop vira um quadro emoldurado sobre um fundo escurecido */
  | { kind: "portrait"; src: string; still: string; width: number; height: number; backdrop: string; alt: T };

export type Rect = { x: number; y: number; w: number; h: number };

export type Secret = {
  id: string;
  /** tema da passagem: parede ilusória, quadro (Painted World) ou luz (viagem ao passado) */
  theme: "wall" | "painting" | "light";
  /** proporção da arte no desktop e no celular (para posicionar o ponto clicável) */
  ratio: number;
  ratioM: number;
  spot: Rect;
  spotM: Rect;
  hint: T;
  label: T;
  back: T;
  scenes: Scene[];
};

export type Scene = {
  id: string;
  fase: string;
  part?: string;
  kind: "area" | "boss" | "moment";
  /** nome da área no jogo (em inglês, como nas artes) */
  place: string;
  /** rótulo no breadcrumb (padrão: place) */
  crumb?: T;
  /** nome do chefe (boss) ou título do momento (moment) */
  title?: T;
  subtitle?: T;
  /** cena dentro de um segredo */
  hidden?: boolean;
  /** arte muito clara atrás do texto: sombra mais forte */
  bright?: boolean;
  body: T;
  side: "left" | "right";
  media: SceneMedia;
  secret?: Secret;
};

export type Chapter = {
  id: string;
  label: T;
  count?: string;
  title: T;
  intro: T;
  scenes: Scene[];
};

const S = asset("/media/scenes");
const JPG = 2720 / 1530;
const JPG_M = 1148 / 1530;

export const prologue = {
  id: "prologo",
  label: { pt: "Prólogo", en: "Prologue" },
  scene: {
    id: "fase-01",
    fase: "01",
    kind: "area",
    place: "Northern Undead Asylum",
    subtitle: { pt: "Onde os mortos-vivos esperam o fim do mundo", en: "Where the undead wait for the end of the world" },
    body: {
      pt: "Uma cela, uma chave caída do teto e um demônio no pátio. Pelo caminho, Oscar de Astora, à beira da morte, entrega o Frasco de Estus e a profecia. No alto do asilo, um corvo gigante espera para levar você a Lordran.",
      en: "A cell, a key dropped from the ceiling and a demon in the courtyard. Along the way, Oscar of Astora, at death's door, hands you the Estus Flask and the prophecy. At the top of the asylum, a giant crow waits to carry you to Lordran.",
    },
    side: "left",
    media: {
      kind: "video",
      mp4: `${S}/01-asylum.mp4`,
      webm: `${S}/01-asylum.webm`,
      mobile: `${S}/01-asylum-720.mp4`,
      poster: `${S}/01-asylum-poster.webp`,
      still: `${S}/01-asylum-poster.webp`,
      alt: {
        pt: "Pixel art: um cavaleiro de capa verde e pluma vermelha no alto de um penhasco, sob nuvens cinzentas em movimento; à direita, um corvo gigante pousado no ninho.",
        en: "Pixel art: a knight with a green cape and red plume atop a cliff under moving grey clouds; to the right, a giant crow perched on its nest.",
      },
      position: "50% 50%",
      mobilePosition: "60% 50%",
    },
  } satisfies Scene,
};

export const acts: Chapter[] = [
  {
    id: "ato-1",
    label: { pt: "Ato I", en: "Act I" },
    count: "III",
    title: { pt: "Os Sinos do *Despertar*", en: "The Bells of *Awakening*" },
    intro: {
      pt: "A profecia é curta: o morto-vivo escolhido deixa o Asilo, chega a Lordran e toca os dois Sinos do Despertar. Um fica no alto da igreja do Burgo. O outro, no fundo de tudo.",
      en: "The prophecy is short: the chosen undead leaves the Asylum, reaches Lordran and rings the two Bells of Awakening. One hangs atop the Burg's church. The other, at the bottom of everything.",
    },
    scenes: [
      {
        id: "fase-02",
        fase: "02",
        kind: "area",
        place: "Firelink Shrine",
        subtitle: { pt: "Ruínas, musgo e a fogueira de onde tudo parte", en: "Ruins, moss and the bonfire where it all begins" },
        body: {
          pt: "O corvo deixa você num santuário em ruínas. Junto à fogueira, um guerreiro sem esperança ri da profecia: quem desce não volta igual. Daqui saem todos os caminhos de Lordran, e é para cá que você vai voltar.",
          en: "The crow leaves you at a ruined shrine. By the bonfire, a crestfallen warrior laughs at the prophecy: no one who goes down comes back the same. Every road in Lordran starts here, and this is where you will return.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/02-firelink`,
          alt: {
            pt: "Pixel art: um cavaleiro de pluma vermelha sentado junto a uma fogueira, entre ruínas cobertas de musgo; ao fundo, um aqueduto de pedra na névoa e outro cavaleiro encostado na escada.",
            en: "Pixel art: a red-plumed knight sits by a bonfire among moss-covered ruins; behind, a stone aqueduct in the fog and another knight slumped on the stairs.",
          },
        },
      },
      {
        id: "fase-03",
        fase: "03",
        kind: "area",
        place: "Undead Burg",
        subtitle: { pt: "Uma cidade que esqueceu de acabar", en: "A city that forgot to end" },
        body: {
          pt: "Soldados ocos guardam portões que ninguém mais cruza, um dragão vigia a ponte e um demônio espera na muralha. Num parapeito ao sol, Solaire de Astora oferece ajuda. Aceite: ninguém atravessa Lordran sozinho por muito tempo.",
          en: "Hollow soldiers guard gates no one crosses anymore, a dragon watches the bridge and a demon waits on the wall. On a sunlit parapet, Solaire of Astora offers his help. Take it: no one crosses Lordran alone for long.",
        },
        side: "left",
        media: {
          kind: "gif",
          src: `${S}/03-undead-burg.gif`,
          still: `${S}/03-undead-burg-still.png`,
          width: 480,
          height: 256,
          alt: {
            pt: "Pixel art: um cavaleiro de elmo observa o pôr do sol do alto de um parapeito em ruínas, entre arcos de pedra.",
            en: "Pixel art: a helmeted knight watches the sunset from a ruined parapet, between stone arches.",
          },
          position: "36% 45%",
          mobilePosition: "80% 50%",
        },
      },
      {
        id: "fase-04",
        fase: "04",
        kind: "area",
        place: "The Depths",
        subtitle: { pt: "Os esgotos sob o Burgo", en: "The sewers beneath the Burg" },
        body: {
          pt: "Ratos do tamanho de cães, açougueiros famintos e água parada até os joelhos. A tocha mostra pouco, mas o bastante para chegar ao dragão que é quase só boca e à passagem para o que fica ainda mais embaixo.",
          en: "Rats the size of dogs, hungry butchers and knee-deep stagnant water. The torch shows little, but enough to reach the dragon that is almost all mouth, and the way down to what lies even deeper.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/04-depths`,
          alt: {
            pt: "Pixel art: um cavaleiro com uma tocha acesa atravessa um esgoto de pedra alagado, com grades enferrujadas, canos no teto e um rato gigante numa passagem à direita.",
            en: "Pixel art: a knight with a lit torch wades through a flooded stone sewer, with rusty grates, pipes overhead and a giant rat in a passage to the right.",
          },
        },
      },
      {
        id: "fase-05",
        fase: "05",
        kind: "area",
        place: "Blighttown",
        subtitle: { pt: "Andaimes podres sobre um pântano envenenado", en: "Rotten scaffolds over a poisoned swamp" },
        body: {
          pt: "Madeira que range, dardos envenenados e um pântano que adoece quem pisa nele. Lá embaixo, Quelaag, a bruxa-aranha, guarda o segundo sino. Desça devagar: cada tábua já derrubou alguém antes de você. E nem toda parede é o que parece.",
          en: "Creaking timber, poisoned darts and a swamp that sickens whoever steps in it. Down below, Quelaag, the spider witch, guards the second bell. Go slowly: every plank has dropped someone before you. And not every wall is what it seems.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/05-blighttown`,
          alt: {
            pt: "Pixel art vista do alto: um cavaleiro numa ponte de pedra com tochas, diante de andaimes de madeira, pontes de corda e arcos sobre um pântano esverdeado.",
            en: "Pixel art seen from above: a knight on a torch-lit stone bridge, facing wooden scaffolds, rope bridges and arches over a greenish swamp.",
          },
        },
        secret: {
          id: "great-hollow",
          theme: "wall",
          ratio: JPG,
          ratioM: JPG_M,
          // o pilar de pedra sob a ponte
          spot: { x: 0.3, y: 0.55, w: 0.14, h: 0.3 },
          spotM: { x: 0.5, y: 0.55, w: 0.33, h: 0.3 },
          hint: { pt: "Parede ilusória adiante", en: "Illusory wall ahead" },
          label: { pt: "Segredo: golpear a parede de pedra", en: "Secret: strike the stone wall" },
          back: { pt: "Voltar a Blighttown", en: "Back to Blighttown" },
          scenes: [
            {
              id: "fase-05-ii",
              fase: "05",
              part: "II",
              kind: "area",
              hidden: true,
              place: "The Great Hollow",
              subtitle: { pt: "Uma árvore do tamanho de um mundo", en: "A tree the size of a world" },
              body: {
                pt: "Atrás da parede ilusória, um tronco oco e sem fim. Os galhos viram escada, os fungos viram chão. Quem desce até o fim chega a um lugar que o tempo esqueceu.",
                en: "Behind the illusory wall, an endless hollow trunk. Branches become stairs, fungi become floor. Whoever climbs all the way down reaches a place that time forgot.",
              },
              side: "right",
              media: {
                kind: "image",
                base: `${S}/05-2-great-hollow`,
                alt: {
                  pt: "Pixel art: um cavaleiro caminha sobre um galho gigante coberto de musgo, entre troncos retorcidos e raios de luz na névoa.",
                  en: "Pixel art: a knight walks along a giant moss-covered branch, among twisted trunks and shafts of light in the fog.",
                },
              },
            },
            {
              id: "fase-05-iii",
              fase: "05",
              part: "III",
              kind: "area",
              hidden: true,
              place: "Ash Lake",
              subtitle: { pt: "Onde as árvores antigas ainda estão de pé", en: "Where the ancient trees still stand" },
              body: {
                pt: "No fim da descida, um mar cinzento sob árvores de pedra da Era Antiga, de quando o mundo era névoa e os dragões não morriam. Ninguém precisa vir aqui. Quem vem, não esquece.",
                en: "At the end of the descent, a grey sea beneath the stone archtrees of the Age of Ancients, when the world was fog and dragons did not die. No one needs to come here. Those who do never forget.",
              },
              side: "left",
              media: {
                kind: "image",
                base: `${S}/05-3-ash-lake`,
                alt: {
                  pt: "Pixel art: um cavaleiro sentado na areia branca ao lado de uma fogueira com uma espada cravada, diante de um lago escuro cercado por troncos colossais.",
                  en: "Pixel art: a knight sits on white sand beside a bonfire with a sword thrust into it, facing a dark lake ringed by colossal trunks.",
                },
              },
            },
          ],
        },
      },
    ],
  },
  {
    id: "ato-2",
    label: { pt: "Ato II", en: "Act II" },
    count: "III",
    title: { pt: "A Cidade dos *Deuses*", en: "The City of the *Gods*" },
    intro: {
      pt: "Os dois sinos tocaram e o portão da fortaleza de Sen se abriu. Depois das lâminas fica Anor Londo, a cidade de Gwyn, onde espera o Vaso do Lorde.",
      en: "Both bells have rung and the gate of Sen's Fortress has opened. Beyond the blades lies Anor Londo, Gwyn's city, where the Lordvessel awaits.",
    },
    scenes: [
      {
        id: "fase-06",
        fase: "06",
        kind: "area",
        place: "Sen's Fortress",
        subtitle: { pt: "Uma prova feita de lâminas e quedas", en: "A trial made of blades and falls" },
        body: {
          pt: "Pêndulos do tamanho de casas, pedras rolando e homens-serpente em cada corredor. A fortaleza existe para separar os dignos dos teimosos. No telhado, um gigante de ferro guarda a saída.",
          en: "Pendulums the size of houses, rolling boulders and serpent men in every corridor. The fortress exists to sort the worthy from the stubborn. On the roof, an iron giant guards the way out.",
        },
        side: "left",
        media: {
          kind: "image",
          base: `${S}/06-sens-fortress`,
          alt: {
            pt: "Pixel art: um cavaleiro de escudo redondo numa passarela de pedra, diante de enormes lâminas de pêndulo, correntes e gaiolas enferrujadas.",
            en: "Pixel art: a knight with a round shield on a stone walkway, facing huge pendulum blades, chains and rusty cages.",
          },
        },
      },
      {
        id: "fase-07",
        fase: "07",
        kind: "area",
        place: "Anor Londo",
        subtitle: { pt: "A cidade que abriu esta crônica", en: "The city that opened this chronicle" },
        body: {
          pt: "Demônios alados deixam você na cidade dos deuses, onde o sol nunca se põe. Bonito demais para ser verdade, e não é. Antes da catedral, uma fogueira e um rosto conhecido: Solaire, de novo, pronto para enfrentar Ornstein e Smough ao seu lado. Na parede, um quadro parece olhar de volta.",
          en: "Winged demons drop you in the city of the gods, where the sun never sets. Too beautiful to be true, and it isn't. Before the cathedral, a bonfire and a familiar face: Solaire, once again, ready to face Ornstein and Smough at your side. On the wall, a painting seems to stare back.",
        },
        side: "right",
        media: {
          kind: "gif",
          src: `${S}/07-2-solaire.gif`,
          still: `${S}/07-2-solaire-still.png`,
          width: 768,
          height: 384,
          alt: {
            pt: "Pixel art: um cavaleiro com um sol no peito descansa sentado junto a uma fogueira, num salão de pedra com um lustre e um grande quadro na parede.",
            en: "Pixel art: a knight with a sun on his chest rests by a bonfire in a stone hall with a chandelier and a large framed panel on the wall.",
          },
          position: "50% 60%",
          mobilePosition: "44% 50%",
        },
        secret: {
          id: "painted-world",
          theme: "painting",
          ratio: 2,
          ratioM: 2,
          // o quadro acima da fogueira
          spot: { x: 0.387, y: 0.26, w: 0.186, h: 0.41 },
          spotM: { x: 0.387, y: 0.26, w: 0.186, h: 0.41 },
          hint: { pt: "Experimente tocar o quadro", en: "Try touching the painting" },
          label: { pt: "Segredo: tocar o quadro acima da fogueira", en: "Secret: touch the painting above the bonfire" },
          back: { pt: "Voltar a Anor Londo", en: "Back to Anor Londo" },
          scenes: [
            {
              id: "fase-07-iii",
              fase: "07",
              part: "III",
              kind: "area",
              hidden: true,
              place: "Painted World of Ariamis",
              subtitle: { pt: "Um mundo dentro de uma pintura", en: "A world inside a painting" },
              body: {
                pt: "O quadro puxa você para dentro. Do outro lado: neve eterna, pontes podres e um mundo inteiro pintado para esconder quem não podia ficar.",
                en: "The painting pulls you in. On the other side: endless snow, rotten bridges and a whole world painted to hide those who could not stay.",
              },
              side: "left",
              media: {
                kind: "image",
                base: `${S}/07-3-painted-world`,
                alt: {
                  pt: "Pixel art: um cavaleiro sobre uma ponte de madeira coberta de neve, diante de um morro de pinheiros nevados com ruínas de castelo no topo.",
                  en: "Pixel art: a knight on a snow-covered wooden bridge, facing a hill of snowy pines with castle ruins at the top.",
                },
              },
            },
            {
              id: "fase-07-iv",
              fase: "07",
              part: "IV",
              kind: "moment",
              hidden: true,
              place: "Painted World of Ariamis",
              title: { pt: "Quem és tu?", en: "Who art thou?" },
              body: {
                pt: "No fundo da pintura vive Priscilla, a Mestiça, meio dragão e filha de ninguém. Ela não ataca. Só pede que você vá embora. E você vai.",
                en: "Deep inside the painting lives Crossbreed Priscilla, half dragon, daughter of no one. She does not attack. She only asks you to leave. And you do.",
              },
              side: "right",
              media: {
                kind: "image",
                base: `${S}/07-4-priscilla`,
                alt: {
                  pt: "Pixel art: uma mulher gigante de cabelos brancos, vestes claras e cauda de dragão, segurando uma foice, encara um cavaleiro num salão de pedra nevado. Legenda: Who art thou?",
                  en: "Pixel art: a giant white-haired woman in pale robes, with a dragon's tail and a scythe, faces a knight in a snowy stone hall. Caption: Who art thou?",
                },
              },
            },
          ],
        },
      },
    ],
  },
  {
    id: "ato-3",
    label: { pt: "Ato III", en: "Act III" },
    count: "III",
    title: { pt: "As Almas dos *Lordes*", en: "The *Lord* Souls" },
    intro: {
      pt: "Com o Vaso nas mãos, o caminho até a Fornalha pede as almas de quem dividiu o poder de Gwyn: os Quatro Reis, Seath, a Bruxa de Izalith e Nito. São quatro descidas ao fundo do mundo.",
      en: "With the Lordvessel in hand, the road to the Kiln asks for the souls of those who shared Gwyn's power: the Four Kings, Seath, the Witch of Izalith and Nito. Four descents to the bottom of the world.",
    },
    scenes: [
      {
        id: "fase-08",
        fase: "08",
        kind: "area",
        place: "Darkroot Basin",
        subtitle: { pt: "Uma floresta que guarda um túmulo", en: "A forest that keeps a grave" },
        body: {
          pt: "Árvores antigas, guardiões de pedra que se movem e luzes pálidas entre os troncos. A floresta inteira parece vigiar alguém. Mais adentro há um túmulo, e alguém que nunca saiu de perto dele. Se uma luz chamar, talvez valha segui-la.",
          en: "Ancient trees, stone guardians that move and pale lights between the trunks. The whole forest seems to be watching someone. Deeper in there is a grave, and someone who never left its side. If a light calls you, it may be worth following.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/08-darkroot`,
          alt: {
            pt: "Pixel art: um cavaleiro de costas, com escudo gravado e espada, numa floresta escura e enevoada; à esquerda, uma luz branca pálida entre as pedras.",
            en: "Pixel art: a knight seen from behind, with an engraved shield and a sword, in a dark misty forest; to the left, a pale white light among the stones.",
          },
        },
        secret: {
          id: "oolacile",
          theme: "light",
          ratio: JPG,
          ratioM: JPG_M,
          // a luz pálida à esquerda (no celular, ela aparece mais perto do centro)
          spot: { x: 0.092, y: 0.385, w: 0.05, h: 0.1 },
          spotM: { x: 0.2, y: 0.34, w: 0.12, h: 0.09 },
          hint: { pt: "Experimente seguir a luz", en: "Try following the light" },
          label: { pt: "Segredo: seguir a luz pálida", en: "Secret: follow the pale light" },
          back: { pt: "Voltar a Darkroot", en: "Back to Darkroot" },
          scenes: [
            {
              id: "fase-08-iii",
              fase: "08",
              part: "III",
              kind: "area",
              hidden: true,
              place: "Oolacile Sanctuary",
              subtitle: { pt: "O Caminhante do Abismo", en: "The Abysswalker" },
              body: {
                pt: "A luz puxa o escolhido para o passado, para Oolacile. Ali, Artorias já foi tomado pelo Abismo que jurou conter. Vencer o herói é o único jeito de honrá-lo e, mais adiante, de salvar um filhote de lobo chamado Sif.",
                en: "The light pulls the chosen one into the past, to Oolacile. There, Artorias has already been taken by the Abyss he swore to hold back. Defeating the hero is the only way to honor him and, later on, to save a wolf pup named Sif.",
              },
              side: "right",
              media: {
                kind: "gif",
                src: `${S}/08-3-oolacile.gif`,
                still: `${S}/08-3-oolacile-still.png`,
                width: 832,
                height: 480,
                alt: {
                  pt: "Pixel art: um cavaleiro de armadura escura, ferido, ajoelhado numa arena circular de colunas sob um céu alaranjado, com a espada caída ao lado.",
                  en: "Pixel art: a wounded knight in dark armor kneels in a circular colonnade arena under an orange sky, his sword fallen beside him.",
                },
                position: "50% 50%",
                mobilePosition: "40% 50%",
              },
            },
          ],
        },
      },
      {
        id: "fase-08-ii",
        fase: "08",
        part: "II",
        kind: "boss",
        place: "Darkroot Garden",
        title: { pt: "Sif, o Grande Lobo Cinzento", en: "Great Grey Wolf Sif" },
        crumb: { pt: "Sif", en: "Sif" },
        body: {
          pt: "Sif dorme junto ao túmulo de Artorias, com a espada do amigo ao lado. Quando você chega, ele acorda e luta para que ninguém leve o anel que permite andar no Abismo. Perto do fim, ele manca.",
          en: "Sif sleeps by Artorias's grave, his friend's sword at his side. When you arrive, he wakes and fights so that no one takes the ring that lets you walk the Abyss. Near the end, he limps.",
        },
        side: "left",
        media: {
          kind: "portrait",
          src: `${S}/08-2-sif.gif`,
          still: `${S}/08-2-sif-still.png`,
          width: 360,
          height: 640,
          backdrop: `${S}/08-darkroot`,
          alt: {
            pt: "Pixel art vertical: um enorme lobo cinzento dorme enrolado diante de uma lápide coberta de hera, com uma espada cravada ao lado, sob a lua.",
            en: "Vertical pixel art: a huge grey wolf sleeps curled before an ivy-covered gravestone, a sword planted beside it, under the moon.",
          },
        },
      },
      {
        id: "fase-09",
        fase: "09",
        kind: "area",
        place: "Valley of Drakes",
        subtitle: { pt: "Pontes estreitas sobre o vazio", en: "Narrow bridges over the void" },
        body: {
          pt: "Parentes menores dos dragões antigos rondam o vale e pousam nas pontes. Um passo em falso e o abismo cobra a viagem. Do outro lado, a estrada desce até as ruínas de New Londo.",
          en: "Lesser kin of the ancient dragons circle the valley and perch on the bridges. One wrong step and the abyss takes its toll. On the other side, the road descends to the ruins of New Londo.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/09-valley-of-drakes`,
          alt: {
            pt: "Pixel art: um cavaleiro numa ponte de pedra coberta de musgo entre penhascos, com dragões voando sobre um desfiladeiro enevoado e uma torre em ruínas à direita.",
            en: "Pixel art: a knight on a moss-covered stone bridge between cliffs, with drakes flying over a misty gorge and a ruined tower to the right.",
          },
        },
      },
      {
        id: "fase-10",
        fase: "10",
        kind: "area",
        place: "New Londo Ruins",
        subtitle: { pt: "Uma cidade afogada de propósito", en: "A city drowned on purpose" },
        body: {
          pt: "Para conter os Quatro Reis, os seladores inundaram New Londo com os moradores dentro. Hoje, fantasmas atravessam as paredes, e só quem carrega a maldição consegue tocá-los.",
          en: "To contain the Four Kings, the sealers flooded New Londo with its people still inside. Now ghosts drift through the walls, and only those who carry the curse can touch them.",
        },
        side: "left",
        media: {
          kind: "image",
          base: `${S}/10-new-londo`,
          alt: {
            pt: "Pixel art: um cavaleiro de capuz vermelho, de costas, numa passarela de madeira sobre uma cidade inundada, sob um raio de luz que atravessa a névoa.",
            en: "Pixel art: a red-hooded knight seen from behind on a wooden walkway over a flooded city, under a shaft of light piercing the fog.",
          },
        },
      },
      {
        id: "fase-10-ii",
        fase: "10",
        part: "II",
        kind: "boss",
        place: "The Abyss",
        title: { pt: "Os Quatro Reis", en: "The Four Kings" },
        body: {
          pt: "Abaixo da cidade, no breu do Abismo, os reis que receberam de Gwyn fragmentos da sua alma caem sobre você um após o outro. Sem o pacto de Artorias, ninguém chega até aqui.",
          en: "Beneath the city, in the pitch black of the Abyss, the kings who received shards of Gwyn's soul fall upon you one after another. Without Artorias's covenant, no one gets this far.",
        },
        side: "left",
        media: {
          kind: "image",
          base: `${S}/10-2-four-kings`,
          alt: {
            pt: "Pixel art: no escuro total, um cavaleiro com um machado de brilho azul encara uma figura alta e espectral de coroa, que aponta uma espada longa.",
            en: "Pixel art: in total darkness, a knight with a blue-glowing axe faces a tall, spectral crowned figure pointing a long sword.",
          },
        },
      },
      {
        id: "fase-11",
        fase: "11",
        kind: "area",
        place: "The Duke's Archives",
        subtitle: { pt: "Uma biblioteca erguida por um dragão traidor", en: "A library raised by a traitor dragon" },
        body: {
          pt: "Estantes até o teto, escadas que giram sozinhas e uma prisão de onde ninguém sai igual. Seath traiu os outros dragões por inveja de uma imortalidade que nunca teve, e montou aqui a sua pesquisa.",
          en: "Shelves up to the ceiling, staircases that turn on their own and a prison no one leaves unchanged. Seath betrayed the other dragons out of envy for an immortality he never had, and built his research here.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/11-dukes-archives`,
          alt: {
            pt: "Pixel art em contra-plongée: um cavaleiro com uma tocha no pé de uma escadaria, numa biblioteca gótica de vários andares sob uma claraboia de vidro.",
            en: "Low-angle pixel art: a knight with a torch at the foot of a staircase in a many-storied gothic library under a glass skylight.",
          },
        },
      },
      {
        id: "fase-11-ii",
        fase: "11",
        part: "II",
        kind: "boss",
        place: "Crystal Cave",
        title: { pt: "Seath, o Sem-Escamas", en: "Seath the Scaleless" },
        crumb: { pt: "Seath", en: "Seath" },
        bright: true,
        body: {
          pt: "Numa caverna de cristal com pontes invisíveis, o dragão espera. Primeiro, destrua o cristal primordial que o mantém imortal. Depois disso, a luta é de verdade.",
          en: "In a crystal cave of invisible bridges, the dragon waits. First, shatter the primordial crystal that keeps him immortal. After that, the fight is real.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/11-2-seath`,
          alt: {
            pt: "Pixel art: um dragão branco sem escamas, de asas iridescentes, ergue-se entre cristais gigantes numa caverna, diante de um pequeno cavaleiro.",
            en: "Pixel art: a white scaleless dragon with iridescent wings rises among giant crystals in a cave, before a small knight.",
          },
        },
      },
      {
        id: "fase-12",
        fase: "12",
        kind: "area",
        place: "Demon Ruins",
        subtitle: { pt: "O que restou depois da Chama do Caos", en: "What remained after the Flame of Chaos" },
        body: {
          pt: "Lava, ruínas que ainda queimam e demônios nascidos de um fogo errado. A Bruxa de Izalith tentou criar uma nova Primeira Chama, e todos os demônios do mundo saíram dessa tentativa.",
          en: "Lava, ruins that still burn and demons born of a wrong fire. The Witch of Izalith tried to create a new First Flame, and every demon in the world came out of that attempt.",
        },
        side: "left",
        media: {
          kind: "image",
          base: `${S}/12-demon-ruins`,
          alt: {
            pt: "Pixel art: um demônio colossal de muitos olhos vermelhos e membros de lava emerge de um lago de fogo diante de um cavaleiro pequeno.",
            en: "Pixel art: a colossal many-eyed demon with limbs of lava rises from a lake of fire before a small knight.",
          },
        },
      },
      {
        id: "fase-12-ii",
        fase: "12",
        part: "II",
        kind: "area",
        place: "Lost Izalith",
        subtitle: { pt: "A cidade da Bruxa", en: "The Witch's city" },
        body: {
          pt: "Templos negros, raízes que rompem o chão e um mar de lava no horizonte. As raízes levam ao coração de Izalith, onde algo ainda respira no fogo.",
          en: "Black temples, roots breaking through the ground and a sea of lava on the horizon. The roots lead to the heart of Izalith, where something still breathes in the fire.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/12-2-lost-izalith`,
          alt: {
            pt: "Pixel art: um cavaleiro de escudo num pátio de pedra, diante de templos escalonados escuros e raízes retorcidas, com lava ao fundo.",
            en: "Pixel art: a knight with a shield in a stone courtyard, facing dark stepped temples and twisted roots, with lava beyond.",
          },
        },
      },
      {
        id: "fase-12-iii",
        fase: "12",
        part: "III",
        kind: "boss",
        place: "Lost Izalith",
        title: { pt: "Leito do Caos", en: "Bed of Chaos" },
        body: {
          pt: "O que sobrou da Bruxa de Izalith virou isto: uma árvore de raízes e fogo que já não pensa. O chão desaba sob os pés; um salto no lugar certo, e a alma é sua.",
          en: "What was left of the Witch of Izalith became this: a tree of roots and fire that no longer thinks. The floor collapses beneath your feet; one leap in the right place, and the soul is yours.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/12-3-bed-of-chaos`,
          alt: {
            pt: "Pixel art: uma criatura colossal de raízes e galhos retorcidos, com um núcleo de fogo, ocupa um salão em chamas diante de um cavaleiro.",
            en: "Pixel art: a colossal creature of twisted roots and branches with a core of fire fills a burning hall before a knight.",
          },
        },
      },
      {
        id: "fase-13",
        fase: "13",
        kind: "area",
        place: "The Catacombs",
        subtitle: { pt: "Onde os mortos se recusam a ficar no chão", en: "Where the dead refuse to stay down" },
        body: {
          pt: "Lápides tortas, névoa e esqueletos que se levantam de novo enquanto houver um necromante por perto. Só armas abençoadas fazem os ossos ficarem quietos.",
          en: "Crooked tombstones, fog and skeletons that rise again as long as a necromancer is near. Only blessed weapons keep the bones still.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/13-catacombs`,
          alt: {
            pt: "Pixel art: um cavaleiro de armadura enfrenta esqueletos com espadas e escudos num cemitério de lápides tortas, com penhascos enevoados ao fundo.",
            en: "Pixel art: an armored knight faces skeletons with swords and shields in a graveyard of crooked tombstones, misty cliffs behind.",
          },
        },
      },
      {
        id: "fase-13-ii",
        fase: "13",
        part: "II",
        kind: "moment",
        place: "The Catacombs",
        title: { pt: "Mais fundo, mais ossos", en: "Deeper, more bones" },
        body: {
          pt: "Ossários nas paredes, esqueletos que rolam em rodas e escadas que descem sempre mais. No fim, Pinwheel, o necromante de três máscaras, guarda a passagem para a Tumba.",
          en: "Ossuaries in the walls, skeletons rolling on wheels and stairs that keep going down. At the end, Pinwheel, the three-masked necromancer, guards the way to the Tomb.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/13-2-catacombs`,
          alt: {
            pt: "Pixel art: um cavaleiro com escudo e tocha desce degraus numa catacumba de arcos e nichos de crânios, enquanto esqueletos se aproximam.",
            en: "Pixel art: a knight with a shield and torch descends steps in a catacomb of arches and skull niches as skeletons close in.",
          },
        },
      },
      {
        id: "fase-14",
        fase: "14",
        kind: "area",
        place: "Tomb of the Giants",
        subtitle: { pt: "Onde a luz não desce", en: "Where the light does not reach" },
        body: {
          pt: "Esqueletos gigantes caminham no escuro e cada passo em falso é um abismo. A única luz é o crânio que arde na sua mão. E se um sujeito simpático pedir para você espiar a beira de um buraco, não espie.",
          en: "Giant skeletons walk in the dark and every misstep is an abyss. The only light is the skull burning in your hand. And if a friendly fellow asks you to peek over the edge of a hole, don't.",
        },
        side: "right",
        media: {
          kind: "gif",
          src: `${S}/14-tomb-of-the-giants.gif`,
          still: `${S}/14-tomb-of-the-giants-still.png`,
          width: 640,
          height: 384,
          alt: {
            pt: "Pixel art: um cavaleiro ergue a espada e uma lanterna de crânio numa caverna escura cercada de esqueletos.",
            en: "Pixel art: a knight raises his sword and a skull lantern in a dark cave surrounded by skeletons.",
          },
          position: "50% 50%",
          mobilePosition: "43% 50%",
        },
      },
      {
        id: "fase-14-ii",
        fase: "14",
        part: "II",
        kind: "boss",
        place: "Tomb of the Giants",
        title: { pt: "Nito, o Primeiro dos Mortos", en: "Gravelord Nito" },
        crumb: { pt: "Nito", en: "Nito" },
        body: {
          pt: "Um gigante feito de cadáveres, envolto numa mortalha de crânios. Nito encontrou a alma da morte na Primeira Chama e ajudou a derrubar os dragões. Quando ele cai, a última alma vai para o Vaso.",
          en: "A giant made of corpses, wrapped in a shroud of skulls. Nito found the soul of death in the First Flame and helped bring down the dragons. When he falls, the last soul goes into the Lordvessel.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/14-2-nito`,
          alt: {
            pt: "Pixel art: um gigante esquelético coberto de crânios e mortalha empunha uma grande espada de ossos diante de um cavaleiro com lanterna de crânio, numa tumba escura.",
            en: "Pixel art: a skeletal giant draped in skulls and a shroud wields a great bone sword before a knight with a skull lantern, in a dark tomb.",
          },
        },
      },
    ],
  },
  {
    id: "ato-final",
    label: { pt: "Ato Final", en: "Final Act" },
    title: { pt: "A Primeira *Chama*", en: "The First *Flame*" },
    intro: {
      pt: "O Vaso está cheio e o portal se abre. Lá dentro, Gwyn arde há mil anos para que a Era do Fogo não acabe.",
      en: "The Lordvessel is full and the portal opens. Inside, Gwyn has burned for a thousand years so that the Age of Fire would not end.",
    },
    scenes: [
      {
        id: "fase-15",
        fase: "15",
        kind: "area",
        place: "Kiln of the First Flame",
        subtitle: { pt: "Cinzas até onde a vista alcança", en: "Ash as far as the eye can see" },
        body: {
          pt: "Depois do portal, o mundo é só cinza branca, ruínas de um templo e um céu sem cor. Os Cavaleiros Negros, que seguiram Gwyn até a fornalha, ainda guardam o caminho, leais a um rei que já não reina.",
          en: "Past the portal, the world is only white ash, the ruins of a temple and a colorless sky. The Black Knights, who followed Gwyn into the kiln, still guard the way, loyal to a king who no longer reigns.",
        },
        side: "right",
        media: {
          kind: "image",
          base: `${S}/15-kiln`,
          alt: {
            pt: "Pixel art: um cavaleiro de pluma vermelha no alto de dunas de cinza observa as ruínas de um templo e estruturas retorcidas sob um céu dourado de nuvens.",
            en: "Pixel art: a red-plumed knight atop dunes of ash looks at the ruins of a temple and twisted structures under a golden, clouded sky.",
          },
        },
      },
      {
        id: "fase-15-ii",
        fase: "15",
        part: "II",
        kind: "boss",
        place: "Kiln of the First Flame",
        title: { pt: "Gwyn, Lorde das Cinzas", en: "Gwyn, Lord of Cinder" },
        crumb: { pt: "Gwyn", en: "Gwyn" },
        body: {
          pt: "O deus que acendeu a Era do Fogo virou casca: queimou a si mesmo para prolongá-la. Não há música épica, só um piano triste. Ele cai, e uma última fogueira espera a sua escolha.",
          en: "The god who kindled the Age of Fire became a husk: he burned himself to prolong it. There is no epic music, only a sad piano. He falls, and one last bonfire awaits your choice.",
        },
        side: "left",
        media: {
          kind: "image",
          base: `${S}/15-2-gwyn`,
          alt: {
            pt: "Pixel art: num campo de cinzas com raízes em brasa, um velho rei de coroa e manto em farrapos ergue uma espada em chamas contra um cavaleiro de escudo.",
            en: "Pixel art: on a field of ash with smoldering roots, an old crowned king in a tattered mantle raises a flaming sword against a knight with a shield.",
          },
        },
      },
    ],
  },
];

export const fog = {
  prompt: { pt: "Atravessar a névoa", en: "Traverse the white fog" },
};

export const finale = {
  id: "chama",
  crumb: { pt: "A Primeira Chama", en: "The First Flame" },
  eyebrow: { pt: "Fornalha da Primeira Chama", en: "Kiln of the First Flame" },
  headline: { pt: "Sustente o fogo ou deixe a *escuridão* chegar", en: "Link the fire or let the *dark* come" },
  lede: {
    pt: "Gwyn caiu. Restam você, uma espada cravada nas cinzas e uma fogueira. Não há escolha certa. Só a sua.",
    en: "Gwyn has fallen. All that remains is you, a sword thrust into the ash and a bonfire. There is no right choice. Only yours.",
  },
  bonfire: {
    gif: asset("/media/scenes/bonfire-sprite.gif"),
    still: asset("/media/scenes/bonfire-sprite-still.png"),
    alt: {
      pt: "Pixel art: uma espada espetada num monte de cinzas, com uma pequena fogueira acesa.",
      en: "Pixel art: a sword thrust into a mound of ash, with a small bonfire burning.",
    },
  },
  choiceGroup: { pt: "Sua escolha", en: "Your choice" },
  choices: {
    fire: {
      label: { pt: "Ligar a chama", en: "Link the fire" },
      title: { pt: "A Era do Fogo continua.", en: "The Age of Fire goes on." },
      body: {
        pt: "Seu corpo vira lenha e o mundo ganha mais um ciclo de luz. Por enquanto.",
        en: "Your body becomes kindling and the world gains one more cycle of light. For now.",
      },
    },
    dark: {
      label: { pt: "Deixar apagar", en: "Let it fade" },
      title: { pt: "Começa a Era das Trevas.", en: "The Age of Dark begins." },
      body: {
        pt: "Você dá as costas para a chama. Pela primeira vez, a noite pertence a quem nunca coube no sol.",
        en: "You turn your back on the flame. For the first time, the night belongs to those who never fit in the sun.",
      },
    },
  },
  restart: { label: { pt: "Recomeçar a jornada", en: "Begin the journey again" }, href: "#inicio" },
};

export const footer = {
  note: {
    pt: "Uma homenagem de fã, sem fins lucrativos e sem vínculo com a FromSoftware ou a Bandai Namco. Dark Souls e seus personagens pertencem aos seus donos.",
    en: "A non-profit fan tribute, not affiliated with FromSoftware or Bandai Namco. Dark Souls and its characters belong to their owners.",
  },
  // Os créditos, lado a lado. `fire`: o nome aparece escrito em chamas (FireName.astro); `href`: o nome leva ao perfil.
  credits: [
    { label: { pt: "Pixel art", en: "Pixel art" }, value: "zedotagger", href: "https://x.com/Zedotagger", fire: true },
    { label: { pt: "Design", en: "Design" }, value: "devguedes", href: "https://x.com/devoguedes", fire: true },
  ] as { label: T; value: string; href?: string; fire?: boolean }[],
  /** read after a credit's name by screen readers: where the link goes */
  profile: { pt: "perfil no X, abre em nova aba", en: "profile on X, opens in a new tab" },
  top: { label: { pt: "Voltar ao topo", en: "Back to top" }, href: "#inicio" },
};

/** Capítulos na ordem da página (para o mapa e o breadcrumb). Segredos ficam de fora. */
export const chapters = [
  { id: prologue.id, label: prologue.label, scenes: [prologue.scene as Scene] },
  ...acts.map((a) => ({ id: a.id, label: a.label, scenes: a.scenes })),
];
