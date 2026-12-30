import { cpSync, copyFileSync, existsSync } from 'node:fs'
// Serve PDF.js resources from our own origin, including CJK maps and JPEG2000 decoders.
for (const dir of ['cmaps', 'wasm', 'standard_fonts', 'iccs'])
  cpSync('node_modules/pdfjs-dist/' + dir, 'dist/pdf-assets/' + dir, {
    recursive: true,
  })
for (const pkg of [
  'pdfjs-dist',
  'pdf-lib',
  'lucide',
  'fflate',
  '@fontsource-variable/dm-sans',
]) {
  for (const filename of ['LICENSE', 'LICENSE.md', 'LICENSE.txt']) {
    const path = 'node_modules/' + pkg + '/' + filename
    if (existsSync(path))
      copyFileSync(path, 'dist/' + pkg.split('/').pop() + '-license.txt')
  }
}
