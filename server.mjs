import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { z } from 'zod'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createServer } from 'node:http'
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const exec = promisify(execFile)
const name = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/)
const text = z.string().min(1).max(200000)
const clip = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/)
const frame = z.number().int().min(0).max(10000000)

function tools(code, engine, dir) {
  const server = new McpServer({ name: 'evolvecut', version: '0.1.0' })
  function tool(id, description, inputSchema, run, readOnlyHint = false) {
    server.registerTool(id, { description, inputSchema, annotations: { readOnlyHint } }, async input => ({
      content: [{ type: 'text', text: String(await run(input)) }]
    }))
  }
  async function invoke(bin, ...args) {
    const { stdout, stderr } = await exec(process.execPath, [bin, ...args], {
      cwd: dir, timeout: 600000, maxBuffer: 8388608
    })
    return stdout || stderr || 'OK'
  }
  const sample = path.resolve(path.dirname(code), '../examples/orbit/scene.html')
  tool('scene_guide', 'Read the Code2Film authoring guide.', {}, () =>
    readFileSync(path.resolve(path.dirname(code), '../SKILL.md'), 'utf8'), true)
  tool('model_spec', 'Read the procedural GLB modeling language.', {}, () => invoke(code, 'model', 'spec'), true)
  tool('orbit_scene', 'Return a complete animated 3D product scene with a custom title.', {
    title: z.string().max(100)
  }, ({ title }) => readFileSync(sample, 'utf8').replace('One orbit', () =>
    title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')), true)
  if (!dir) return server

  function file(stem, suffix = '', create = false) {
    const target = path.join(dir, stem + suffix)
    if (create) {
      if (existsSync(target)) throw Error('Choose a new name')
    } else if (realpathSync(target) !== target) throw Error('Symlinks are not supported')
    return target
  }
  function save(stem, suffix, source) {
    const out = file(stem, suffix, true)
    writeFileSync(out, source, { flag: 'wx' })
    return out
  }
  tool('create_scene', 'Save a new Code2Film HTML scene. Review code before execution.', { name, source: text },
    a => save(a.name, '.html', a.source))
  tool('create_model', 'Build a new GLB from a .model script.', { name, source: text },
    a => invoke(code, 'model', save(a.name, '.model', a.source), '-o', file(a.name, '.glb', true), '--json'))
  tool('check_scene', 'Execute a trusted scene in a browser and check frame determinism.', { name },
    a => invoke(code, 'check', file(a.name, '.html'), '--json'))
  tool('render_scene', 'Execute a trusted scene and render a new MP4.', { name, output: name },
    a => invoke(code, 'render', file(a.name, '.html'), '-o', file(a.output, '.mp4', true)))
  if (!engine) return server

  tool('new_project', 'Create a new EvolveCut project.', { project: name, aspect: z.enum(['16:9', '9:16']) },
    a => invoke(engine, 'new', file(a.project, '', true), '--aspect', a.aspect))
  tool('get_timeline', 'Inspect a project and its tracks.', { project: name },
    a => invoke(engine, 'film', file(a.project)), true)
  for (const op of ['split', 'trim', 'move']) {
    tool(op + '_clip', op + ' a timeline clip. For trim, frame is the new duration in frames.',
      { project: name, clip, frame }, a => invoke(engine, 'film-set', file(a.project),
        '--' + op, a.clip, op === 'trim' ? '--length' : '--at', String(a.frame)))
  }
  tool('export_project', 'Export a project into a new MP4.', { project: name, output: name },
    a => invoke(engine, 'export', file(a.project), '--to', file(a.output, '.mp4', true)))
  tool('prepare_publication', 'Save Instagram or X drafts for review in EvolveCut. Requires user confirmation there.', {
    video: name, platforms: z.array(z.enum(['instagram', 'x'])).min(1).max(2), caption: z.string().max(2200)
  }, async a => {
    const rows = JSON.parse(await invoke(engine, 'publish', 'draft', '--mp4', file(a.video, '.mp4'),
      '--platforms', a.platforms.join(','), '--text=' + a.caption))
    return JSON.stringify(rows.map(({ id, platform, state }) => ({ id, platform, state })))
  })
  return server
}

export async function start(code, engine, workspace, http) {
  if (!http) {
    if (!workspace) throw Error('Supply an existing trusted workspace directory')
    return tools(code, engine, realpathSync(workspace)).connect(new StdioServerTransport())
  }
  const secret = process.env.MCP_TOKEN
  if (!secret || secret.length < 32) throw Error('Set a random MCP_TOKEN of at least 32 characters')
  createServer(async (req, res) => {
    if (req.url !== '/mcp') return res.writeHead(404).end()
    if (req.headers.authorization !== 'Bearer ' + secret) return res.writeHead(401).end()
    if (req.method !== 'POST') return res.writeHead(405).end()
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
    const server = tools(code)
    res.on('close', () => void server.close())
    try {
      await server.connect(transport)
      await transport.handleRequest(req, res)
    } catch (err) {
      console.error(err.message)
      if (!res.headersSent) res.writeHead(500)
      res.end()
    }
  }).listen(Number(process.env.MCP_PORT || 18976), '127.0.0.1')
}
