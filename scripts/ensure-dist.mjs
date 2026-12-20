// wrangler dev serves static files from ./dist; make sure the folder exists before the first
// `vite build` so the API can start on a fresh checkout.
import fs from 'node:fs'
fs.mkdirSync('dist', { recursive: true })
