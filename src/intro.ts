// src/intro.ts: the prologue narration ("In the Age of Ancients…"), stanza by stanza, timed to the narration audio.
// /media/intro/narration.* is the user's full recording (videoplayback.mp3) from 0:01.88 to 4:50, with the
// video's dead air between "…accursed Darksign" and "Yes, indeed" (5.5 s of silence at a scene cut) taken out,
// a fade-out over the last 5 s, and its level matched to −17.5 LUFS.
// Times are seconds of that file. `at` = when the line starts to burn (0.1 s before its first word is heard);
// `words` = when each English word starts, relative to `at` (CTC forced alignment of this text to the voice).
// `ptSegs` = the Portuguese words spread over the same spoken spans, split where the narrator pauses.
// The text and the voice are from Dark Souls (FromSoftware).

import { asset } from "@/content";

export type IntroLine = {
  en: string;
  pt: string;
  at: number;
  dur: number;
  words?: number[];
  /** Portuguese timing where the voice pauses mid-line: [word count, from, to] spans (seconds from `at`) */
  ptSegs?: [number, number, number][];
  /** visual mood that starts with this line */
  beat?: "fog" | "fire" | "souls" | "war" | "bolts" | "firestorm" | "miasma" | "seath" | "age" | "fade" | "embers" | "darksign";
};

