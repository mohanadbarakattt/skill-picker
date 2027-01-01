// Writes LIST.md from repos.json: every repo grouped by field, one line each, with stars and licence.
//   node src/list.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const FIELDS = [
  ['coding', 'Coding agents, skills and developer tools'],
  ['web-design', 'Web and design'],
  ['video-motion', 'Video and motion'],
  ['audio-speech', 'Audio and speech'],
  ['images', 'Images'],
  ['data', 'Data and databases'],
  ['scraping', 'Scraping'],
  ['automation', 'Automation'],
  ['testing', 'Testing'],
  ['security', 'Security (defensive)'],
  ['devops', 'DevOps'],
  ['documents', 'Documents and PDF'],
  ['writing', 'Writing'],
  ['marketing-seo', 'Marketing and SEO'],
  ['sales-crm', 'Sales and CRM'],
  ['support', 'Support'],
  ['finance', 'Finance and accounting'],
  ['legal', 'Legal'],
  ['research', 'Research and science'],
  ['education', 'Education'],
  ['games', 'Games'],
  ['mobile', 'Mobile'],
  ['desktop', 'Desktop'],
  ['productivity', 'Productivity'],
  ['ai-models', 'AI models and local inference'],
]

const repos = JSON.parse(readFileSync(join(root, 'repos.json'), 'utf8'))
const known = new Set(FIELDS.map(([k]) => k))
const unknown = repos.filter(r => !known.has(r.field)).map(r => r.name)
if (unknown.length) throw new Error(`repos with an unknown field: ${unknown.join(', ')}`)

const n = x => x.toLocaleString('en-US')
const line = r => `- [${r.name}](https://github.com/${r.name}) · ${n(r.stars)} stars · ${r.license} · ${r.about.replace(/\s+/g, ' ').trim()}`
const out = [
  '# Repo list',
  '',
  `${repos.length} repos in ${FIELDS.length} fields. Made by \`node src/list.mjs\` from \`repos.json\`; do not edit by hand.`,
  '',
  'Stars and licences are as GitHub showed them when the list was last refreshed with `node src/repos.mjs`. "see repo" means the licence is custom or not one GitHub names; read the repo.',
  '',
  ...FIELDS.flatMap(([key, title]) => {
    const rows = repos.filter(r => r.field === key).sort((a, b) => b.stars - a.stars)
    return rows.length ? [`## ${title} (${rows.length})`, '', ...rows.map(line), ''] : []
  }),
]
writeFileSync(join(root, 'LIST.md'), out.join('\n'))
console.log(`LIST.md: ${repos.length} repos`)
