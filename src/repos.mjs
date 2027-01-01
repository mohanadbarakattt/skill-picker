// Refreshes the facts in repos.json (description, stars) from GitHub with the gh program. Names and tags are kept by hand.
import { execFile } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { promisify } from 'node:util'
const run = promisify(execFile), file = new URL('../repos.json', import.meta.url), rows = JSON.parse(readFileSync(file, 'utf8')), out = []
for (let i = 0; i < rows.length; i += 8) out.push(...await Promise.all(rows.slice(i, i + 8).map(async r => {
  try { const d = JSON.parse((await run('gh', ['api', `repos/${r.name}`])).stdout); if (d.archived) { console.log('archived, left out:', r.name); return null } return { name: d.full_name, about: (d.description ?? r.about ?? '').trim(), tags: r.tags, stars: d.stargazers_count } } catch { console.log('not found, left out:', r.name); return null }
})))
writeFileSync(file, `[\n${out.filter(Boolean).sort((a, b) => a.name.localeCompare(b.name)).map(r => `  ${JSON.stringify(r)}`).join(',\n')}\n]\n`); console.log(out.filter(Boolean).length, 'repos')
