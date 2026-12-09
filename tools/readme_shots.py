# /// script
# dependencies = ["playwright>=1.48", "pillow>=10"]
# ///
"""The READMEs' captures of the running site (docs/readme/): the cover burning into the prologue (animated),
the prologue's Darksign, a scene, the final choice, the credits' names in flames (animated) and three phone
screens, from the English site (/en/, files ending in -en, for README.md) and the Portuguese one (/, plain
names, for README.ptbr.md). Needs the dev server (pnpm dev).
usage: uv run tools/readme_shots.py [BASE_URL] [en|pt] [JOB…]   (default http://127.0.0.1:4322/darksouls, both
languages; jobs: transicao marca cena final creditos celular, all when none is given)"""
import io
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "readme"
BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4322/darksouls").rstrip("/")
DESK = {"width": 1440, "height": 900}
PHONE = {"width": 390, "height": 844}

LANG = "pt"


def page_path(p: str) -> str:
    """the same page in the language being captured: / is Portuguese, /en/ English"""
    return "/en" + p if LANG == "en" else p


def named(name: str) -> str:
    """English captures end in -en (README.md); Portuguese ones keep the plain name (README.ptbr.md)"""
    stem, _, ext = name.rpartition(".")
    return f"{stem}-en.{ext}" if LANG == "en" else name


TOP_OF = "(sel) => document.querySelector(sel).getBoundingClientRect().top + scrollY"
JUMP = "(y) => scrollTo({top: y, behavior: 'instant'})"


def still(png: bytes, name: str, width: int | None = None, quality: int = 82):
    name = named(name)
    im = Image.open(io.BytesIO(png)).convert("RGB")
    if width and im.width != width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(OUT / name, "WEBP", quality=quality, method=6)
    print(f"{name:20s} {im.width}×{im.height} {(OUT / name).stat().st_size / 1024:7.0f} KB")


def animate(frames: list[bytes], name: str, fps: float, width: int, quality: int = 60):
    name = named(name)
    tmp = Path(tempfile.mkdtemp())
    for i, f in enumerate(frames):
        (tmp / f"f{i:04d}.png").write_bytes(f)
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(fps), "-i", str(tmp / "f%04d.png"),
         "-vf", f"scale={width}:-2:flags=lanczos", "-c:v", "libwebp_anim", "-lossless", "0", "-q:v", str(quality),
         "-compression_level", "6", "-loop", "0", str(OUT / name)],
        check=True,
    )
    shutil.rmtree(tmp)
    print(f"{name:20s} {len(frames)} frames @ {fps} fps {(OUT / name).stat().st_size / 1024:7.0f} KB")


def open_page(browser, viewport, scale=1, touch=False, path="/"):
    ctx = browser.new_context(viewport=viewport, device_scale_factor=scale, is_mobile=touch, has_touch=touch)
    pg = ctx.new_page()
    for _ in range(3):  # the dev server may reload once while it optimises its dependencies
        try:
            pg.goto(BASE + page_path(path), wait_until="networkidle")
            time.sleep(2.5)
            pg.evaluate("() => 1")
            break
        except Exception:
            time.sleep(1)
    return ctx, pg


def to_prologue(pg):
    for _ in range(2):
        pg.evaluate(JUMP, pg.evaluate(TOP_OF, "[data-chapter-mark]") + 20)
        time.sleep(0.5)


def cover_burning(browser):
    """the cover burns from the bottom up and opens onto the forest, where the first stanza is written"""
    ctx, pg = open_page(browser, {"width": 1280, "height": 720})
    time.sleep(2)
    a = pg.evaluate("() => innerHeight * 0.03")
    b = pg.evaluate(TOP_OF, "[data-chapter-mark]") + 4
    shot = lambda: pg.screenshot(type="jpeg", quality=92)
    frames, durations = [shot()], [1100]
    n = 42
    for i in range(n + 1):  # the burn follows the scroll: one frame per step, at an even pace
        q = i / n
        q = q * q * (3 - 2 * q)  # ease in and out
        pg.evaluate(JUMP, a + (b - a) * q)
        pg.wait_for_timeout(60)
        frames.append(shot())
        durations.append(70)
    # the narration begins. Screenshots are slow here, so the page runs at half speed (voice clock and CSS
    # animations alike) and each frame keeps its real spacing, played back 1.6× faster than life.
    slow = 0.5
    cdp = ctx.new_cdp_session(pg)
    cdp.send("Animation.enable")
    cdp.send("Animation.setPlaybackRate", {"playbackRate": slow})
    pg.evaluate(f"() => document.querySelector('[data-intro-audio]').playbackRate = {slow}")
    voice = "() => document.querySelector('[data-intro-audio]').currentTime"
    last = time.time()
    while pg.evaluate(voice) < 11.4:  # until the first stanza is told, before it fades
        frames.append(shot())
        now = time.time()
        durations.append(round((now - last) * 1000 * slow / 1.6))
        last = now
    durations[-1] = 1800  # hold on the stanza
    # about 16 frames a second is plenty: a frame shorter than that absorbs the next one
    kept, spans = [], []
    for f, d in zip(frames, durations):
        if spans and spans[-1] < 62:
            spans[-1] += d
            continue
        kept.append(f)
        spans.append(d)
    frames, durations = kept, spans
    ims = [Image.open(io.BytesIO(f)).convert("RGB").resize((960, 540), Image.LANCZOS) for f in frames]
    name = named("transicao.webp")
    ims[0].save(OUT / name, "WEBP", save_all=True, append_images=ims[1:], duration=durations, loop=0, quality=58, method=6)
    print(f"{name:20s} {len(ims)} frames, {sum(durations) / 1000:.1f} s {(OUT / name).stat().st_size / 1024:7.0f} KB")
    ctx.close()


