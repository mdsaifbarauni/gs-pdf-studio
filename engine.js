import { PDFDocument, PDFRawStream, PDFName, PDFNumber, degrees } from 'pdf-lib'
import { zipSync, strToU8 } from 'fflate'
import { dimensions, ranges, imageSize } from './common.js'
import { render } from './reader.js'
const binary = async (file) => new Uint8Array(await file.arrayBuffer())
const pdfBlob = async (doc) =>
  new Blob(
    [
      await doc.save({
        useObjectStreams: true,
        addDefaultPage: false,
        updateFieldAppearances: false,
      }),
    ],
    { type: 'application/pdf' },
  )
async function load(file) {
  try {
    return await PDFDocument.load(await file.arrayBuffer(), {
      updateMetadata: false,
    })
  } catch (e) {
    throw Error(
      e.message.includes('encrypted')
        ? 'Use an unlocked PDF.'
        : 'This PDF cannot be edited. Try another file.',
    )
  }
}
function blob(canvas, format, quality) {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => {
        if (!b || b.type !== 'image/' + format)
          reject(
            Error('Your browser cannot export this format. Try PNG or JPEG.'),
          )
        else resolve(b)
      },
      'image/' + format,
      quality,
    ),
  )
}
function draw(img, w, h, white) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Not enough memory. Try a smaller size.')
  ctx.imageSmoothingQuality = 'high'
  if (white) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
  }
  ctx.drawImage(img, 0, 0, w, h)
  return canvas
}
async function pack(entries, label) {
  if (entries.length === 1) return { name: entries[0][0], blob: entries[0][1] }
  const files = Object.create(null)
  for (const [name, item] of entries) files[name] = await binary(item)
  return {
    name: label + '.zip',
    blob: new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' }),
  }
}
function transformPage(page, opt) {
  const rect = page.getCropBox()
  const rotated = page.getRotation().angle % 180 !== 0
  const land =
    opt.orientation === 'landscape' ||
    (opt.orientation === 'auto' &&
      (rotated ? rect.height > rect.width : rect.width > rect.height))
  const dims = dimensions(opt, land)
  const [w, h] = rotated ? dims.reverse() : dims
  const k = Math.min(w / rect.width, h / rect.height)
  const dx = (w - rect.width * k) / 2 - rect.x * k,
    dy = (h - rect.height * k) / 2 - rect.y * k
  page.scaleContent(k, k)
  page.translateContent(dx, dy)
  page.scaleAnnotations(k, k)
  const annotations = page.node.Annots()
  for (let n = 0; n < (annotations?.size() || 0); n++) {
    const ann = annotations.lookup(n)
    for (const key of ['Rect', 'QuadPoints', 'L', 'Vertices', 'CL']) {
      const a = ann?.lookup?.(PDFName.of(key))
      if (typeof a?.size !== 'function') continue
      for (let i = 0; i < a.size(); i++) {
        const num = a.lookup(i)
        if (num instanceof PDFNumber)
          a.set(i, PDFNumber.of(num.asNumber() + (i % 2 ? dy : dx)))
      }
    }
  }
  page.setMediaBox(0, 0, w, h)
  page.setCropBox(0, 0, w, h)
  for (const key of ['BleedBox', 'TrimBox', 'ArtBox'])
    page.node.delete(PDFName.of(key))
}
// Re-encode simple RGB JPEG streams. Skip masks, alternate color spaces and decode transforms.
async function optimize(doc, quality, tick) {
  const objects = doc.context.enumerateIndirectObjects().filter(([, obj]) => {
    if (!(obj instanceof PDFRawStream) || obj.contents.length < 12000)
      return false
    const get = (k) => obj.dict.lookup(PDFName.of(k))
    return (
      String(get('Subtype')) === '/Image' &&
      ['/DCTDecode', '[ /DCTDecode ]'].includes(String(get('Filter'))) &&
      String(get('ColorSpace')) === '/DeviceRGB' &&
      String(get('BitsPerComponent')) === '8' &&
      !['Mask', 'SMask', 'Decode', 'DecodeParms'].some((k) => get(k)) &&
      Number(get('Width')) * Number(get('Height')) <= 32000000
    )
  })
  for (const [i, [ref, obj]] of objects.entries()) {
    await tick(i, objects.length, 'Optimizing images')
    let image, canvas
    try {
      image = await createImageBitmap(
        new Blob([obj.contents], { type: 'image/jpeg' }),
        { imageOrientation: 'none' },
      )
      const factor = Math.min(
        1,
        (quality < 0.65 ? 1550 : 2400) / Math.max(image.width, image.height),
      )
      const w = Math.max(1, Math.round(image.width * factor)),
        h = Math.max(1, Math.round(image.height * factor))
      canvas = draw(image, w, h, true)
      const bytes = await binary(await blob(canvas, 'jpeg', quality))
      if (bytes.length >= obj.contents.length) continue
      const dict = obj.dict.clone()
      for (const [key, val] of Object.entries({
        Width: w,
        Height: h,
        Length: bytes.length,
      }))
        dict.set(PDFName.of(key), PDFNumber.of(val))
      doc.context.assign(ref, PDFRawStream.of(dict, bytes))
    } catch {
      /* Retain the source stream if this browser cannot decode it. */
    } finally {
      image?.close()
      if (canvas) canvas.width = 0
    }
  }
}
function wordFile(pages) {
  const esc = (s) =>
    s
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
  const body = pages
    .map((text) =>
      text
        .split('\n')
        .map(
          (line) =>
            '<w:p><w:r><w:t xml:space="preserve">' +
            esc(line) +
            '</w:t></w:r></w:p>',
        )
        .join(''),
    )
    .join('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
  const xml = (s) =>
    strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + s)
  const files = {
    '[Content_Types].xml': xml(
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    ),
    '_rels/.rels': xml(
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    ),
    'word/document.xml': xml(
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
        body +
        '<w:sectPr/></w:body></w:document>',
    ),
  }
  return new Blob([zipSync(files)], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  })
}
export async function processFiles(id, files, opt, tick) {
  const first = files[0],
    pdf = first.pdf
  const base =
    first.file.name
      .replace(/\.[^.]+$/, '')
      .replace(/[^\p{L}\p{N} _-]/gu, '')
      .slice(0, 70)
      .trim() || 'document'
  const name = (suffix) => base + '-' + suffix + '.pdf'
  const out = async (d, filename = name(id)) => ({
    name: filename,
    blob: await pdfBlob(d),
  })
  const format = opt.format || 'jpeg',
    quality = Number(opt.quality || 85) / 100,
    ext = format === 'jpeg' ? 'jpg' : format
  await tick(0, 1, 'Preparing files')
  if (id === 'merge') {
    if (files.length < 2) throw Error('Add at least two PDFs to merge.')
    const doc = await PDFDocument.create()
    for (const [i, item] of files.entries()) {
      await tick(i, files.length, 'Merging documents')
      const source = await load(item.file)
      for (const p of await doc.copyPages(source, source.getPageIndices()))
        doc.addPage(p)
    }
    return out(doc, 'merged.pdf')
  }
  if (id === 'images') {
    const doc = await PDFDocument.create()
    for (const [i, item] of files.entries()) {
      await tick(i, files.length, 'Adding photos')
      const scale = Math.min(1, 3600 / Math.max(item.w, item.h))
      const canvas = draw(
        item.img,
        Math.round(item.w * scale) || 1,
        Math.round(item.h * scale) || 1,
        true,
      )
      const img = await doc.embedJpg(
        await binary(await blob(canvas, 'jpeg', quality)),
      )
      canvas.width = 0
      const [w, h] =
        opt.paper === 'fit'
          ? [img.width * 0.75, img.height * 0.75]
          : dimensions(opt, img.width > img.height)
      const margin = Math.min(+opt.margin, w / 4, h / 4),
        k = Math.min(
          (w - 2 * margin) / img.width,
          (h - 2 * margin) / img.height,
        )
      doc
        .addPage([w, h])
        .drawImage(img, {
          x: (w - img.width * k) / 2,
          y: (h - img.height * k) / 2,
          width: img.width * k,
          height: img.height * k,
        })
    }
    return out(doc, 'photos.pdf')
  }
  if (id === 'resize-image' || id === 'convert-image') {
    const [w, h] = imageSize(+(opt.width ?? first.w), +(opt.height ?? first.h))
    const canvas = draw(first.img, w, h, format === 'jpeg')
    const result = await blob(canvas, format, quality)
    canvas.width = 0
    return { name: base + '-' + w + 'x' + h + '.' + ext, blob: result }
  }
  if (['to-images', 'text', 'word'].includes(id)) {
    const selected = ranges(opt.pages, pdf.numPages).flat()
    const data = []
    let total = 0
    for (const [j, i] of selected.entries()) {
      await tick(
        j,
        selected.length,
        id === 'to-images' ? 'Rendering pages' : 'Reading text',
      )
      if (id === 'to-images') {
        const { canvas } = await render(pdf, i, +opt.dpi / 72)
        const result = await blob(canvas, format, quality)
        canvas.width = 0
        if ((total += result.size) > 180 * 1024 * 1024)
          throw Error('Output is too large. Convert a smaller page range.')
        data.push([
          base +
            '-' +
            String(j + 1).padStart(3, '0') +
            '-page-' +
            (i + 1) +
            '.' +
            ext,
          result,
        ])
      } else {
        const page = await pdf.getPage(i + 1)
        const content = await page.getTextContent()
        data.push(
          content.items
            .map((o) => (o.str || '') + (o.hasEOL ? '\n' : ''))
            .join('')
            .trim(),
        )
        page.cleanup()
      }
    }
    if (id === 'to-images') return pack(data, base + '-pages')
    if (!data.some(Boolean))
      throw Error('No selectable text found. Image-only scans need OCR.')
    if (id === 'word') return { name: base + '.docx', blob: wordFile(data) }
    return {
      name: base + '.txt',
      blob: new Blob([data.join('\n\n')], { type: 'text/plain;charset=utf-8' }),
    }
  }
  if (id === 'compress') {
    let doc
    if (opt.mode === 'raster') {
      doc = await PDFDocument.create()
      for (let i = 0; i < pdf.numPages; i++) {
        await tick(i, pdf.numPages, 'Compressing pages')
        const { canvas, box } = await render(
          pdf,
          i,
          quality < 0.55 ? 1 : quality < 0.8 ? 1.45 : 2,
        )
        const img = await doc.embedJpg(
          await binary(await blob(canvas, 'jpeg', quality)),
        )
        canvas.width = 0
        doc
          .addPage([box.width, box.height])
          .drawImage(img, { x: 0, y: 0, width: box.width, height: box.height })
      }
    } else {
      doc = await load(first.file)
      await optimize(doc, quality, tick)
    }
    const result = await out(doc, name('compressed'))
    if (result.blob.size >= first.file.size)
      return {
        name: first.file.name,
        blob: first.file,
        info: 'No reduction at these settings. Original file kept.',
      }
    result.info =
      (100 - (100 * result.blob.size) / first.file.size).toFixed(1) +
      '% smaller'
    return result
  }
  const doc = await load(first.file)
  if (id === 'resize') {
    for (const page of doc.getPages()) transformPage(page, opt)
    return out(doc, name('resized'))
  }
  if (id === 'rotate') {
    for (const i of new Set(ranges(opt.pages, pdf.numPages).flat())) {
      const p = doc.getPage(i)
      p.setRotation(degrees((p.getRotation().angle + Number(opt.turn)) % 360))
    }
    return out(doc, name('rotated'))
  }
  if (id === 'split' || id === 'organize') {
    let groups
    if (id === 'organize') groups = [opt.order]
    else if (opt.method === 'every') groups = ranges('', pdf.numPages)
    else {
      if (!opt.pages.trim())
        throw Error('Enter the page numbers or ranges to extract.')
      const spans = ranges(opt.pages, pdf.numPages)
      groups = opt.method === 'extract' ? [spans.flat()] : spans
    }
    const entries = []
    let total = 0
    for (const [i, indices] of groups.entries()) {
      await tick(i, groups.length, 'Building PDFs')
      const part = await PDFDocument.create()
      for (const page of await part.copyPages(doc, indices)) part.addPage(page)
      const result = await pdfBlob(part)
      if ((total += result.size) > 180 * 1024 * 1024)
        throw Error('Output is too large. Try a smaller range.')
      entries.push([
        name(
          id === 'organize'
            ? 'organized'
            : 'part-' + String(i + 1).padStart(3, '0'),
        ),
        result,
      ])
    }
    return pack(entries, base + '-split')
  }
  throw Error('Unknown tool')
}