export const intro = {
  /** seconds of silent stage before the audio starts (the recording already opens on 2 s of hush) */
  lead: 0,
  audio: { webm: asset("/media/intro/narration.webm"), m4a: asset("/media/intro/narration.m4a"), length: 282.62 },
  art: { wide: asset("/media/intro/ancients-wide.png"), tall: asset("/media/intro/ancients-tall.png") },
  stanzas: [
    [
      { en: "In the Age of Ancients", pt: "Na Era dos Antigos", at: 2.1, dur: 2.3, words: [0, 0.18, 0.52, 1.12, 1.4], ptSegs: [[4, 0, 2.3]], beat: "fog" },
      { en: "the world was unformed, shrouded by fog.", pt: "o mundo era disforme, envolto em névoa.", at: 5.64, dur: 4.82, words: [0, 0.18, 0.7, 0.88, 3.22, 3.96, 4.28], ptSegs: [[4, 0, 1.9], [3, 3.22, 4.82]] },
    ],
    [
      { en: "A land of gray crags, Archtrees and Everlasting Dragons.", pt: "Uma terra de rochedos cinzentos, Árvores Arquétipas e Dragões Eternos.", at: 13.02, dur: 6.9, words: [0, 0.12, 0.78, 0.98, 1.38, 2.98, 4.8, 5.12, 5.96], ptSegs: [[5, 0, 2.2], [2, 2.98, 4.04], [3, 4.8, 6.9]] },
      { en: "But then there was Fire", pt: "Mas então surgiu o Fogo", at: 25.6, dur: 1.82, words: [0, 0.18, 0.7, 0.9, 1.18], ptSegs: [[5, 0, 1.82]], beat: "fire" },
      { en: "and with fire came disparity.", pt: "e com o fogo veio a disparidade.", at: 29.3, dur: 3.48, words: [0, 0.28, 0.56, 2.18, 2.64], ptSegs: [[4, 0, 1.2], [3, 2.18, 3.48]] },
    ],
    [
      { en: "Heat and cold,", pt: "Calor e frio,", at: 35.58, dur: 2.7, words: [0, 1.8, 2], ptSegs: [[1, 0, 0.64], [2, 1.8, 2.7]] },
      { en: "life and death,", pt: "vida e morte,", at: 39.54, dur: 2.32, words: [0, 1.56, 1.76], ptSegs: [[1, 0, 0.62], [2, 1.56, 2.32]] },
      { en: "and of course,", pt: "e, é claro,", at: 43.38, dur: 0.98, words: [0, 0.12, 0.28], ptSegs: [[3, 0, 0.98]] },
      { en: "light and dark.", pt: "luz e trevas.", at: 45.44, dur: 2.54, words: [0, 1.52, 1.94], ptSegs: [[1, 0, 0.62], [2, 1.52, 2.54]] },
    ],
    [
      { en: "Then from the dark, They came, and found the Souls of Lords within the flame.", pt: "Então, das trevas, Eles vieram e encontraram as Almas de Lorde dentro da chama.", at: 54.96, dur: 9.68, words: [0, 0.78, 1.06, 1.22, 2.54, 2.92, 5.78, 6.02, 6.52, 6.7, 7.18, 7.34, 8.4, 8.94, 9.08], ptSegs: [[1, 0, 0.46], [2, 0.78, 1.86], [2, 2.54, 3.52], [6, 5.78, 8], [3, 8.4, 9.68]], beat: "souls" },
    ],
    [
      { en: "Nito, the First of the Dead,", pt: "Nito, o Primeiro dos Mortos,", at: 73.94, dur: 3.04, words: [0, 1.58, 1.82, 2.4, 2.54, 2.68], ptSegs: [[1, 0, 0.52], [4, 1.58, 3.04]] },
    ],
    [
      { en: "The Witch of Izalith and her Daughters of Chaos,", pt: "a Bruxa de Izalith e suas Filhas do Caos,", at: 84.32, dur: 4.3, words: [0, 0.2, 0.7, 1.04, 2.5, 2.64, 2.8, 3.42, 3.6], ptSegs: [[4, 0, 1.62], [5, 2.5, 4.3]] },
    ],
    [
      { en: "Gwyn, the Lord of Sunlight, and his faithful knights.", pt: "Gwyn, o Lorde da Luz do Sol, e seus cavaleiros leais.", at: 90.94, dur: 5.54, words: [0, 0.92, 1.12, 1.56, 1.82, 3.88, 4.04, 4.3, 4.86], ptSegs: [[1, 0, 0.48], [6, 0.92, 2.6], [4, 3.88, 5.54]] },
    ],
    [
      { en: "And the Furtive Pygmy, so easily forgotten.", pt: "E o Pigmeu Furtivo, tão facilmente esquecido.", at: 100.08, dur: 4.34, words: [0, 0.18, 0.54, 1.22, 2.58, 3.12, 3.7], ptSegs: [[4, 0, 1.72], [1, 2.58, 2.8], [2, 3.12, 4.34]] },
    ],
    [
      { en: "With the strength of Lords, they challenged the Dragons.", pt: "Com a força dos Lordes, eles desafiaram os Dragões.", at: 111.68, dur: 5.5, words: [0, 0.28, 0.5, 1.3, 1.58, 3.3, 3.62, 4.52, 4.66], ptSegs: [[5, 0, 2.4], [4, 3.3, 5.5]], beat: "war" },
      { en: "Gwyn's mighty bolts peeled apart their stone scales.", pt: "Os raios poderosos de Gwyn arrancaram suas escamas de pedra.", at: 121.14, dur: 5.04, words: [0, 0.88, 1.36, 2.4, 2.82, 3.64, 3.86, 4.3], ptSegs: [[5, 0, 1.94], [5, 2.4, 5.04]], beat: "bolts" },
      { en: "The Witches weaved great firestorms.", pt: "As Bruxas teceram grandes tempestades de fogo.", at: 127.96, dur: 3.3, words: [0, 0.22, 1.16, 1.82, 2.2], ptSegs: [[7, 0, 3.3]], beat: "firestorm" },
      { en: "Nito unleashed a miasma of death and disease.", pt: "Nito libertou um miasma de morte e doença.", at: 135.9, dur: 5.14, words: [0, 0.96, 1.74, 1.84, 2.74, 3.04, 3.88, 4.16], ptSegs: [[1, 0, 0.48], [5, 0.96, 3.42], [2, 3.88, 5.14]], beat: "miasma" },
      { en: "And Seath the Scaleless betrayed his own, and the Dragons were no more.", pt: "E Seath, o Sem-Escamas, traiu os seus, e os Dragões deixaram de existir.", at: 143.58, dur: 7.56, words: [0, 0.38, 1.02, 1.28, 2.38, 3, 3.22, 4.34, 4.52, 4.68, 5.76, 6.1, 6.46], ptSegs: [[4, 0, 2.1], [3, 2.38, 3.52], [6, 4.34, 7.56]], beat: "seath" },
    ],
    [
      { en: "Thus began the Age of Fire.", pt: "Assim começou a Era do Fogo.", at: 163.68, dur: 4.22, words: [0, 0.7, 1.94, 2.28, 3.14, 3.5], ptSegs: [[1, 0, 0.5], [1, 0.7, 1.44], [4, 1.94, 4.22]], beat: "age" },
      { en: "But soon the flames will fade", pt: "Mas logo as chamas se apagarão", at: 173.06, dur: 3.34, words: [0, 0.36, 1.24, 1.44, 2.28, 2.56], ptSegs: [[2, 0, 0.94], [4, 1.24, 3.34]], beat: "fade" },
      { en: "and only Dark will remain.", pt: "e restarão apenas as Trevas.", at: 177.22, dur: 2.62, words: [0, 0.24, 0.72, 1.72, 1.96], ptSegs: [[3, 0, 1.36], [2, 1.72, 2.62]] },
    ],
    [
      { en: "Even now there are only embers, and man sees not light, but only endless nights.", pt: "Agora restam apenas brasas, e o homem já não vê a luz, só noites sem fim.", at: 186.72, dur: 9.9, words: [0, 0.44, 1.52, 1.74, 1.96, 2.6, 5.32, 5.46, 5.94, 6.48, 6.8, 7.84, 8.04, 8.54, 9.24], ptSegs: [[1, 0, 0.96], [3, 1.52, 3.34], [8, 5.32, 7.34], [4, 7.84, 9.9]], beat: "embers" },
      { en: "And amongst the living are seen, carriers of the accursed Darksign.", pt: "E entre os vivos surgem os portadores da amaldiçoada Marca Sombria.", at: 200, dur: 8.46, words: [0, 0.16, 0.68, 0.86, 1.34, 1.64, 4.34, 5.64, 5.82, 6.02, 7.36], ptSegs: [[5, 0, 2.16], [2, 4.34, 5.26], [2, 5.64, 7.08], [2, 7.36, 8.46]], beat: "darksign" },
    ],
    [
      { en: "Yes, indeed. The Darksign brands the Undead. And in this land, the Undead are corralled and led to the north, where they are locked away, to await the end of the world...", pt: "Sim, de fato. A Marca Sombria marca os Mortos-Vivos. E nesta terra, os Mortos-Vivos são reunidos e levados ao norte, onde ficam trancados à espera do fim do mundo...", at: 226.9, dur: 30.98, words: [0, 0.64, 2.62, 2.8, 3.72, 4.42, 4.64, 11.14, 11.36, 11.48, 11.8, 16.14, 16.32, 17.2, 17.38, 18.3, 18.56, 18.92, 19.06, 19.24, 25.7, 25.94, 26.14, 26.46, 27.02, 28.46, 28.62, 29.32, 29.6, 30.06, 30.18, 30.32], ptSegs: [[3, 0, 1.48], [6, 2.62, 5.44], [3, 11.14, 12.4], [8, 16.14, 19.84], [3, 25.7, 27.54], [6, 28.46, 30.98]] },
    ],
  ] as IntroLine[][],
  fate: { en: "This is your fate.", pt: "Este é o seu destino.", at: 266.96, dur: 2.96, words: [0, 1.16, 1.46, 1.86], ptSegs: [[1, 0, 0.54], [4, 1.16, 2.96]] as [number, number, number][] },
  ui: {
    label: { pt: "Prólogo: a narração de Dark Souls", en: "Prologue: the Dark Souls narration" },
    soundOn: { pt: "Ouvir a narração", en: "Play the narration" },
    soundOff: { pt: "Silenciar a narração", en: "Mute the narration" },
    /** when the browser holds the voice until the visitor clicks, taps or presses a key */
    pressKey: { pt: "Pressione qualquer tecla", en: "Press any key" },
    pressTap: { pt: "Toque para começar", en: "Tap to begin" },
    skip: { pt: "Pular", en: "Skip" },
    replay: { pt: "Rever o prólogo", en: "Replay the prologue" },
    next: { pt: "Role para seguir", en: "Scroll to continue" },
  },
};
