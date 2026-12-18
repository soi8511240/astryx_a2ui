// Writes the Astryx A2UI catalog as a JSON Schema document for the agent side.
// Usage: npm run catalog:export
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createServer } from 'vite'

const out = resolve(import.meta.dirname, '../catalog/astryx.catalog.json')

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
try {
  const { astryxCatalog } = await server.ssrLoadModule('/src/a2ui/astryxCatalog.tsx')
  const doc = astryxCatalog.toJson()
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, JSON.stringify(doc, null, 2) + '\n')
  const names = Object.keys(doc.components ?? {})
  console.log(`Wrote ${out}\n  catalogId: ${doc.catalogId}\n  components (${names.length}): ${names.join(', ')}`)
} finally {
  await server.close()
}
