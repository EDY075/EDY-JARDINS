import { build } from 'esbuild'

await build({
  entryPoints: ['fonte-3d/viewer.js'],
  format: 'iife',
  bundle: true,
  minify: true,
  outfile: 'maquete.js'
})
