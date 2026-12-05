---
kind: decision
captured: '2026-12-05T13:11:46+03:00'
by: cli
author: denmalbas007
---
Claude's decision 05.12: the FastWan 5B custom DMD/VAE path ran away on GPU memory (OOM at 122 GiB, vmmemWSL 92 GB) and likely crashed the host session at 07:46. Wan A14B at CFG 3.5 (107 s per clip, about 40% usable) and Kandinsky Lite (77 s, about 60% usable) are good enough; the guarded FastWan retry is parked until there is a reason to go faster. Lite takes realistic elements; Wan takes arcane, detailed explosions and toon timing.
