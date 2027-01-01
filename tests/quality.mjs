// Real prompts, real Haiku, your own sheet: node tests/quality.mjs
import { pick, skip } from '../src/pick.mjs'
import { config, load } from '../src/store.mjs'
const sheet = load('sheet.json'), c = config(), T = [ // [prompt, what must be among the picks ("" = nothing at all)]
  ['merge these three pdf files into one and add page numbers', /pdf/i], ['make me a powerpoint deck for investors about my company', /pptx|deck|presentation/i], ['the landing page should be cooler and more modern, redesign it', /landing|website|design|frontend/i],
  ['my login is broken, it says session expired after a minute', /clerk|debug/i], ['send a welcome email when someone buys the course, use resend', /resend/i], ['i want a video about the top trending ai repos with motion graphics', /remotion|motion|video|hyperframes/i],
  ['عايز اعمل فيديو انيميشن قصير عن تاريخ القهوة', /remotion|motion|video|manim|animation/i], ['find what people say about claude code on reddit this month', /last30days/i], ['add arabic subtitles to this recording offline', /whisper|caption|subtitle/i], ['scrape the prices of these 50 shops every day', /scrap|crawl|bright|nimble|price/i],
  ['why is the page on vercel so slow to load?', /vercel|perf|speed/i], 
  ['my app crashes every time i open the editor and i dont know why', /debug/i], ['اكتبلي عقد اتفاق سرية مع شريك جديد', /nda|legal|contract/i], ['review the contract this supplier sent me', /contract|agreement|legal|review/i], ['remove the background from 200 product photos for free', /rembg|photo|image|background/i],
  ['شكرا خلاص كده تمام', ''], ['yes commit it and open the pull request', ''], ['move the files from downloads to the project folder', ''], ['i need a logo idea and brand colors for my new brand', /brand|canvas|design|canva/i],
  ['change the button color to blue please', ''], ['ok so now everything works basically? what is still open', ''], ['rename this variable to total and run the tests', ''], ['what was that list then, where did you put it', ''], ['thanks, that was good work today my friend', ''],
]
let bad = 0; for (let i = 0; i < T.length; i += 4) for (const [p, want, r, ms] of await Promise.all(T.slice(i, i + 4).map(async ([p, want]) => { const t = Date.now(); return [p, want, await pick(p, { sheet, c, may: () => true }), Date.now() - t] }))) {
  const names = r.picks.map(i => sheet.items[i].name), good = want ? names.some(n => want.test(n)) : !names.length; if (!good) bad++; console.log(good ? 'ok  ' : 'MISS', `${r.how} ${ms}ms`.padEnd(15), p.slice(0, 48).padEnd(50), names.join(', ') || '-')
}
console.log(`${T.length - bad} of ${T.length}`)
