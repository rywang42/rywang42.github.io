// Bundles img-auto-parallax (pinned in package.json) into static ES modules
// that GitHub Pages can serve as-is. Run: npm ci && npm run build
import { build } from 'esbuild'
import { copyFile as cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const outdir = join(here, '../../assets/js/vendor/img-auto-parallax')
const pkg = JSON.parse(await readFile(join(here, 'node_modules/img-auto-parallax/package.json'), 'utf8'))

await rm(outdir, { recursive: true, force: true })
await mkdir(outdir, { recursive: true })

const stubOnnx = {
  name: 'stub-onnxruntime',
  setup(b) {
    b.onResolve({ filter: /^onnxruntime-web(\/.*)?$/ }, () => ({ path: join(here, 'onnx-stub.mjs') }))
  },
}

const result = await build({
  entryPoints: { 'img-auto-parallax': join(here, 'entry.mjs') },
  bundle: true,
  splitting: true,
  format: 'esm',
  platform: 'browser',
  target: ['es2022'],
  minify: true,
  legalComments: 'eof',
  outdir,
  chunkNames: 'chunks/[name]-[hash]',
  plugins: [stubOnnx],
  metafile: true,
  banner: { js: `/*! img-auto-parallax ${pkg.version} (MIT, Anthony Fu) bundled for rywang42.github.io; ONNX Runtime stubbed out */` },
  logLevel: 'info',
})

await cp(join(here, 'node_modules/img-auto-parallax/LICENSE.md'), join(outdir, 'LICENSE-img-auto-parallax.md'))
await cp(join(here, 'node_modules/vgpu/LICENSE'), join(outdir, 'LICENSE-vgpu')).catch(() => {})
await writeFile(join(outdir, 'VERSION'), `img-auto-parallax@${pkg.version}\n`)
const inputs = Object.keys(result.metafile.inputs).filter(p => p.includes('node_modules')).map(p => p.split('node_modules/').pop().split('/').slice(0, p.includes('/@') ? 2 : 1).join('/'))
console.log('bundled packages:', [...new Set(inputs)].join(', '))
