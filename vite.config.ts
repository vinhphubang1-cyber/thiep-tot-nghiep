import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CUSTOM_CONFIG_PATH = path.resolve(
  __dirname,
  'src/data/customInvitation.json',
)

/**
 * Local dev-only helper so the Host Studio (?host=1) Content Editor can persist
 * customized invitation text straight to src/data/customInvitation.json on disk.
 */
function hostConfigWriterPlugin(): Plugin {
  return {
    name: 'host-config-writer',
    configureServer(server) {
      server.middlewares.use('/__host/save-config', (req, res) => {
        if (req.method === 'DELETE') {
          try {
            fs.writeFileSync(CUSTOM_CONFIG_PATH, '{}\n', 'utf-8')
            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, savedToDisk: true }))
          } catch {
            res.statusCode = 500
            res.end(JSON.stringify({ ok: false }))
          }
          return
        }

        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ ok: false }))
          return
        }

        let body = ''
        req.on('data', (chunk: Buffer) => {
          body += chunk.toString('utf-8')
          if (body.length > 250_000) {
            req.destroy()
          }
        })
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body) as Record<string, unknown>
            fs.writeFileSync(
              CUSTOM_CONFIG_PATH,
              `${JSON.stringify(parsed, null, 2)}\n`,
              'utf-8',
            )
            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, savedToDisk: true }))
          } catch {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false }))
          }
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), hostConfigWriterPlugin()],
})