def prologue(browser, cue: float, waits: list[float], name: str):
    ctx, pg = open_page(browser, DESK, path=f"/?intro={cue}")
    to_prologue(pg)
    shots = []
    t0 = time.time()
    for w in waits:
        time.sleep(max(0, w - (time.time() - t0)))
        shots.append(pg.screenshot())
    for i, s in enumerate(shots):
        still(s, name.replace(".webp", f"-{i}.webp") if len(shots) > 1 else name, 1440)
    ctx.close()


def scene(browser, sid: str, name: str, after: float = 4.0):
    ctx, pg = open_page(browser, DESK)
    y = pg.evaluate(TOP_OF, f"#{sid}")
    for _ in range(3):
        pg.evaluate(JUMP, y + 20)
        time.sleep(0.8)
    time.sleep(after)
    still(pg.screenshot(), name, 1440)
    ctx.close()


def finale(browser):
    ctx, pg = open_page(browser, DESK)
    for _ in range(3):
        pg.evaluate(JUMP, pg.evaluate(TOP_OF, "[data-finale] .container-cine"))
        time.sleep(0.8)
    time.sleep(2.5)
    pg.click('[data-choice="fire"]')
    time.sleep(3.5)
    pg.evaluate(JUMP, pg.evaluate(TOP_OF, "[data-finale] .container-cine"))
    time.sleep(1)
    still(pg.screenshot(), "final.webp", 1440)
    ctx.close()


def credits_on_fire(browser):
    ctx, pg = open_page(browser, DESK, scale=2)
    for _ in range(2):
        pg.evaluate("() => scrollTo({top: document.documentElement.scrollHeight, behavior: 'instant'})")
        time.sleep(1.2)
    # every name with its flames' room, and the labels under them
    box = pg.evaluate("""() => { const rs = [...document.querySelectorAll('[data-fire-name]')].flatMap(n => [n.getBoundingClientRect(), n.closest('div').querySelector('dt').getBoundingClientRect()]);
      const x = Math.min(...rs.map(r => r.left)), y = Math.min(...rs.map(r => r.top));
      return { x, y, w: Math.max(...rs.map(r => r.right)) - x, h: Math.max(...rs.map(r => r.bottom)) - y }; }""")
    clip = {"x": box["x"] - 34, "y": box["y"] - 26, "width": box["w"] + 68, "height": box["h"] + 34}
    frames = []
    for _ in range(48):
        frames.append(pg.screenshot(clip=clip))
        pg.wait_for_timeout(45)
    animate(frames, "creditos.webp", 16, round(clip["width"] * 2), quality=70)
    ctx.close()


def phones(browser):
    shots = []
    ctx, pg = open_page(browser, PHONE, scale=2, touch=True)
    time.sleep(1.5)
    shots.append(pg.screenshot())
    ctx.close()
    # the prologue, once its first stanza is told
    ctx, pg = open_page(browser, PHONE, scale=2, touch=True)
    to_prologue(pg)
    time.sleep(10.6)
    shots.append(pg.screenshot())
    ctx.close()
    ctx, pg = open_page(browser, PHONE, scale=2, touch=True)
    y = pg.evaluate(TOP_OF, "#fase-02")
    for _ in range(3):
        pg.evaluate(JUMP, y + 40)
        time.sleep(0.8)
    time.sleep(4)
    shots.append(pg.screenshot())
    ctx.close()

    # three screens on a dark card
    w, gap, pad, r = 300, 30, 40, 30
    ims = [Image.open(io.BytesIO(s)).convert("RGB") for s in shots]
    ims = [im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) for im in ims]
    h = ims[0].height
    card = Image.new("RGB", (pad * 2 + w * 3 + gap * 2, pad * 2 + h), (12, 9, 10))
    for i, im in enumerate(ims):
        mask = Image.new("L", im.size, 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
        x = pad + i * (w + gap)
        ImageDraw.Draw(card).rounded_rectangle((x - 2, pad - 2, x + w + 1, pad + h + 1), r + 2, outline=(58, 46, 40), width=2)
        card.paste(im, (x, pad), mask)
    out = io.BytesIO()
    card.save(out, "PNG")
    still(out.getvalue(), "celular.webp", quality=84)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    langs = [a for a in sys.argv[2:] if a in ("en", "pt")] or ["en", "pt"]
    only = {a for a in sys.argv[2:] if a not in ("en", "pt")}
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", args=["--autoplay-policy=no-user-gesture-required"])
        jobs = {
            "transicao": lambda: cover_burning(browser),
            "marca": lambda: prologue(browser, 199.3, [9.5], "marca-sombria.webp"),
            "cena": lambda: scene(browser, "fase-02", "cena.webp"),
            "final": lambda: finale(browser),
            "creditos": lambda: credits_on_fire(browser),
            "celular": lambda: phones(browser),
        }
        for LANG in langs:
            for key, job in jobs.items():
                if not only or key in only:
                    job()
        browser.close()
