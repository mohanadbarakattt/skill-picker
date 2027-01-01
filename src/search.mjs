// A small keyword search (BM25). Free, offline, a few milliseconds.
const STOP = new Set(`a an and are as at be been but by can could did do does dont for from get give go had has have he her him his how i if in into is it its just know let like make makes me more my need no not now of ok on or our out please she so some than that the their them then there these they this to too up us use used user uses using very want was we were what when where which who why will with would yes you your yk bro also all any about should each every one thing things way`.split(' '))
// Words people type -> words that skills use.
const SAME = {
  site: 'website', webpage: 'website', homepage: 'landing', ppt: 'pptx', slides: 'pptx', slide: 'pptx', deck: 'pptx', presentation: 'pptx', powerpoint: 'pptx', excel: 'xlsx', spreadsheet: 'xlsx', word: 'docx',
  bug: 'debug', bugs: 'debug', broken: 'debug', crash: 'debug', crashes: 'debug', error: 'debug', errors: 'debug', clip: 'video', reel: 'video', reels: 'video', film: 'video', movie: 'video', animated: 'animation', animate: 'animation',
  slow: 'performance', speed: 'performance', faster: 'performance', fix: 'debug', crashing: 'debug', failing: 'debug', logo: 'brand', photo: 'image', photos: 'image', picture: 'image', agreement: 'contract',
  mail: 'email', emails: 'email', login: 'auth', signin: 'auth', signup: 'auth', chart: 'visualization', graph: 'visualization', charts: 'visualization', cv: 'resume', ads: 'ad', advert: 'ad', tests: 'test', testing: 'test', translate: 'translation', scrape: 'scraping', crawler: 'scraping', subtitles: 'caption', captions: 'caption', transcribe: 'speech', transcription: 'speech',
}
// The same for Arabic, without the "the" in front.
const ARABIC = { فيديو: 'video', فيديوهات: 'video', انيميشن: 'animation', رسوم: 'animation', كرتون: 'animation', موقع: 'website', صفحه: 'landing', عقد: 'contract', اتفاق: 'agreement', سريه: 'nda', بحث: 'research', ايميل: 'email', رساله: 'email', صوره: 'image', صور: 'image', خلفيه: 'background', شعار: 'brand', عرض: 'presentation', بوربوينت: 'presentation', اكسل: 'excel', جدول: 'excel', ملف: 'file', ترجمه: 'caption', صوت: 'speech', مشكله: 'debug', بطيء: 'performance', اعلان: 'ad', اعلانات: 'ad', تسويق: 'marketing', مبيعات: 'sales', سيره: 'resume', متجر: 'shopify', اختبار: 'test', بوت: 'bot' }
const english = w => { const x = w.replace(/[أإآ]/g, 'ا').replace(/ة$/, 'ه').replace(/ى$/, 'ي'); return ARABIC[x] ?? ARABIC[x.replace(/^(وال|بال|لل|ال|ل|ب|و)/, '')] }
const stem = w => w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, '').replace(/([bdgmnpt])\1$/, '$1') : w.length > 3 ? w.replace(/s$/, '') : w
export const words = text => (String(text).toLowerCase().normalize('NFKC').match(/[\p{L}\p{N}]+/gu) ?? [])
  .filter(w => w.length > 1 && !STOP.has(w)).flatMap(w => english(w) ? [w, ...words(english(w))] : SAME[w] && SAME[w] !== w ? [stem(w), stem(SAME[w])] : [stem(w)])

/** Counts words once per sheet, so that the hook only has to read the result. */
export function index(items) {
  const df = {}, docs = items.map(x => {
    const tf = {}; const put = (t, n) => { for (const w of words(t)) tf[w] = (tf[w] ?? 0) + n }
    put(x.name.replace(/[-_:/.]/g, ' '), 3); put(x.about, 1); put((x.tags ?? []).join(' '), 2)
    for (const w in tf) df[w] = (df[w] ?? 0) + 1
    return { tf, len: Object.values(tf).reduce((a, b) => a + b, 0) }
  })
  return { df, docs, mean: docs.reduce((a, d) => a + d.len, 0) / (docs.length || 1) }
}
/** Best matches first. "hit" is how many different words of the prompt an item has. */
export function search(sheet, prompt, n = 30) {
  const q = [...new Set(words(prompt))], { df, docs, mean } = sheet.index, N = docs.length
  return docs.map((d, i) => {
    let score = 0, hit = 0
    for (const w of q) { const f = Object.hasOwn(d.tf, w) ? d.tf[w] : 0; if (!f) continue; hit++; score += Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5)) * f * 2.2 / (f + 1.2 * (0.4 + 0.6 * d.len / mean)) }
    return { i, score, hit }
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, n)
}
