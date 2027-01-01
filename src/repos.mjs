// Refreshes the facts in repos.json (description, stars, licence) from GitHub with the gh program. Names, fields and tags are kept by hand.
// Leaves out repos that are gone or archived, and prints the ones whose last push is older than 2 years, so that a person can look at them.
import { execFile } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { promisify } from 'node:util'
const run = promisify(execFile), file = new URL('../repos.json', import.meta.url), rows = JSON.parse(readFileSync(file, 'utf8')), out = []
const licence = d => d.license ? (d.license.spdx_id && d.license.spdx_id !== 'NOASSERTION' ? d.license.spdx_id : 'see repo') : 'none stated'
const stale = Date.now() - 2 * 365 * 864e5
for (let i = 0; i < rows.length; i += 8) out.push(...await Promise.all(rows.slice(i, i + 8).map(async r => {
  try {
    const d = JSON.parse((await run('gh', ['api', `repos/${r.name}`])).stdout)
    if (d.archived) { console.log('archived, left out:', r.name); return null }
    if (Date.parse(d.pushed_at) < stale) console.log('last push over 2 years ago:', d.full_name, d.pushed_at.slice(0, 10))
    return { name: d.full_name, field: r.field, about: (d.description ?? r.about ?? '').trim(), tags: r.tags, stars: d.stargazers_count, license: licence(d) }
  } catch { console.log('not found, left out:', r.name); return null }
})))
const kept = out.filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
writeFileSync(file, `[\n${kept.map(r => `  ${JSON.stringify(r)}`).join(',\n')}\n]\n`); console.log(kept.length, 'repos')
