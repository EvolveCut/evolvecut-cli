import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
const read = file => readFileSync('node_modules/code2film/' + file, 'utf8')
const reference = {
  guide: read('SKILL.md'),
  sample: read('examples/orbit/scene.html'),
  spec: execFileSync(process.execPath, ['node_modules/code2film/bin/code2film.mjs', 'model', 'spec'], { encoding: 'utf8' })
}
writeFileSync('reference.generated.mjs', 'export default ' + JSON.stringify(reference))
