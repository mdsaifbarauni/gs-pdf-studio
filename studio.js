import {
  createElement,
  ShieldCheck,
  Moon,
  Sun,
  Plus,
  Search,
  X,
  LayoutGrid,
  ArrowUpRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Trash2,
  Download,
  CheckCircle2,
  FolderOpen,
  FilePlus2,
} from 'lucide'
import { size } from './common.js'
const $ = (s) => document.querySelector(s)
const icons = {
  shield: ShieldCheck,
  moon: Moon,
  sun: Sun,
  plus: Plus,
  search: Search,
  x: X,
  grid: LayoutGrid,
  arrow: ArrowUpRight,
  left: ArrowLeft,
  up: ArrowUp,
  down: ArrowDown,
  right: ArrowRight,
  trash: Trash2,
  download: Download,
  done: CheckCircle2,
  folder: FolderOpen,
  add: FilePlus2,
}
const icon = (k) => createElement(icons[k], { 'aria-hidden': 'true' }).outerHTML
document
  .querySelectorAll('[data-icon]')
  .forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
const tools = [
  [
    'merge',
    'Merge PDF',
    'Join multiple PDFs into one.',
    'Organize',
    '#7652ed',
    'combine join append',
  ],
  [
    'split',
    'Split PDF',
    'Separate pages or extract a range.',
    'Organize',
    '#f28a28',
    'extract cut divide zip',
  ],
  [
    'compress',
    'Compress PDF',
    'Reduce file size for easier sharing.',
    'Optimize',
    '#10a880',
    'shrink optimize smaller kb mb',
  ],
  [
    'resize',
    'Resize PDF',
    'Change page size or fit to A4.',
    'Optimize',
    '#4382ee',
    'scale paper letter a3',
  ],
  [
    'images',
    'Images to PDF',
    'Turn photos into a single PDF.',
    'Convert',
    '#ed537e',
    'jpg jpeg png webp picture photo',
  ],
  [
    'to-images',
    'PDF to Images',
    'Export pages as JPG, PNG or WebP.',
    'Convert',
    '#8e50de',
    'jpg jpeg png webp photo',
  ],
  [
    'resize-image',
    'Resize Image',
    'Set exact pixel dimensions.',
    'Images',
    '#159db5',
    'photo scale jpg png compress',
  ],
  [
    'convert-image',
    'Convert Image',
    'Switch between JPG, PNG and WebP.',
    'Images',
    '#f16d3a',
    'jpeg photo picture',
  ],
  [
    'organize',
    'Organize PDF',
    'Reorder pages or remove extras.',
    'Organize',
    '#4585dc',
    'sort delete arrange',
  ],
  [
    'rotate',
    'Rotate PDF',
    'Turn any page to the right angle.',
    'Organize',
    '#199f74',
    'orientation landscape',
  ],
  [
    'word',
    'PDF to Word',
    'Get editable text in a Word file.',
    'Convert',
    '#4968dc',
    'doc docx',
  ],
  [
    'text',
    'PDF to Text',
    'Save selectable text as a TXT file.',
    'Convert',
    '#ce5695',
    'extract plain',
  ],
].map(([id, title, desc, group, color, keywords]) => ({
  id,
  title,
  desc,
  group,
  color,
  keywords,
  image: ['images', 'resize-image', 'convert-image'].includes(id),
  multi: ['merge', 'images'].includes(id),
}))
const glyphs = {
  merge: 'M10 23v3q0 4 5 4h7v10m12-17v3q0 4-5 4h-7m-5 5 5 5 5-5',
  split: 'M22 40v-6q0-5-5-5h-6m11 6q0-6 5-6h7m-19-5-5 5 5 5m14-10 5 5-5 5',
  compress: 'M10 21l9 9m-8 0h8v-8m15 19-9-9m8 0h-8v8',
  resize: 'M11 29v-8h8m6 19h8v-8M11 21l8 8m6 3 8 8',
  images: 'M10 21h24v19H10zM10 36l7-7 6 6 4-4 7 7M27 26h.5',
  'to-images': 'M10 20h23v19H10zM10 35l7-8 6 6 4-3 6 6M27 25h.2',
  'resize-image': 'M12 26v-6h6m9 0h6v6m0 8v6h-6m-9 0h-6v-6m5-2 5-5 6 6',
  'convert-image': 'M10 25h23l-5-5m5 15H10l5 5',
  organize: 'M11 21h8v7h-8zm14 0h8v7h-8zM11 34h8v7h-8zm14 0h8v7h-8z',
  rotate: 'M32 29a10 10 0 1 0-2 8m2-15v8h-8',
  word: 'm10 22 6 17 6-15 6 15 6-17',
  text: 'M12 21h20M12 28h20M12 35h15M12 42h9',
}
function art(t) {
  const back = ['merge', 'split', 'images', 'organize'].includes(t.id)
  return `<svg class="articon" viewBox="0 0 54 56" fill="none" aria-hidden="true" style="color:${t.color}">
 ${back ? '<rect x="5" y="8" width="36" height="44" rx="5" transform="rotate(-10 22 32)" fill="currentColor" opacity=".28"/>' : ''}
 <g transform="translate(${back ? 8 : 4} 1)"><path d="M8 2h18l15 15v29a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6Z" fill="var(--surface)"/>
 <path d="M8 2h18l15 15v29a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6Z" fill="currentColor" fill-opacity=".17" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
 <path d="M26 2v10q0 5 5 5h10" fill="currentColor" opacity=".86"/>
 <path d="${glyphs[t.id]}" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`
}
let observer,
  filter = 'All tools',
  current = null,
  files = [],
  order = [],
  queue = null,
  run = 0,
  adding = false,
  busy = false,
  output = '',
  timer
