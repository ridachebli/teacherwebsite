// Copies the backend's content JSON into the frontend's offline fallback.
// Usage (from frontend/): npm run sync-content [-- path/to/site-content.json]
import { copyFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const src = resolve(process.argv[2] ?? '../backend/database/content/site-content.json')
const dest = resolve('src/content/fallback.json')

if (!existsSync(src)) {
  console.error(`Not found: ${src}`)
  process.exit(1)
}
copyFileSync(src, dest)
console.log(`Copied ${src} -> ${dest}`)
