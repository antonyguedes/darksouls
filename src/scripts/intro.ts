/**
 * The prologue's clock. Stanzas, lines, the scene's moods and the burning last sentence are events on
 * one timeline; when the narration is playing, the timeline follows the audio so the writing stays on
 * the voice. Plays while the stage is on screen, pauses when it leaves (or with the pause button).
 *
 * The voice is on by default, but a browser only lets a page make sound once the visitor has pressed a key,
 * clicked or tapped on it. Whoever came in with a click ("Begin the journey", or anything before) hears it
 * at once; whoever only scrolled finds the opening held on a "press any key" card, and the tale starts,
 * voice and all, at their first key, click or tap. Muting it from there tells the tale in silence.
 */
const root = document.documentElement;
const host = document.querySelector<HTMLElement>("[data-intro]");

function hush(t: HTMLElement | null) {
  if (!t) return;
  t.classList.add("tale-reset");
  t.removeAttribute("data-in");
  void t.offsetWidth;
  t.classList.remove("tale-reset");
}
function tell(t: HTMLElement | null) {
  if (!t) return;
  hush(t);
  t.setAttribute("data-in", "");
}

if (host) {
  const el: HTMLElement = host;
  const still = root.dataset.qa === "1" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = el.querySelector<HTMLElement>(".intro-stage")!;
  const audio = el.querySelector<HTMLAudioElement>("[data-intro-audio]")!;
  const stanzas = [...el.querySelectorAll<HTMLElement>("[data-stanza]")];
  const lines = stanzas.map((s) => [...s.querySelectorAll<HTMLElement>(".intro-line")]);
  const fateLine = el.querySelector<HTMLElement>(".intro-fate-line")!;
  const soundBtn = el.querySelector<HTMLButtonElement>("[data-intro-sound]");
  const soundLabel = el.querySelector<HTMLElement>("[data-intro-sound-label]");
  const skipBtn = el.querySelector<HTMLButtonElement>("[data-intro-skip]");
  const replayBtn = el.querySelector<HTMLButtonElement>("[data-intro-replay]");

  const lead = Number(el.dataset.lead) || 0;
  const audioLength = Number(el.dataset.audioLength) || 0;
  const fateAt = (Number(el.dataset.fateAt) || 0) + lead;
  const num = (v: string | undefined) => Number(v) || 0;

  if (still) {
    // the whole narration, at rest
    stanzas.forEach((s) => s.setAttribute("data-on", ""));
    lines.flat().forEach((l) => l.setAttribute("data-in", ""));
    el.setAttribute("data-fate", "");
    fateLine.setAttribute("data-in", "");
    fateLine.classList.add("is-burning");
  } else {
    /* ---------- the timeline ---------- */
    type Ev = { t: number; run: () => void };
    const events: Ev[] = [];
    stanzas.forEach((s, i) => {
      const ls = lines[i];
      const first = num(ls[0].dataset.at) + lead;
      const lastEnd = Math.max(...ls.map((l) => num(l.dataset.end))) + lead;
      const next = i + 1 < stanzas.length ? num(lines[i + 1][0].dataset.at) + lead : fateAt;
      events.push({ t: first - 0.6, run: () => (s.removeAttribute("data-off"), s.setAttribute("data-on", "")) });
      ls.forEach((l) =>
        events.push({
          t: num(l.dataset.at) + lead,
          run: () => {
            tell(l);
            if (l.dataset.beat) el.dataset.beat = l.dataset.beat;
          },
        }),
      );
      events.push({ t: Math.min(lastEnd + 2.4, next - 1.0), run: () => s.setAttribute("data-off", "") });
    });
    const burn = num(fateLine.dataset.taleMs) / 1000;
    events.push({ t: fateAt - 4, run: () => el.setAttribute("data-fate", "") }); // the dark settles in the pause before the last words
    events.push({ t: fateAt, run: () => tell(fateLine) });
    events.push({ t: fateAt + burn, run: () => fateLine.classList.add("is-burning") });
    events.push({ t: fateAt + burn + 1.5, run: () => finish() });
    events.sort((a, b) => a.t - b.t);

    let t = 0;
    let ptr = 0;
    let last = 0;
    let state: "idle" | "playing" | "paused" | "ended" = "idle";
    let inView = false;
    let wantSound = true; // told with its voice, unless the visitor mutes it
    let awaiting = false; // the browser wants a key, a click or a tap before the voice may start
    let primed = false; // played once inside a gesture (Safari asks for that before it plays on its own)
    let warmed = false;
    let starting = false;
    let startedByGesture = false;
    let attempt = 0;

    const setState = (s: typeof state) => {
      state = s;
      el.dataset.state = s;
    };
    const voiceAt = () => t - lead;
    /** set by the fire transitions (scripts/burn.ts) while the stage is covered or burning away */
    const veiled = () => el.hasAttribute("data-veiled");
    const inVoice = () => voiceAt() >= 0 && voiceAt() < audioLength - 0.2;

    /** the opening waits on the "press any key" card while this is on */
    function setAwait(on: boolean) {
      if (on === awaiting) return;
      awaiting = on;
      el.toggleAttribute("data-await", on);
    }

    /** start fetching the voice, once: at the first scroll, key, click or tap */
    function warm() {
      if (warmed) return;
      warmed = true;
      audio.preload = "auto";
      if (audio.readyState === 0 && audio.paused) audio.load();
    }

    /** play the voice from where the words are; false when there is nothing to start */
    function startAudio(gesture = false) {
      if (!wantSound || state !== "playing" || !inVoice() || !audio.paused) return false;
      if (starting && (startedByGesture || !gesture)) return true;
      const id = ++attempt;
      starting = true;
      startedByGesture = gesture;
      warm();
      try {
        audio.currentTime = Math.max(0, voiceAt());
      } catch {
        /* not seekable yet: it starts from the top */
      }
      audio
        .play()
        .then(
          () => {
            if (id !== attempt) return;
            primed = true;
            setAwait(false);
          },
          (err: unknown) => {
            if (id !== attempt) return;
            const name = err instanceof DOMException ? err.name : "";
            if (name === "NotAllowedError") setAwait(true);
            else if (name !== "AbortError") {
              // nothing it can play: the tale goes on in silence
              wantSound = false;
              setAwait(false);
              paintSound();
            }
          },
        )
        .finally(() => {
          if (id === attempt) starting = false;
        });
      return true;
    }

    /** inside a gesture, with nothing to say yet: play the element once, muted, so it may speak later by itself */
    function prime() {
      if (primed || !wantSound || !audio.paused) return;
      primed = true;
      warm();
      audio.muted = true;
      audio.play().catch(() => {});
      audio.pause();
      audio.muted = false;
    }

    function tick(now: number) {
      if (state !== "playing") return;
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      if (!awaiting) {
        if (wantSound && !audio.paused && !audio.ended && inVoice()) t = audio.currentTime + lead;
        else t += dt;
        if (wantSound && audio.paused && inVoice()) startAudio();
        while (ptr < events.length && events[ptr].t <= t) events[ptr++].run();
      }
      if (state === "playing") requestAnimationFrame(tick);
    }

    // ?intro=SECONDS starts the narration further in (handy to review a passage)
    let cue = Number(new URLSearchParams(window.location.search).get("intro")) || 0;

    function play() {
      if (state === "playing" || state === "ended" || root.hasAttribute("data-paused") || veiled()) return;
      if (cue > 0) {
        t = cue;
        cue = 0;
        while (ptr < events.length && events[ptr].t <= t) events[ptr++].run();
        if (el.dataset.state === "ended") return; // the cue went past the end
      }
      setState("playing");
      last = performance.now();
      requestAnimationFrame(tick);
    }
    function pause() {
      if (state !== "playing") return;
      setState("paused");
      audio.pause();
    }
    function finish() {
      setState("ended"); // the closing music plays out by itself
      if (skipBtn) skipBtn.hidden = true;
      if (replayBtn) replayBtn.hidden = false;
    }
    function skip() {
      audio.pause();
      setAwait(false);
      ptr = events.length;
      t = fateAt + burn + 1.5;
      stanzas.forEach((s) => s.setAttribute("data-off", ""));
      el.dataset.beat = "darksign";
      el.setAttribute("data-fate", "");
      tell(fateLine);
      window.setTimeout(() => fateLine.classList.add("is-burning"), burn * 1000);
      finish();
    }
    function replay() {
      audio.pause();
      setAwait(false);
      t = 0;
      ptr = 0;
      stanzas.forEach((s) => (s.removeAttribute("data-on"), s.removeAttribute("data-off")));
      lines.flat().forEach(hush);
      hush(fateLine);
      fateLine.classList.remove("is-burning");
      el.removeAttribute("data-fate");
      el.dataset.beat = "fog";
      if (skipBtn) skipBtn.hidden = false;
      if (replayBtn) replayBtn.hidden = true;
      setState("idle");
      if (inView) play();
    }

    function paintSound() {
      if (!soundBtn) return;
      soundBtn.setAttribute("aria-pressed", String(wantSound));
      if (soundLabel) soundLabel.textContent = (wantSound ? soundBtn.dataset.off : soundBtn.dataset.on) ?? "";
    }
    /** from the sound button: a click, so the voice may start right here */
    function setSound(on: boolean) {
      wantSound = on;
      paintSound();
      if (!on) {
        audio.pause();
        setAwait(false); // the tale goes on in silence
      } else if (!startAudio(true)) prime();
    }

    soundBtn?.addEventListener("click", () => setSound(!wantSound));
    skipBtn?.addEventListener("click", skip);
    replayBtn?.addEventListener("click", replay);
    paintSound();

    /* ---------- the first key, click or tap: the voice starts now, or may start later by itself ---------- */
    const SCROLL_KEYS = new Set([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);
    const activation = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
    function onGesture(e: Event) {
      if (!wantSound) return;
      // moving the focus, leaving, a browser shortcut: not an answer to the card
      if (e instanceof KeyboardEvent && (e.key === "Tab" || e.key === "Escape" || e.ctrlKey || e.altKey || e.metaKey)) return;
      if (activation && !activation.isActive) return; // a scroll, a touch that was not a tap…
      if (e.target instanceof Element && e.target.closest(".intro-controls")) return; // its buttons speak for themselves
      if (awaiting && e instanceof KeyboardEvent && SCROLL_KEYS.has(e.key)) e.preventDefault(); // the key starts the tale instead of scrolling past it
      if (!startAudio(true)) prime();
    }
    for (const type of ["keydown", "pointerup", "touchend", "click"]) document.addEventListener(type, onGesture, true);
    window.addEventListener("scroll", warm, { passive: true, once: true });

    new IntersectionObserver(
      ([e]) => {
        inView = e.intersectionRatio >= 0.55;
        if (inView) play();
        else if (e.intersectionRatio < 0.3) pause();
      },
      { threshold: [0, 0.3, 0.55, 0.8, 1] },
    ).observe(stage);
    new MutationObserver(() => {
      if (veiled()) pause();
      else if (inView) play();
    }).observe(el, { attributes: true, attributeFilter: ["data-veiled"] });

    document.addEventListener("cu:motion", () => {
      if (root.hasAttribute("data-paused")) {
        pause();
        audio.pause(); // also the closing music, once the prologue has ended
      } else if (inView) play();
    });
  }
}
