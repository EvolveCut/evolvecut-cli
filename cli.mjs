#!/usr/bin/env node
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const [command, ...args] = process.argv.slice(2)
const code = fileURLToPath(import.meta.resolve('code2film/bin/code2film.mjs'))
const engine = process.env.EVOLVECUT_ENGINE
if (command === 'mcp' || command === 'http') {
  const { start } = await import('./server.mjs')
  await start(code, engine, args[0], command === 'http')
} else if (!command || command === '--help') {
  console.log(`evolvecut code2film <preview|model|actions|check|render> ...
evolvecut mcp <workspace>       local MCP on stdio
evolvecut http                 loopback MCP for a secured HTTPS gateway
evolvecut <new|film|film-set|export|publish|...> ... requires EVOLVECUT_ENGINE`)
} else {
  const standalone = command === 'code2film'
  if (!standalone && !engine) throw Error('Set EVOLVECUT_ENGINE to the absolute path of the EvolveCut engine CLI')
  const argv = standalone ? [code, ...args] : [engine, command, ...args]
  const child = spawn(process.execPath, argv, { stdio: 'inherit' })
  child.on('exit', status => { process.exitCode = status ?? 1 })
}
