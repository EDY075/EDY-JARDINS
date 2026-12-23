import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync, readdirSync, mkdirSync } from 'node:fs'
import { extname } from 'node:path'
import assert from 'node:assert/strict'

const base = process.env.TEST_URL
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' }
const server = createServer()
if (!base) {
  const files = new Set(readdirSync('dist', {recursive:true}).map(f => '/' + f.replaceAll('\\','/')))
  const policy = readFileSync('dist/_headers','utf8').match(/Content-Security-Policy: (.*)/)[1]
  server.on('request', (req, res) => {
    const file = req.url === '/' ? '/index.html' : req.url
    const mime = types[extname(file)]
    if (!files.has(file) || !mime) return res.writeHead(404).end()
    res.writeHead(200, { 'Content-Type': mime, 'Content-Security-Policy': policy })
    res.end(readFileSync('dist' + file))
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
}
const url = base || 'http://127.0.0.1:' + server.address().port + '/'
const browser = await chromium.launch({channel:'chrome', headless:true, args:['--enable-gpu']})
const failures = []
const axe = readFileSync('node_modules/axe-core/axe.min.js','utf8')
mkdirSync('test-results',{recursive:true})
async function verify(width,height,full) {
  const touch = width < 1000
  const page = await browser.newPage({ viewport:{width,height}, isMobile:touch, hasTouch:touch,
    deviceScaleFactor:touch?2:1, reducedMotion:touch?'reduce':'no-preference' })
  page.setDefaultTimeout(12000)
  page.on('pageerror', e => failures.push(e.message))
  page.on('console', msg => { if(msg.type()==='error') failures.push(msg.text().slice(0,240)) })
  page.on('response', r => { if(r.status()>=400) failures.push(r.status()+' '+r.url()) })
  await page.addInitScript({content:axe})
  await page.addInitScript(()=>{
    window.stats={cls:0}
    new PerformanceObserver(list=>{for(const e of list.getEntries()) if(!e.hadRecentInput)window.stats.cls+=e.value})
      .observe({type:'layout-shift',buffered:true})
    new PerformanceObserver(list=>{window.stats.lcp=list.getEntries().at(-1).startTime})
      .observe({type:'largest-contentful-paint',buffered:true})
  })
  const q = selector => page.locator(selector)
  const press = selector => touch?q(selector).tap():q(selector).click()
  const shot = label => page.screenshot({path:'test-results/'+width+'-'+label+'.jpg',quality:90})
  const response = await page.goto(url,{waitUntil:'domcontentloaded'})
  assert.equal(response.status(),200)
  if (!touch && await q('#opening').isVisible()) await press('#skip')
  await q('#opening').waitFor({state:'hidden'})
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForTimeout(350)
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  const stats = await page.evaluate(()=>{
    const requests=performance.getEntriesByType('resource')
    return {...window.stats,bytes:requests.reduce((acc,e)=>acc+e.encodedBodySize,0),
      deferred:requests.filter(e=>/mascaras-ceu|noite|maquete/.test(e.name)).map(e=>e.name)}
  })
  console.log(width,height,stats)
  assert.deepEqual(stats.deferred,[])
  await shot('fachada')
  if (full) {
    const issues = await page.evaluate(async()=>(await window.axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']}))
      .violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>n.target.join())]))
    console.log('axe',JSON.stringify(issues))
    if(issues.length)failures.push(JSON.stringify(issues))
  }
  if (touch && await q('#menuBtn').isVisible()){
    await press('#menuBtn')
    await press('#menu [data-close]')
  }
  if (!full) {await page.close();return}
  await press('#night')
  await page.waitForFunction(()=>document.querySelector('#filmNight').poster.endsWith('noite-estatico.webp'))
  await press('#night')
  await press('#pick')
  assert.equal(await q('#choices button').count(),18)
  await press('#choices [data-open="18"]')
  await page.waitForFunction(()=>!document.querySelector('#beginWalk').disabled)
  await shot('planta')
  await press('#beginWalk')
  await q('#world canvas').waitFor()
  await press('#jump')
  await press('#spaceList button:nth-child(5)')
  await q('#walkHours input').focus()
  await page.keyboard.press('Home')
  await page.waitForFunction(()=>window.EDYLight.hour===7)
  await page.waitForTimeout(650)
  await shot('piscina')
  await press('#seeRoom')
  assert.equal(await q('#sunHours input').inputValue(),'420')
  await q('#sunHours input').focus()
  await page.keyboard.press('End')
  await page.waitForFunction(()=>window.EDYLight.hour===19&&!document.querySelector('#skyPass').hidden)
  await page.evaluate(()=>document.querySelector('#photo').decode())
  await shot('noite')
  await press('#sunHours button')
  await q('#skyPass').waitFor({state:'hidden'})
  await press('#tour [data-close]')
  await press('#walk [data-close]')
  await press('#unit [data-close]')
  await press('#mapOpen')
  await press('#district [data-close]')
  await q('[data-visit]').first().evaluate(el=>el.click())
  await q('#day').fill('2099-06-30')
  const download = page.waitForEvent('download')
  await press('#visit form button')
  const event = await download
  assert.equal(event.suggestedFilename(),'edy-jardins-lembrete.ics')
  assert.match(readFileSync(await event.path(),'utf8'),/Nenhuma visita foi agendada/)
  await page.close()
}
try {
  for (const size of [[375,812,true],[768,1024,false],[1440,900,true]]) await verify(...size)
} finally {
  await browser.close()
  server.close()
  if(failures.length) console.error(failures)
}
assert.equal(failures.length,0)
