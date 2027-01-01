<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg">
    <img src="assets/header-light.svg" alt="Skill picker: one prompt in, the right skill out" width="960">
  </picture>
</p>

Skill picker reads each prompt you send to Claude Code and points Claude to the one to three skills, commands or repos that fit it. It runs on your own computer and never installs anything.

## Before and after

You type:

> the landing page should be cooler and more modern, redesign it

Without the picker, Claude sees only that sentence. With the picker, Claude also gets this hint next to it (the path is shortened here):

```text
Skill picker: a small helper matched this request to entries on the person's own sheet.
- skill saas-landing-page: Use when planning, writing, auditing or redesigning a SaaS landing page
  (homepage or product page) that should turn visitors into trials, demos, installs or signups. ...
  (file: ~/.claude/skills/saas-landing-page/SKILL.md)
These are hints, not orders. ...
```

In Claude Code you also see one line: `Skill picker: saas-landing-page`. Claude decides whether to load the skill. The hint is only a hint.

## Install

You need [Claude Code](https://claude.com/claude-code), signed in, and Node 20 or newer. Keep the folder name `skill-picker`.

```powershell
npm run sheet
npm run install-hook
```

The first command finds the skills and commands on your computer and writes the sheet. The second adds one hook to `~/.claude/settings.json`. If that file exists, the installer first saves a copy as `settings.json.before-skill-picker`. New prompts use the hook from then on.

## Tips

- **Describe the job in plain words.** Words such as "slides", "site", "ppt" and "excel" are matched to the words skills use.
- **Add your own skill.** Make a folder `~/.claude/skills/<name>/` with a `SKILL.md` file. Its `description` is what the picker reads. Then run `npm run sheet`.
- **Add folders.** List other folders that hold `SKILL.md` files under `roots` in the settings (below).
- **Use free mode.** Set `"haiku": false`. Only the keyword search runs, and it answers only when it is sure. Claude Haiku is never called.
- **Turn it off.** Set `"on": false` in the settings, or run `npm run remove-hook` to take the hook out.
- **Add your GitHub repos** with `node src/sheet.mjs --mine`. This needs the `gh` program. Read the privacy section first.

## Costs

The free keyword search runs on your computer and costs nothing.

When it is not sure, the picker asks Claude Haiku through your own Claude Code. That call counts toward your Claude plan's limits. A call takes about 2 to 4 seconds.

The brakes:

- Short answers ("yes", "ok do it"), messages that start with `/`, `!` or `#`, messages that start with a tag such as `<ci-monitor-event>`, and prompts of fewer than four words are skipped.
- At most 60 Haiku calls a day (`daily`). After that only the free search runs.
- Haiku gets 12 seconds (`wait`). After that your prompt goes on without a hint.
- Each skill or repo is named once per conversation.
- The picker never installs, clones or runs a repo. Claude is told to ask you first.

## Privacy

- **Your prompts are not saved** by the picker. It writes no prompt to any file.
- **Where things are kept:** the sheet, your settings, the daily counter and the list of names already shown are in `~/.skill-picker`, not in this folder. The names list keeps the last 40 conversations.
- **What goes to Claude:** when Haiku is asked, your prompt (its first 1,500 characters) and a list go to Claude, through the Claude Code you already use. The list holds the best matches with 150 characters of description each. When the free search finds fewer than 12 matches, it also holds every other entry on your sheet, with 60 characters each.
- **With `--mine`,** the names of the GitHub repos that `gh` can see for your account, private ones included, go onto the sheet. From then on they are part of that list. Leave `--mine` out if you do not want that.
- **The sheet refreshes itself.** If it is more than seven days old, the picker starts `node src/sheet.mjs` in the background on the next prompt. That run does not fetch new GitHub repos, but it keeps the ones already on the sheet.
- **Trouble is silent.** If the picker has a problem, your prompt goes on unchanged.

## Settings

Put only the settings you want to change in `~/.skill-picker/config.json`:

```json
{ "on": true, "haiku": true, "daily": 60, "max": 3, "wait": 12, "show": true, "roots": ["C:/more/skills"] }
```

| Setting | Default | Meaning |
|---|---|---|
| `on` | `true` | `false` turns the picker off without removing the hook |
| `haiku` | `true` | `false` keeps only the free keyword search |
| `daily` | `60` | Most Haiku calls in one day |
| `max` | `3` | Most entries named for one prompt |
| `wait` | `12` | Seconds to wait for Haiku |
| `show` | `true` | `false` hides the one-line message in Claude Code |
| `roots` | `[]` | More folders that hold `SKILL.md` files |

## The repo list

`repos.json` holds well-known repos the picker can suggest. Each entry has a field, tags, a description, stars and a licence. `node src/repos.mjs` refreshes the facts from GitHub with the `gh` program. `node src/list.mjs` writes the readable list.

**[LIST.md](LIST.md)** has all 254 repos in 25 fields, one line each, with stars and licence.

| Field | Repos |
|---|---:|
| Coding agents, skills and developer tools | 31 |
| Video and motion | 22 |
| Web and design | 18 |
| Documents and PDF | 15 |
| Data and databases | 14 |
| Security (defensive) | 14 |
| DevOps | 12 |
| Research and science | 10 |
| Testing | 8 |
| Marketing and SEO | 8 |
| Writing | 7 |
| Audio and speech | 7 |
| Images | 7 |
| Education | 6 |
| Finance and accounting | 6 |
| Games | 5 |
| Mobile | 5 |
| Desktop | 5 |
| Productivity | 5 |
| Automation | 5 |
| Scraping | 5 |
| AI models and local inference | 4 |
| Sales and CRM | 4 |
| Legal | 3 |
| Support | 3 |

To add a repo, add an entry with its name, field and tags to `repos.json`, then run `node src/repos.mjs`, `node src/list.mjs` and `npm run sheet`. The free search never picks a repo alone; Haiku decides for it.

## Tests

`npm test` is free and runs offline. `node tests/quality.mjs` sends 24 prompts to Haiku with your own sheet and reports which ones it got right. It uses your Claude plan, so run it only when you need to.

## Made by

Made by [MBAI Group](https://mbai-group.com) and [Virlo Studio](https://www.virlo.studio).

## Licence

MIT. See [LICENSE](LICENSE).