const home = $('#home'),
  work = $('#work'),
  input = $('#files'),
  modal = $('#modal'),
  search = $('#search')
function theme(dark) {
  document.documentElement.classList.toggle('dark', dark)
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon')
  $('#theme').setAttribute(
    'aria-label',
    dark ? 'Use light mode' : 'Use dark mode',
  )
}
try {
  theme(localStorage.getItem('theme') === 'dark')
} catch {
  theme(false)
}
$('#theme').onclick = () => {
  const dark = !document.documentElement.classList.contains('dark')
  theme(dark)
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  } catch {}
}
$('#privacy').setAttribute('aria-label', 'Privacy')
function show(title, html) {
  $('#dialogBody').innerHTML = '<h2 id="dialogTitle">' + title + '</h2>' + html
  modal.showModal()
}
$('#help').onclick = () =>
  show(
    'How it works',
    '<h3>1. Pick a tool or a file</h3><p>Choose a tool below or drop files on the homepage to see matching tools.</p><h3>2. Adjust your settings</h3><p>Set a page range, output format or size. Use the arrows to reorder multiple files.</p><h3>3. Download your result</h3><p>Save your new file before leaving the tool. Multiple outputs download together as a ZIP. Your originals stay unchanged.</p>',
  )
$('#security').onclick = $('#privacy').onclick = () =>
  show(
    'Your files stay on this device',
    '<p>GS PDF Studio processes documents and photos inside this browser tab. The app does not upload your files or save a document history. It remembers only your display theme.</p><h3>When you finish</h3><p>Clear the workspace or close the tab. Copies you download stay on your device. Hosting services may record normal page requests.</p><h3>Before sharing</h3><p>Use trusted files. PDF tools can retain links and metadata. They do not sanitize documents. Editing may invalidate digital signatures or change forms and bookmarks.</p>',
  )
$('#close').onclick = () => modal.close()
modal.onclick = (e) => {
  if (e.target === modal && e.clientX < modal.getBoundingClientRect().left)
    modal.close()
}
modal.onclose = () => {
  if (!location.hash) queue = null
}
function alertUser(msg) {
  const toast = $('#toast')
  toast.textContent = msg
  toast.hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => (toast.hidden = true), 5000)
}
const groups = ['All tools', 'Organize', 'Optimize', 'Convert', 'Images']
$('#filters').innerHTML = groups
  .map((g, i) => `<button>${!i ? icon('grid') : ''}${g}</button>`)
  .join('')
