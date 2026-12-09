# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["torch==2.5.1", "torchaudio==2.5.1", "numpy<2.3"]
# [[tool.uv.index]]
# name = "pytorch-cpu"
# url = "https://download.pytorch.org/whl/cpu"
# explicit = true
# [tool.uv.sources]
# torch = { index = "pytorch-cpu" }
# torchaudio = { index = "pytorch-cpu" }
# ///
"""CTC forced alignment of a known transcript to a recording (torchaudio MMS_FA, runs on the CPU).

The emissions are computed in overlapping 20 s chunks (the model cannot attend to minutes at once), stitched
into one matrix, and the whole transcript is aligned in a single pass. Accurate to a few hundredths of a second.

usage: uv run tools/align.py AUDIO_16K_MONO.wav TRANSCRIPT.txt OUT.json
  (ffmpeg -i narration.m4a -ac 1 -ar 16000 -c:a pcm_s16le audio.wav; TRANSCRIPT = one English line per row)
OUT: [{"w": word as written, "s": start s, "e": end s, "score": mean token probability}], in transcript order.
"""
import json
import re
import sys
import wave

import numpy as np
import torch
import torchaudio

wav, txt, out = sys.argv[1:4]
with wave.open(wav) as f:
    sr = f.getframerate()
    assert sr == 16000 and f.getnchannels() == 1, "expects 16 kHz mono"
    x = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float32) / 32768

bundle = torchaudio.pipelines.MMS_FA
model = bundle.get_model(with_star=False).eval()
dictionary = bundle.get_dict(star=None)

raw = open(txt).read().split()
norm = [re.sub(r"[^a-z']", "", w.lower().replace("’", "'")) for w in raw]
keep = [(r, w) for r, w in zip(raw, norm) if w]
tokens = [dictionary[c] for _, w in keep for c in w]

HOP = 320  # samples per emission frame (20 ms)
CH, PAD = 20 * sr, 3 * sr
nfr = len(x) // HOP
em = None
with torch.inference_mode():
    for s0 in range(0, len(x), CH):
        a, b = max(0, s0 - PAD), min(len(x), s0 + CH + PAD)
        e, _ = model(torch.from_numpy(x[a:b].copy())[None])
        e = torch.log_softmax(e, dim=-1)[0]
        if em is None:
            em = torch.zeros((nfr, e.shape[1]))
        lo, hi = s0 // HOP, min(nfr, (s0 + CH) // HOP)
        g0 = a // HOP
        i0, i1 = lo - g0, min(hi - g0, e.shape[0])
        em[lo : lo + (i1 - i0)] = e[i0:i1]

ali, scores = torchaudio.functional.forced_align(em[None], torch.tensor([tokens], dtype=torch.int32), blank=0)
spans = torchaudio.functional.merge_tokens(ali[0], scores[0].exp())
assert len(spans) == len(tokens), (len(spans), len(tokens))
res, k = [], 0
for r, w in keep:
    sp = spans[k : k + len(w)]
    k += len(w)
    res.append({"w": r, "s": round(sp[0].start * HOP / sr, 3), "e": round(sp[-1].end * HOP / sr, 3),
                "score": round(float(np.mean([s.score for s in sp])), 3)})
json.dump(res, open(out, "w"), indent=0)
print(" ".join(f"{d['w']}@{d['s']:.2f}" for d in res))
print("low-confidence words:", [(d["w"], d["s"], d["score"]) for d in res if d["score"] < 0.3])
