---
kind: decision
captured: '2026-12-05T14:07:44+03:00'
by: cli
author: denmalbas007
refs:
- spec/src/publish.ts
- .gitignore
---
Решение Claude (05.12, flipbooks v2). Each texture used to sit in the repo 3 times: textures/ (source), runtimes/web/assets, Unity Resources. Now runtimes/web/assets/ (effect JSON + textures + meshes) is gitignored build output: written by fx:build, npm run fx:assets, the root npm install (postinstall) and the web package build/prepack, so the npm tarball and local file: installs still get it; fx:check skips it. The Unity copy under runtimes/unity/Runtime/Resources/TavleiFx stays committed with its .meta, because a git-URL UPM install (?path=runtimes/unity) takes the folder as it is in git and cannot run a build. Revisit when the package ships through OpenUPM from a built tarball: then the Unity copy can become build output too.