function catalog() {
  const term = search.value.trim().toLowerCase()
  $('#filters')
    .querySelectorAll('button')
    .forEach((b, i) => {
      b.classList.toggle('active', filter === groups[i])
      b.setAttribute('aria-pressed', filter === groups[i])
    })
  const list = tools.filter(
    (t) =>
      (filter === groups[0] ||
        t.group === filter ||
        (filter === 'Images' && (t.image || t.id === 'to-images')) ||
        (filter === 'Convert' && t.id === 'convert-image')) &&
      term
        .split(/\s+/)
        .every((word) =>
          (t.title + ' ' + t.desc + ' ' + t.keywords)
            .toLowerCase()
            .includes(word),
        ),
  )
  $('#catalog').innerHTML =
    list
      .map(
        (t) =>
          `<a class="card" href="#${t.id}">${art(t)}<span class="arrow">${icon('arrow')}</span><h2>${t.title}</h2><p>${t.desc}</p></a>`,
      )
      .join('') ||
    '<div class="empty">No matching tools.<button id="reset" class="secondary">Show all tools</button></div>'
  if ($('#reset'))
    $('#reset').onclick = () => {
      filter = groups[0]
      search.value = ''
      catalog()
    }
}
$('#filters')
  .querySelectorAll('button')
  .forEach(
    (b, i) =>
      (b.onclick = () => {
        filter = groups[i]
        catalog()
      }),
  )
search.oninput = catalog
document.addEventListener('keydown', (e) => {
  if (
    !modal.open &&
    !current &&
    e.key === '/' &&
    document.activeElement !== search
  ) {
    e.preventDefault()
    search.focus()
  }
})
catalog()
const imageTypes = '.png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp',
  pdfTypes = '.pdf,application/pdf'
