export const papers = {
  a4: [210, 297],
  a3: [297, 420],
  a5: [148, 210],
  letter: [215.9, 279.4],
  legal: [215.9, 355.6],
}
export const mm = 72 / 25.4
export function dimensions(opts, landscape = false) {
  const sizes =
    opts.paper === 'custom' ? [+opts.width, +opts.height] : papers[opts.paper]
  if (!sizes || sizes.some((n) => !Number.isFinite(n) || n < 10 || n > 2000))
    throw Error('Use page sizes from 10 to 2,000 mm.')
  const [w, h] = sizes.map((d) => d * mm)
  return landscape && opts.paper !== 'custom' ? [h, w] : [w, h]
}
export function ranges(str, total) {
  if (!str.trim()) return Array.from({ length: total }, (_, i) => [i])
  let count = 0
  return str.split(',').map((part) => {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
    if (!match) throw Error('Use page numbers or ranges, like 1-3, 5.')
    const start = +match[1],
      end = +(match[2] || match[1])
    if (start < 1 || end < start || end > total)
      throw Error('Use ascending ranges within pages 1 to ' + total + '.')
    count += end - start + 1
    if (count > Math.max(total * 2, 500))
      throw Error('Too many repeated pages.')
    return Array.from({ length: end - start + 1 }, (_, i) => start + i - 1)
  })
}
export function imageSize(w, h) {
  if (
    !Number.isInteger(w) ||
    !Number.isInteger(h) ||
    w < 1 ||
    h < 1 ||
    w > 12000 ||
    h > 12000 ||
    w * h > 24000000
  )
    throw Error(
      'Choose positive whole pixels, up to 12,000 per side and 24 megapixels total.',
    )
  return [w, h]
}
export const size = (n) =>
  n < 1024
    ? n + ' B'
    : n < 1048576
      ? (n / 1024).toFixed(1) + ' KB'
      : (n / 1048576).toFixed(2) + ' MB'
