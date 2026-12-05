---
kind: decision
captured: '2026-12-05T14:41:35+03:00'
by: cli
author: denmalbas007
---
Claude's decision 05.12: when a non-factory PR (for example #184 generated flipbooks) takes an effect id that a factory batch has claimed in its manifest, the batch keeps the id and the other effect moves to an unclaimed catalog-legal id. Case: environment_loop/brazier/toon stays b008's hand-authored brazier; the Kandinsky flipbook brazier moves in flipbooks-v2. Agents creating effects outside the factory must check factory/batches/*.yaml and the open batch worktrees first.
