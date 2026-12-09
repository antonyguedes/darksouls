# /// script
# dependencies = ["playwright>=1.48"]
# ///
"""Play prologue passages with sound; per word, the audio time at which it lights up (first letter past 30%
opacity), against when it should start (src/intro.ts) and, in English, when the voice says it (start + 0.1 s;
the data was checked against a forced alignment of the same file).
usage: sync_test.py BASE_URL INTRO_TS"""
import json, re, sys, time
from playwright.sync_api import sync_playwright

base, intro_ts = sys.argv[1].rstrip("/"), sys.argv[2]
src = open(intro_ts).read()
rows = re.findall(r'at: ([\d.]+), dur: [\d.]+, words: (\[[^\]]*\]), ptSegs: (\[\[.*?\]\])', src)
expect = {"en": [], "pt": []}
for at, words, segs in rows:
    at = float(at)
    expect["en"].append([at + w for w in json.loads(words)])
    s = []
    for n, a, b in json.loads(segs):
        s += [at + a + (b - a) * j / n for j in range(int(n))]
    expect["pt"].append(s)

COLLECT = """(dur) => new Promise(res => {
  const i = document.querySelector('[data-intro]'), a = i.querySelector('[data-intro-audio]');
  const lines = [...i.querySelectorAll('.intro-line'), i.querySelector('.intro-fate-line')];
  const seen = new Map(), t0 = performance.now();
  function f() {
    lines.forEach((l, li) => l.querySelectorAll('.tale-w').forEach((w, wi) => {
      const key = li + ':' + wi;
      if (seen.has(key) || !w.firstElementChild) return;
      if (+getComputedStyle(w.firstElementChild).opacity > 0.3) seen.set(key, [li, wi, w.textContent, +a.currentTime.toFixed(3), a.paused]);
    }));
    if (performance.now() - t0 < dur * 1000) requestAnimationFrame(f); else res([...seen.values()]);
  }
  requestAnimationFrame(f);
})"""

def run_once(pg, lang, cue, dur):
    pg.goto(f"{base}{'/en/' if lang == 'en' else '/'}?intro={cue}", wait_until="networkidle"); time.sleep(2.5)
    # the voice is on by default (and autoplay is allowed by the launch flag): no click needed
    for _ in range(2):
        pg.evaluate("() => scrollTo({top: document.getElementById('prologo').getBoundingClientRect().top + scrollY, behavior: 'instant'})"); time.sleep(0.4)
    return pg.evaluate(COLLECT, dur)

def run(pg, lang, cue, dur, tries=3):
    try:
        return run_once(pg, lang, cue, dur)
    except Exception as e:  # the dev server may reload the page while it optimizes dependencies
        if tries <= 1:
            raise
        print("retry:", str(e)[:80], flush=True)
        return run(pg, lang, cue, dur, tries - 1)

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    for lang, cue, dur in (("en", 0, 22), ("en", 110, 44), ("en", 225, 46), ("pt", 225, 46)):
        got = run(pg, lang, cue, dur)
        diffs = []
        for li, wi, text, at, paused in got:
            ex = expect[lang][li]
            if paused or wi >= len(ex) or ex[wi] < cue + 1.5:
                continue  # fast-forwarded by the cue
            diffs.append((round(at - ex[wi], 3), text, round(ex[wi], 2)))
        d = [x[0] for x in diffs]
        worst = sorted(diffs, key=lambda x: -abs(x[0]))[:3]
        voice = f" · vs the voice {sum(d)/len(d) - 0.1:+.3f}s" if lang == "en" and d else ""
        print(f"{lang} from {cue:>3}s: {len(d)} words lit {sum(d)/max(1, len(d)):+.3f}s after their start (range {min(d):+.2f}…{max(d):+.2f}){voice} · worst {worst}", flush=True)
    b.close()