function pick() {
  input.accept = current
    ? current.image
      ? imageTypes
      : pdfTypes
    : imageTypes + ',' + pdfTypes
  input.multiple = !current || current.multi
  input.value = ''
  input.click()
}
$('#choose').onclick = pick
input.onchange = () => receive([...input.files])
const drag = (e) => Array.from(e.dataTransfer.types).includes('Files')
window.addEventListener('dragover', (e) => {
  if (drag(e)) {
    e.preventDefault()
    if (!modal.open && !busy) $('#overlay').hidden = false
  }
})
window.addEventListener('dragleave', (e) => {
  if (!e.relatedTarget) $('#overlay').hidden = true
})
window.addEventListener('drop', (e) => {
  e.preventDefault()
  $('#overlay').hidden = true
  if (!modal.open) receive([...e.dataTransfer.files])
})
function receive(batch) {
  if (!batch.length || busy || adding) return
  if (
    batch.length + files.length > 40 ||
    [...batch, ...files.map((f) => f.file)].reduce((n, f) => n + f.size, 0) >
      157286400
  )
    return alertUser('Choose up to 40 files and 150 MB in total.')
  const isImage = (f) => /\.(png|jpe?g|webp)$/i.test(f.name)
  if (!batch.every((f) => isImage(f) || /\.pdf$/i.test(f.name)))
    return alertUser('Choose PDF, PNG, WebP or JPEG files.')
  const image = isImage(batch[0])
  if (batch.some((f) => isImage(f) !== image))
    return alertUser('Choose either images or PDFs in one batch.')
  if (!current) {
    queue = batch
    const compatible = tools.filter(
      (t) => t.image === image && (batch.length === 1 || t.multi),
    )
    if (compatible.length === 1) {
      location.hash = compatible[0].id
      return
    }
    show(
      'Choose a tool',
      '<p id="selection"></p><div class="mini">' +
        compatible
          .map((t) => `<a href="#${t.id}">${art(t)}${t.title}</a>`)
          .join('') +
        '</div>',
    )
    $('#selection').textContent = batch[0].name
    return
  }
  if (current.image !== image)
    return alertUser(
      current.image
        ? 'Choose an image for this tool.'
        : 'Choose a PDF for this tool.',
    )
  if (!current.multi && batch.length > 1)
    return alertUser('Choose one file at a time for this tool.')
  accept(batch)
}
const release = (item) => {
  if (item.pdf) item.pdf.loadingTask.destroy().catch(() => {})
  if (item.img) item.img.src = ''
  if (item.url) URL.revokeObjectURL(item.url)
}
function cleanup() {
  observer?.disconnect()
  run++
  adding = busy = false
  files.forEach(release)
  files = []
  order = []
  input.value = ''
  if (output) URL.revokeObjectURL(output)
  output = ''
}
const pickerText = () => (current.image ? 'JPG, PNG or WebP' : 'PDF')
function workspace() {
  const t = current
  work.innerHTML = `<a class="back" href="#">${icon('left')} All tools</a>
 <div class="tooltitle">${art(t)}<div><h1>${t.title}</h1><p class="sub">${t.desc}</p></div></div>
 <section class="drop" id="drop">${icon('folder')}<h2>Drop ${t.image ? 'image' : 'PDF'}${t.multi ? ' files' : ' file'} here</h2><p class="sub">${pickerText()} · ${t.multi ? 'Up to 40 files · ' : ''}150 MB max</p><button class="primary" id="browse">${icon('plus')} Choose ${t.multi ? 'files' : 'file'}</button></section>
 <p class="tips" role="status" id="reading" hidden>Reading files…</p>
 <section id="result" class="result" role="status" hidden></section>
 <div class="columns" id="editor" hidden>
 <section class="box"><div class="between"><h2 id="count">Files</h2><button id="more">${icon(t.multi ? 'add' : 'folder')}${t.multi ? 'Add files' : 'Replace'}</button></div><div class="list"></div><div id="pages" hidden></div></section>
 <form class="box" id="form"><h2>Settings</h2><div id="settings"></div>
 <p role="alert" id="problem" hidden></p>
 <button class="primary" id="go" type="submit">${t.title} ${icon('right')}</button>
 <div id="progress" hidden><span id="step" role="status"></span><progress max="1"></progress><button id="cancel" type="button">Cancel</button></div></form></div>
 <div class="tips">${icon('shield')}Processed on your device · No uploads</div>`
  $('#browse').onclick = $('#more').onclick = pick
  $('#form').onsubmit = execute
  $('#form').oninput = clearResult
  $('#cancel').onclick = () => {
    run++
    lock(false)
    problem('Canceled. You can change the settings and try again.')
  }
}
function route() {
  const selected = tools.find((t) => t.id === location.hash.slice(1))
  const waiting = queue
  queue = null
  if (modal.open) modal.close()
  cleanup()
  work.innerHTML = ''
  current = selected || null
  home.hidden = !!current
  work.hidden = !current
  document.title = current
    ? current.title + ' — GS PDF Studio'
    : 'GS PDF Studio — PDF & image tools'
  window.scrollTo(0, 0)
  if (current) {
    workspace()
    if (waiting) receive(waiting)
  }
}
window.onhashchange = route
route()
async function inspect(file) {
  if (!file.size) throw Error('This file is empty.')
  const item = { file }
  try {
    if (current.image) {
      const head = new Uint8Array(await file.slice(0, 12).arrayBuffer())
      const sig = String.fromCharCode(...head)
      if (
        !(
          (head[0] === 255 && head[1] === 216) ||
          sig.startsWith('\x89PNG') ||
          (sig.startsWith('RIFF') && sig.endsWith('WEBP'))
        )
      )
        throw Error('Choose a valid JPEG, PNG or WebP image.')
      item.img = new Image()
      item.url = URL.createObjectURL(file)
      item.img.src = item.url
      await item.img.decode().catch(() => {
        throw Error('This image cannot be opened.')
      })
      item.w = item.img.naturalWidth
      item.h = item.img.naturalHeight
      if (item.w * item.h > 48000000)
        throw Error('Use a photo of 48 megapixels or less.')
      item.description = item.w + ' × ' + item.h + ' px'
      item.preview = item.url
    } else {
      const { open, thumb } = await import('./reader.js')
      item.pdf = await open(file)
      const n = item.pdf.numPages
      item.description = n + ' page' + (n === 1 ? '' : 's')
      item.preview = await thumb(item.pdf).catch(() => '')
    }
    return item
  } catch (e) {
    release(item)
    throw e
  }
}
async function accept(batch) {
  const token = ++run,
    items = []
  adding = true
  $('#reading').hidden = false
  $('#browse').disabled = true
  $('#editor').inert = true
  try {
    for (const [i, file] of batch.entries()) {
      $('#reading').textContent =
        'Reading file ' + (i + 1) + ' of ' + batch.length + '…'
      const item = await inspect(file)
      items.push(item)
      if (token !== run) {
        items.forEach(release)
        return
      }
    }
    if (!current.multi) {
      files.forEach(release)
      files = []
    }
    const fresh = !files.length
    files.push(...items)
    clearResult()
    listFiles()
    if (fresh) settings()
  } catch (e) {
    items.forEach(release)
    if (token === run) alertUser(e.message)
  } finally {
    if (token === run) {
      adding = false
      $('#reading').hidden = true
      $('#browse').disabled = false
      $('#editor').inert = false
    }
  }
}
function action(label, k, fn, disabled = false) {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'icon'
  b.title = label
  b.setAttribute('aria-label', label)
  b.innerHTML = icon(k)
  b.disabled = disabled
  b.onclick = fn
  return b
}
function actions(parent, array, i, remove, render, isPage = false) {
  const change = (j) => {
    clearResult()
    ;[array[i], array[j]] = [array[j], array[i]]
    render()
  }
  if (array.length > 1) {
    parent.append(
      action(
        'Move earlier',
        isPage ? 'left' : 'up',
        () => change(i - 1),
        i === 0,
      ),
      action(
        'Move later',
        isPage ? 'right' : 'down',
        () => change(i + 1),
        i === array.length - 1,
      ),
    )
  }
  parent.append(
    action(
      isPage ? 'Remove page' : 'Remove file',
      'trash',
      () => {
        clearResult()
        remove()
        render()
      },
      isPage && array.length === 1,
    ),
  )
}
function listFiles() {
  $('#drop').hidden = !!files.length
  $('#editor').hidden = !files.length
  $('#count').textContent =
    files.length === 1 ? 'Your file' : files.length + ' files'
  $('.list').replaceChildren()
  for (const [i, item] of files.entries()) {
    const row = document.createElement('div')
    row.className = 'file'
    row.innerHTML =
      '<div class="meta"><strong></strong><small></small></div><div class="actions"></div>'
    if (item.preview) {
      const img = new Image()
      img.alt = ''
      img.src = item.preview
      row.prepend(img)
    }
    row.querySelector('strong').textContent = item.file.name
    row.querySelector('small').textContent =
      item.description + ' · ' + size(item.file.size)
    actions(
      row.querySelector('.actions'),
      files,
      i,
      () => {
        release(files.splice(i, 1)[0])
        input.value = ''
      },
      listFiles,
    )
    $('.list').append(row)
  }
}

