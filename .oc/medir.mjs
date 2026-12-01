// node .oc/medir.mjs <casos...>: runs web/scripts/medir-dom.mjs with BASE_URL/CDP_PORTA from .oc/ambiente.json,
// writing to .oc/medidas. For OpenCode, whose shell does not inherit env.
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
const amb = JSON.parse(fs.readFileSync('.oc/ambiente.json', 'utf8'))
const r = spawnSync(process.execPath, ['web/scripts/medir-dom.mjs', '.oc/medidas', ...process.argv.slice(2)], {
  stdio: 'inherit', env: { ...process.env, BASE_URL: amb.BASE_URL, CDP_PORTA: String(amb.CDP_PORTA) },
})
process.exit(r.status ?? 1)
