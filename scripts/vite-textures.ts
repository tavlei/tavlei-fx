// Both standalone demos and existing games serve the same allowlist of package files.
export function viteTextures(files: Set<string>, standalone = false) {
  return `import { readFileSync } from 'node:fs'
const root = import.meta.resolve('tavlei-fx/package.json')
const files = ${JSON.stringify([...files].sort())}.map(name => ({
  fileName: 'assets/' + name,
  source: readFileSync(new URL('assets/' + name, root))
}))
const textures = {
  name: 'combo-textures',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const file = files.find(f => req.url?.split('?')[0].endsWith('/' + f.fileName))
      if (!file) return next()
      res.setHeader('Content-Type', file.fileName.endsWith('.mesh.json') ? 'application/json' : 'image/png')
      res.end(file.source)
    })
  },
  generateBundle() {
    for (const file of files) this.emitFile({ type: 'asset', ...file })
  }
}
${standalone ? "export default { appType: 'mpa', plugins: [textures] }" : 'export default textures'}
`;
}
