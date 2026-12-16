# EvolveCut CLI and MCP

Use [Code2Film](https://github.com/EvolveCut/code2film) from the terminal or an MCP client. Node 22.18+ and npm are required. The pinned public Code2Film dependency works without EvolveCut. Tested on macOS.

## EvolveCut plugin

Generate Code2Film source with the hosted connector. Try “Create a four-second rotating phone shot titled First Light.” The connector has three tools (scene_guide, model_spec and orbit_scene). Rendering, editing and publishing require separate local setup. [Privacy](PRIVACY.md)

Claude Code:

```
/plugin install evolvecut --marketplace EvolveCut/evolvecut-cli
```

Gemini CLI:

```sh
gemini extensions install https://github.com/EvolveCut/evolvecut-cli
```

For clients supporting remote Streamable HTTP MCP, connect to `https://mcp.evolvecut.app/mcp` without authentication. Use a distinct name for any local server.

For maintainers, run `node build-plugins.mjs --zip` to regenerate the manifests and OpenAI submission ZIP with its server auth metadata, or `node build-plugins.mjs --check` to verify the manifests. The Registry workflow is manually dispatched on main, independently of npm tags.

## Install and update

Install globally with `npm install -g @evolvecut/cli`. Run `evolvecut --help` or `evolvecut code2film model spec` from any directory. For MCP, create a workspace and run `evolvecut mcp /absolute/path/to/workspace`. Editor and social commands require the separate EvolveCut engine described below.

For a source checkout:

```sh
git clone https://github.com/EvolveCut/evolvecut-cli.git
cd evolvecut-cli
npm ci --ignore-scripts
mkdir -p "$HOME/VideoWorkspace"
node cli.mjs code2film model spec
node cli.mjs code2film check node_modules/code2film/examples/orbit/scene.html
node cli.mjs code2film render node_modules/code2film/examples/orbit/scene.html -o orbit.mp4
```

Check/render require Chrome, Chromium or Edge. Rendering also needs ffmpeg. Update with
`git pull --ff-only && npm ci --ignore-scripts` and restart the MCP client.
The CLI pins Code2Film by npm version and integrity hash.

## Local MCP

From the checkout, use the command for your client.

```sh
claude mcp add --scope user evolvecut -- node "$PWD/cli.mjs" mcp "$HOME/VideoWorkspace"
codex mcp add evolvecut -- node "$PWD/cli.mjs" mcp "$HOME/VideoWorkspace"
gemini mcp add --scope user evolvecut node "$PWD/cli.mjs" mcp "$HOME/VideoWorkspace"
```

Claude Desktop and Gemini CLI also accept a server entry in their JSON settings.
Merge it into your existing mcpServers. Replace the example absolute paths.

```json
{
  "mcpServers": {
    "evolvecut": {
      "command": "node",
      "args": ["/path/to/evolvecut-cli/cli.mjs", "mcp", "/path/to/VideoWorkspace"]
    }
  }
}
```

Ask your agent to call orbit_scene with a title, save the result with create_scene,
check_scene, then render_scene. Use model_spec and create_model for GLB props.
Names are simple stems without file extensions. Use only trusted projects and
review generated code before running it. Scenes execute JavaScript. The workspace
is a working directory, not an OS sandbox. Keep tool confirmations enabled.

### Optional editor integration

Set EVOLVECUT_ENGINE in the **server environment** to the absolute path of
the compatible EvolveCut engine CLI (.mjs). This separate engine is private
and is not bundled. Restart the client to discover new_project, get_timeline,
split_clip, trim_clip, move_clip, export_project and prepare_publication.
Editing modifies projects in place. With a compatible engine, prepare_publication copies the MP4 into the local
queue as one draft per platform. Refresh Publish in EvolveCut, review the
video, account and caption, choose a time and confirm each destination.
No social token or confirmation capability is exposed by the MCP server.

Run `node cli.mjs publish login instagram` or `node cli.mjs publish login x`
with your own developer app settings. Instagram needs IG_CLIENT_ID,
IG_CLIENT_SECRET and IG_REDIRECT_URI. X uses a public client with X_CLIENT_ID
and X_REDIRECT_URI. Register an HTTPS callback you control, then paste the
full redirected URL into the waiting terminal. Run `node cli.mjs publish accounts`
to check identities and `node cli.mjs publish work` to dispatch approved jobs.
Keep the worker running and the Mac awake. Overdue jobs run on restart.

With the variable set in your terminal, the CLI also forwards commands to the
engine. Run `node cli.mjs film /path/to/project` or `node cli.mjs publish list`.
Only use publish send or schedule after confirming the account and media.
Social provider credentials stay with the engine.

## Hosted public tools

Streamable HTTP endpoint for ChatGPT custom apps and Claude remote connectors:

```text
https://mcp.evolvecut.app/mcp
```

Choose **no authentication** where supported. This stateless endpoint only exposes
scene_guide, model_spec and orbit_scene. Ask for an orbit scene titled "Demo".
Use public titles only. No account or workspace access is required. A plain
browser GET on /mcp returns 405 by design. Use an MCP client.

For the Grok Responses API, include this in the request:

```json
{
  "tools": [{
    "type": "mcp",
    "server_label": "evolvecut",
    "server_url": "https://mcp.evolvecut.app/mcp"
  }]
}
```

To host your own public copy, use Wrangler 4 with wrangler.jsonc under your
own Worker name. Remove the routes entry or replace it with your own custom domain. The build embeds public sample code and docs only.

## Self-hosted bearer-protected origin

```sh
export MCP_TOKEN="$(openssl rand -hex 32)"
node cli.mjs http
```

This starts a stateless Streamable HTTP endpoint on 127.0.0.1:18976/mcp
(change MCP_PORT if needed). It accepts POST with Authorization: Bearer
and the random token. Only scene_guide, orbit_scene and model_spec are
available. No workspace, editor, publishing credentials or shell tools are exposed.

This is a **local origin**, not a hosted service. Put it behind an authenticated
HTTPS gateway with request limits. Keep the upstream bearer secret at the gateway.
For ChatGPT custom apps and Claude remote connectors configure OAuth at the gateway,
register its HTTPS /mcp URL and complete sign-in. For the Grok Responses API use
a tool with type mcp, server_label evolvecut and server_url set to that HTTPS URL,
with user authorization. Do not put tokens in URLs, prompts or source control.

- [ChatGPT custom MCP](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)
- [Claude connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)
- [Gemini CLI](https://geminicli.com/docs/tools/mcp-server/)
- [Grok remote tools](https://docs.grok.com/developers/tools/remote-mcp)

Apache-2.0. Third-party dependencies and sample data retain their respective terms.
