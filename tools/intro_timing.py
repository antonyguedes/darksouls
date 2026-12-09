"""Build the prologue's stanza timing (src/intro.ts) from the forced alignment of the full recording.

Source time τ (~/Vídeos/videoplayback.mp3) → audio time a (public/media/intro/narration.*): the file starts at
τ=HEAD and the dead air [CUT_A, CUT_B) of the video's scene cut is removed (the ffmpeg edit is in the README).
`at` = when a line starts to burn, ANTICIPATION before its first word is heard; `words` = each English word's
start relative to `at`; `ptSegs` = the Portuguese words spread over the same spoken spans, split where the
narrator pauses (SEGS, line by line: English segment starts and Portuguese words per segment).

usage: python3 tools/intro_timing.py ALIGN.json src/intro.ts > block.txt
  ALIGN.json = tools/align.py run on the source cut to 4:50 (16 kHz mono); prints `stanzas: [...]` and `fate`,
  to paste over the same block of src/intro.ts.
"""
import json
import re
import sys

HEAD, CUT_A, CUT_B, ANTICIPATION, MAX_WORD = 1.88, 221.0, 226.5, 0.1, 1.0


def a_of(tau: float) -> float:
    assert not (CUT_A <= tau < CUT_B), tau
    return tau - HEAD if tau < CUT_A else tau - HEAD - (CUT_B - CUT_A)


A = json.load(open(sys.argv[1]))
src = open(sys.argv[2]).read()
lines = []
for m in re.finditer(r'\{\s*en: "([^"]+)",\s*pt: "([^"]+)",(.*?)\}(?=,|\s*\])', src, re.S):
    if m.group(1).startswith(("Prologue:", "Play the", "Mute", "Skip", "Replay", "Scroll")):
        continue
    beat = re.search(r'beat: "(\w+)"', m.group(3))
    lines.append({"en": m.group(1), "pt": m.group(2), "beat": beat.group(1) if beat else None})
assert len(lines) == 26, len(lines)

SEGS = [
    ([0], [4]), ([0, 4], [4, 3]), ([0, 5, 6], [5, 2, 3]), ([0], [5]), ([0, 3], [4, 3]),
    ([0, 1], [1, 2]), ([0, 1], [1, 2]), ([0], [3]), ([0, 1], [1, 2]),
    ([0, 1, 4, 6, 12], [1, 2, 2, 6, 3]), ([0, 1], [1, 4]), ([0, 4], [4, 5]), ([0, 1, 5], [1, 6, 4]), ([0, 4, 5], [4, 1, 2]),
    ([0, 5], [5, 4]), ([0, 3], [5, 5]), ([0], [7]), ([0, 1, 6], [1, 5, 2]), ([0, 4, 7], [4, 3, 6]),
    ([0, 1, 2], [1, 1, 4]), ([0, 2], [2, 4]), ([0, 3], [3, 2]),
    ([0, 2, 6, 11], [1, 3, 8, 4]), ([0, 6, 7, 10], [5, 2, 2, 2]),
    ([0, 2, 7, 11, 20, 25], [3, 6, 3, 8, 3, 6]),
    ([0, 1], [1, 4]),
]
STANZAS = [2, 3, 4, 1, 1, 1, 1, 1, 5, 3, 2, 1]


def r2(v):
    return round(v + 1e-9, 2)


k = 0
out = []
for li, line in enumerate(lines):
    ws = line["en"].split()
    al = A[k:k + len(ws)]
    k += len(ws)
    assert [x["w"] for x in al] == ws, (ws, [x["w"] for x in al])
    on = [a_of(x["s"]) for x in al]
    end = [a_of(min(x["e"], x["s"] + MAX_WORD)) for x in al]
    at = on[0] - ANTICIPATION
    starts, counts = SEGS[li]
    assert sum(counts) == len(line["pt"].split()) and len(starts) == len(counts) and starts[0] == 0, (li, line["pt"], counts)
    bounds = starts + [len(ws)]
    pt_segs = [[n, r2(on[bounds[j]] - ANTICIPATION - at), r2(end[bounds[j + 1] - 1] - at)] for j, n in enumerate(counts)]
    out.append({**line, "at": r2(at), "dur": r2(end[-1] - at), "words": [r2(o - on[0]) for o in on], "ptSegs": pt_segs})
assert k == len(A)


def num(v):
    return f"{v:g}"


def arr(v):
    return "[" + ", ".join(arr(x) if isinstance(x, list) else num(x) for x in v) + "]"


def fmt(d):
    beat = f', beat: "{d["beat"]}"' if d["beat"] else ""
    return f'{{ en: "{d["en"]}", pt: "{d["pt"]}", at: {num(d["at"])}, dur: {num(d["dur"])}, words: {arr(d["words"])}, ptSegs: {arr(d["ptSegs"])}{beat} }}'


body, i = [], 0
for n in STANZAS:
    body.append("    [\n" + "".join(f"      {fmt(d)},\n" for d in out[i:i + n]) + "    ],")
    i += n
fate = out[25]
print("  stanzas: [\n" + "\n".join(body) + "\n  ] as IntroLine[][],")
print(f'  fate: {{ en: "{fate["en"]}", pt: "{fate["pt"]}", at: {num(fate["at"])}, dur: {num(fate["dur"])}, words: {arr(fate["words"])}, ptSegs: {arr(fate["ptSegs"])} as [number, number, number][] }},')
