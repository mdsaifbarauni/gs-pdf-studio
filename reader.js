import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import pdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker
export async function open(file) {
  const base = new URL(
    import.meta.env.DEV ? '/node_modules/pdfjs-dist/' : '/pdf-assets/',
    location.href,
  ).href
  const task = pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    isEvalSupported: false,
    cMapUrl: base + 'cmaps/',
    cMapPacked: true,
    standardFontDataUrl: base + 'standard_fonts/',
    wasmUrl: base + 'wasm/',
    iccUrl: base + 'iccs/',
    maxImageSize: 48000000,
    enableXfa: false,
    stopAtErrors: true,
  })
  try {
    const pdf = await task.promise
    if (!pdf.numPages) throw Error()
    return pdf
  } catch (err) {
    await task.destroy().catch(() => {})
    throw Error(
      err.name === 'PasswordException'
        ? 'This PDF is locked. Choose an unlocked copy.'
        : 'Cannot read this PDF. Choose a valid, undamaged file.',
    )
  }
}
export async function render(pdf, index, scale = 1, max = 4800) {
  const page = await pdf.getPage(index + 1)
  const box = page.getViewport({ scale: 1 })
  const zoom = Math.min(
    scale,
    max / Math.max(box.width, box.height),
    Math.sqrt(14000000 / (box.width * box.height)),
  )
  const viewport = page.getViewport({ scale: zoom })
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(viewport.width))
  canvas.height = Math.max(1, Math.ceil(viewport.height))
  try {
    await page.render({
      canvas,
      canvasContext: canvas.getContext('2d'),
      viewport,
      background: '#ffffff',
    }).promise
    return { canvas, box }
  } finally {
    page.cleanup()
  }
}
export async function thumb(pdf, index = 0) {
  const { canvas } = await render(pdf, index, 1, 190)
  const url = canvas.toDataURL('image/jpeg', 0.78)
  canvas.width = canvas.height = 0
  return url
}
