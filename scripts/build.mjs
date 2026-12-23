import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { transform } from 'esbuild'
import './modelo.mjs'

const read = path => readFileSync(path, 'utf8')
const save = (path, data) => writeFileSync(path, data)
const publish = (path, data) => save('dist/' + path, data)
const stamped = (name, ext, data) => {
  const digest = createHash('sha256').update(data).digest('hex').slice(0, 12)
  const path = 'bundle/' + name + '.' + digest + '.' + ext
  publish(path, data)
  return path
}

// O pacote local incorpora as texturas para funcionar por file://.
const materials = Object.fromEntries(['timber', 'stone', 'fabric', 'solid'].map(k => [k, 'assets/texturas/' + k + '.webp']))
const media = {
  edyFachada: 'assets/texturas/abertura.webp',
  WedgeVista: 'assets/vista.webp',
  WedgeNoite: 'assets/vista-noite.webp',
  WedgeMaterials: materials
}
const encode = path => 'data:image/webp;base64,' + readFileSync(path).toString('base64')
for (const [script, key] of Object.entries({
  'torre-textura': 'edyFachada', passeio: 'WedgeVista', 'passeio-noite': 'WedgeNoite', materiais: 'WedgeMaterials'
})) {
  const data = key === 'WedgeMaterials'
    ? Object.fromEntries(Object.entries(materials).map(([k, path]) => [k, encode(path)]))
    : encode(media[key])
  save(script + '.js', 'window.' + key + '=' + JSON.stringify(data) + '\n')
}
execFileSync(process.execPath, ['fonte-3d/ceu.cjs'], { stdio: 'inherit' })

// Somente arquivos de execução e avisos de licença são publicados.
rmSync('dist', { recursive: true, force: true })
mkdirSync('dist/bundle', { recursive: true })
cpSync('assets', 'dist/assets', {
  recursive: true,
  filter: path => !path.endsWith('jardins-conceitual.svg')
})
cpSync('licencas', 'dist/licencas', { recursive: true })
const scripts = [], styles = []
let html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">\s*/g, (_, path) => { styles.push(read(path)); return '' })
  .replace(/<script src="([^"]+)" defer><\/script>\s*/g, (_, path) => { scripts.push(read(path)); return '' })
const EDYAssets = {}
for (const name of ['maquete', 'mascaras-ceu']) EDYAssets[name] = stamped(name, 'js', read(name + '.js'))
const js = 'Object.assign(window,' + JSON.stringify({ ...media, EDYAssets }) + ');\n' + scripts.join('\n;\n')
const app = await transform(js, { minify: true, format: 'iife', target: 'es2021' })
const css = await transform(styles.join('\n'), { loader: 'css', minify: true, target: ['safari16', 'chrome110', 'firefox115'] })
const styleURL = stamped('estilos', 'css', css.code.replaceAll('url(assets/', 'url(../assets/'))
const appURL = stamped('jardins', 'js', app.code)
const head = [
  '<link rel="preload" href="assets/manrope.woff2" as="font" type="font/woff2" crossorigin>',
  '<link rel="stylesheet" href="' + styleURL + '">',
  '<script src="' + appURL + '" defer></script>'
]
{
  const url = new URL(process.env.SITE_URL || JSON.parse(read('package.json')).homepage)
  if (url.protocol !== 'https:') throw Error('SITE_URL deve usar HTTPS')
  head.push('<link rel="canonical" href="' + url.origin + '/">',
    '<meta property="og:url" content="' + url.origin + '/">',
    '<meta property="og:image" content="' + url.origin + '/assets/torre.webp">')
}
publish('index.html', html.replace('</head>', head.join('\n') + '\n</head>'))
publish('_headers', read('scripts/headers.txt'))
publish('404.html', '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EDY JARDINS</title><body style="padding:10vw;background:#102222;color:#fff6df"><h1>EDY JARDINS</h1><p>Página não encontrada.</p><a href="/" style="color:inherit">Voltar à fachada</a></body></html>')
console.log('EDY JARDINS · arquivos de produção gerados em dist/')
