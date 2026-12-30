import test from 'node:test'
import assert from 'node:assert/strict'
import { ranges, imageSize, dimensions } from './common.js'

test('handles page selections, order, whitespace and repeats', () => {
  assert.deepEqual(ranges('3, 1 - 2, 1', 3), [[2], [0, 1], [0]])
  assert.deepEqual(ranges('', 2), [[0], [1]])
})
test('rejects invalid or out-of-document pages before allocating', () => {
  for (const input of ['0', '2-1', '1-4', '2,', 'abc', '1-9999999999'])
    assert.throws(() => ranges(input, 3))
})
test('page sizes in PDF points and rotated paper sizes', () => {
  assert.deepEqual(dimensions({ paper: 'letter' }).map(Math.round), [612, 792])
  assert.deepEqual(
    dimensions({ paper: 'a4' }, true).map(Math.round),
    [842, 595],
  )
  assert.throws(() => dimensions({ paper: 'custom', width: 0, height: 300 }))
})
test('checks image size and pixel limits', () => {
  assert.deepEqual(imageSize(640, 480), [640, 480])
  for (const dims of [
    [0, 600],
    [6000, 6000],
    [15000, 200],
    [1.1, 800],
  ])
    assert.throws(() => imageSize(...dims))
})