function pages() {
  const root = $('#pages')
  root.hidden = false
  root.replaceChildren()
  observer?.disconnect()
  const pdf = files[0].pdf
  let chain = Promise.resolve()
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          const img = entry.target
          observer.unobserve(img)
          chain = chain
            .then(async () => {
              if (!img.isConnected) return
              const { thumb } = await import('./reader.js')
              img.src = await thumb(pdf, Number(img.dataset.page))
            })
            .catch(() => {})
        }
    },
    { root },
  )
  for (const [i, n] of order.entries()) {
    const tile = document.createElement('div')
    tile.className = 'tile'
    tile.innerHTML =
      '<img alt="" data-page="' +
      n +
      '">Page ' +
      (n + 1) +
      '<div class="actions"></div>'
    actions(tile.lastChild, order, i, () => order.splice(i, 1), pages, true)
    root.append(tile)
    observer.observe(tile.firstChild)
  }
}
function select(name, label, choices) {
  return `<label class="field">${label}<select name="${name}">${Object.entries(
    choices,
  )
    .map(([v, key]) => `<option value="${v}">${key}</option>`)
    .join('')}</select></label>`
}
function number(name, label, v, max, min = 1, step = 1) {
  return `<label class="field">${label}<input type="number" name="${name}" required min="${min}" max="${max}" step="${step}" value="${v}"></label>`
}
function settings() {
  const t = current.id,
    item = files[0],
    area = $('#settings')
  const sel = (n) => area.querySelector('[name="' + n + '"]')
  const quality =
    '<label class="field" id="quality">Quality <output></output><input name="quality" type="range" min="20" max="100" value="' +
    (t === 'compress' ? 65 : 90) +
    '"></label>'
  const formats = select('format', 'Output format', {
    jpeg: 'JPG',
    png: 'PNG',
    webp: 'WebP',
  })
  const papers = {
    a4: 'A4',
    a3: 'A3',
    a5: 'A5',
    letter: 'US Letter',
    legal: 'US Legal',
  }
  const pageRange =
    '<label class="field" id="pageRange">Pages<input name="pages" placeholder="e.g. 1-3, 5, 7-9"><small>1–' +
    item.pdf?.numPages +
    (t === 'split'
      ? ' · Separate ranges with commas.'
      : ' · Leave empty for all pages.') +
    '</small></label>'
  const note = (msg) => '<p class="note">' + msg + '</p>'
  const output = {
    merge: note(
      'Use the arrows to set the document order. All pages will be included.',
    ),
    split:
      select('method', 'Split by', {
        every: 'Every page',
        groups: 'One PDF per range',
        extract: 'Extract into one PDF',
      }) +
      pageRange +
      note('Multiple PDFs download as a ZIP.'),
    compress:
      select('mode', 'Compression', {
        smart: 'Preserve text',
        raster: 'Flatten pages',
      }) +
      quality +
      '<p class="note" id="explain"></p>',
    resize:
      select('paper', 'Page size', { ...papers, custom: 'Custom' }) +
      select('orientation', 'Orientation', {
        auto: 'Match each page',
        portrait: 'Portrait',
        landscape: 'Landscape',
      }) +
      '<div class="twin" id="dimensions">' +
      number('width', 'Width (mm)', 210, 2000, 10, 0.1) +
      number('height', 'Height (mm)', 297, 2000, 10, 0.1) +
      '</div>' +
      note('Fits the original content inside the new page without stretching.'),
    images:
      select('paper', 'Page size', { fit: 'Fit each image', ...papers }) +
      select('margin', 'Margins', {
        0: 'None',
        14: '5 mm',
        28: '10 mm',
        56: '20 mm',
      }) +
      quality +
      note(
        'One image per page, up to 3,600 px per side. Transparent areas become white.',
      ),
    'to-images':
      formats +
      select('dpi', 'Resolution', {
        144: '144 dpi',
        72: '72 dpi',
        216: '216 dpi',
        300: '300 dpi',
      }) +
      quality +
      pageRange +
      note(
        'Multiple pages download as a ZIP. Limited to 4,800 px per side and 14 megapixels per page.',
      ),
    'resize-image':
      '<div class="twin">' +
      number('width', 'Width (px)', item.w, 12000) +
      number('height', 'Height (px)', item.h, 12000) +
      '</div><label class="check"><input type="checkbox" name="ratio" checked> Lock aspect ratio</label>' +
      formats +
      quality,
    'convert-image': formats + quality,
    organize:
      note(
        'Use the arrows to move pages or the bin to remove a page. The original file stays on your device.',
      ) +
      '<button type="button" class="secondary" id="restore">Reset pages</button>',
    rotate:
      select('turn', 'Rotation', {
        90: '90° clockwise',
        180: '180°',
        270: '90° counterclockwise',
      }) + pageRange,
    text:
      pageRange +
      note(
        'Extracts selectable text to UTF-8. Scanned pages need OCR, which is not included.',
      ),
    word:
      pageRange +
      note(
        'Creates an editable .docx from selectable text. Images, tables and the original layout are omitted. No OCR for scans.',
      ),
  }
  area.innerHTML = output[t]
  if (t === 'to-images') sel('dpi').value = '144'
  if (t === 'organize') {
    const reset = () => {
      clearResult()
      order = Array.from({ length: item.pdf.numPages }, (_, i) => i)
      pages()
    }
    $('#restore').onclick = reset
    reset()
  }
  if (t === 'resize-image') {
    const mime = item.file.name.split('.').pop().toLowerCase()
    sel('format').value = mime === 'jpg' ? 'jpeg' : mime
    const sync = (a, b, m) => {
      if (sel('ratio').checked && sel(a).value)
        sel(b).value = Math.max(1, Math.round(+sel(a).value * m))
    }
    sel('width').oninput = sel('ratio').onchange = () =>
      sync('width', 'height', item.h / item.w)
    sel('height').oninput = () => sync('height', 'width', item.w / item.h)
  }
  if (t === 'convert-image' || t === 'resize-image')
    area.insertAdjacentHTML(
      'beforeend',
      note(
        'JPEG uses a white background. Animated images export as one still frame.',
      ),
    )
  function refresh() {
    if (t === 'resize') {
      const custom = sel('paper').value === 'custom'
      $('#dimensions').hidden = !custom
      sel('width').disabled = sel('height').disabled = !custom
      sel('orientation').parentElement.hidden = custom
    }
    if (t === 'split') $('#pageRange').hidden = sel('method').value === 'every'
    if (t === 'compress')
      $('#explain').textContent =
        sel('mode').value === 'raster'
          ? 'For scans and photos. Pages become images, so text selection, links and forms are lost.'
          : 'Optimizes PDF structure and eligible JPEG photos. Already compact PDFs may stay the same size.'
    if (sel('quality')) {
      $('#quality').hidden = sel('format')?.value === 'png'
      $('#quality output').textContent = sel('quality').value + '%'
    }
  }
  area.oninput = refresh
  refresh()
}
function clearResult() {
  $('#problem').hidden = true
  $('#result').hidden = true
  if (output) URL.revokeObjectURL(output)
  output = ''
}
function problem(message) {
  $('#problem').textContent = message
  $('#problem').hidden = false
}
function lock(state) {
  busy = state
  $('.columns .box').inert = state
  $('#settings').inert = state
  $('#go').hidden = state
  $('#progress').hidden = !state
}
async function execute(e) {
  e.preventDefault()
  if (busy || adding || !files.length) return
  clearResult()
  lock(true)
  const key = ++run,
    opt = Object.fromEntries(new FormData(e.target))
  opt.order = order.slice()
  async function tick(i, n, msg) {
    if (key !== run) throw Error('Canceled')
    $('#step').textContent = msg + (n > 1 ? ' · ' + (i + 1) + ' of ' + n : '…')
    $('progress').value = i / n
    await new Promise((r) => setTimeout(r, 8))
    if (key !== run) throw Error('Canceled')
  }
  try {
    const { processFiles } = await import('./engine.js')
    if (key !== run) return
    const result = await processFiles(current.id, files.slice(), opt, tick)
    if (key !== run) return
    if (!result.blob.size) throw Error('The output is empty. Check your file.')
    output = URL.createObjectURL(result.blob)
    const box = $('#result')
    box.innerHTML =
      icon('done') +
      '<div class="title"><h2></h2><p></p></div><div class="row"><a class="primary">' +
      icon('download') +
      'Download</a><button class="secondary">Clear</button></div>'
    box.querySelector('h2').textContent = result.name
    box.querySelector('p').textContent = [size(result.blob.size), result.info]
      .filter(Boolean)
      .join(' · ')
    const link = box.querySelector('a')
    link.href = output
    link.download = result.name
    box.querySelector('button').onclick = () => {
      cleanup()
      workspace()
      window.scrollTo(0, 0)
    }
    box.hidden = false
    box.scrollIntoView({ block: 'nearest' })
    link.focus({ preventScroll: true })
  } catch (err) {
    if (key === run)
      problem(
        err.message || 'Processing failed. Try a smaller or unlocked file.',
      )
  } finally {
    if (key === run) lock(false)
  }
}
