import { writeFileSync, readFileSync, mkdtempSync, rmSync, cpSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
const version = '0.1.0'
const name = 'evolvecut'
const url = 'https://mcp.evolvecut.app/mcp'
const repository = 'https://github.com/EvolveCut/evolvecut-cli'
const homepage = 'https://evolvecut.app'
const privacy = repository + '/blob/main/PRIVACY.md'
const description = 'Create Code2Film animation source, rotating 3D phone shots and GLB prop definitions.'
const base = { name, version, description, author: { name: 'EvolveCut' }, license: 'Apache-2.0', homepage, repository }
const remote = { type: 'streamable-http', url }
const schema = 'https://agent-plugins.org/schemas/1.0.0/'
function emit(path, value) {
  const data = JSON.stringify(value, null, 2) + '\n'
  if (process.argv.includes('--check')) {
    if (readFileSync(path, 'utf8') !== data) throw Error('Regenerate ' + path)
  } else writeFileSync(path, data)
}
emit('plugin.json', { $schema: schema + 'plugin.schema.json', ...base,
  extensions: { 'com.openai': { interface: { displayName: 'EvolveCut', shortDescription: description,
    developerName: 'EvolveCut', websiteURL: homepage, privacyPolicyURL: privacy, logo: './assets/icon.png', defaultPrompt: ['Create a rotating phone scene titled First Light.'] } } } })
const portable = { $schema: schema + 'mcp.schema.json', mcpServers: { evolvecut: remote } }
emit('mcp.json', portable)
emit('.mcp.json', { mcpServers: { evolvecut: { type: 'http', url } } })
emit('.claude-plugin/plugin.json', { ...base, privacyPolicyUrl: privacy, icon: './assets/icon.png' })
emit('.claude-plugin/marketplace.json', { name: 'evolvecut-plugins', owner: base.author, description, plugins: [{ name, source: './', description }] })
emit('.cursor-plugin/plugin.json', { ...base, mcpServers: './.mcp.json' })
emit('gemini-extension.json', { name, version, description, mcpServers: { evolvecut: { httpUrl: url } } })
emit('server.json', { $schema: 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json',
  name: 'io.github.EvolveCut/evolvecut-cli', title: 'EvolveCut', description, version,
  repository: { url: repository, source: 'github' }, remotes: [remote] })
if (process.argv.includes('--zip')) {
  // OpenAI requires per-server auth metadata outside the portable MCP schema.
  const dir = mkdtempSync(join(tmpdir(), 'evolvecut-plugin-'))
  try {
    const files = ['plugin.json', 'skills/code2film/SKILL.md', 'assets/icon.png', 'LICENSE']
    for (const file of files) cpSync(file, join(dir, file))
    const server = { ...remote, extensions: { 'com.openai': { auth: { type: 'none' } } } }
    writeFileSync(join(dir, 'mcp.json'), JSON.stringify({ ...portable, mcpServers: { evolvecut: server } }, null, 2))
    const archive = execFileSync('zip', ['-Xq', '-', ...files, 'mcp.json'], { cwd: dir })
    writeFileSync('evolvecut-plugin.zip', archive)
  } finally {
    rmSync(dir, { recursive: true })
  }
}
