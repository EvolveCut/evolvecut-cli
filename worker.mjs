import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { z } from 'zod'
import reference from './reference.generated.mjs'

const result = text => ({ content: [{ type: 'text', text }] })
const annotations = { readOnlyHint: true, destructiveHint: false, openWorldHint: false }

export default {
  async fetch(request) {
    const url = new URL(request.url)
    if (url.pathname === '/') return Response.json({ name: 'Code2Film', endpoint: '/mcp', repository: 'https://github.com/EvolveCut/evolvecut-cli' })
    if (url.pathname !== '/mcp') return new Response(null, { status: 404 })
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } })
    if (Number(request.headers.get('content-length')) > 32768) return new Response(null, { status: 413 })
    const server = new McpServer({ name: 'evolvecut-public', version: '0.1.0' })
    server.registerTool('scene_guide', { description: 'Get the public Code2Film scene authoring guide.', inputSchema: {}, annotations },
      () => result(reference.guide))
    server.registerTool('model_spec', { description: 'Get the .model language for building GLB props.', inputSchema: {}, annotations },
      () => result(reference.spec))
    server.registerTool('orbit_scene', {
      description: 'Generate complete HTML for a rotating 3D product shot. Returns source, not rendered media.',
      inputSchema: { title: z.string().max(100) }, annotations
    }, ({ title }) => result(reference.sample.replace('One orbit', () =>
      title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'))))
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
    await server.connect(transport)
    return transport.handleRequest(request)
  }
}
