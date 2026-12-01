import assert from 'node:assert/strict'
import { test } from 'node:test'
import { effectScope, ref } from 'vue'
import { useAttachments } from '../composables/useAttachments'
import { attachmentToDataUrl, matchesAttachmentAccept, selectAttachments } from '../utils/attachments'
import type { Attachment, AttachmentOptions } from '../types/attachment'

const options: AttachmentOptions = { kind: 'mixed', accept: '.pdf,image/*', multiple: true, maxFiles: 2, maxFileSize: 100 }
const file = (name: string, type: string, size = 10) => new File([new Uint8Array(size)], name, { type, lastModified: 1 })

test('accept supports extensions, MIME wildcards, and files without a MIME type', () => {
  assert.equal(matchesAttachmentAccept(file('REPORT.PDF', ''), '.pdf'), true)
  assert.equal(matchesAttachmentAccept(file('photo.png', 'image/png'), 'image/*'), true)
  assert.equal(matchesAttachmentAccept(file('script.exe', 'application/octet-stream'), '.pdf,image/*'), false)
})

test('mixed batches retain valid files and reject wrong types, empty files, size overflow, and duplicates', () => {
  const image = file('photo.png', 'image/png')
  const result = selectAttachments([image, image, file('bad.exe', ''), file('empty.pdf', '', 0), file('big.pdf', '', 101), file('report.pdf', '')], [], options)
  assert.deepEqual(result.accepted.map(item => item.name), ['photo.png', 'report.pdf'])
  assert.equal(result.rejected.length, 4)
  assert.match(result.rejected[0].message, /already attached/)
  assert.match(result.rejected[2].message, /empty/)
  assert.match(result.rejected[3].message, /maximum file size/)
})

test('existing remote files count toward the limit; single selection replaces rather than overflows', () => {
  const remote: Attachment = { id: 'saved', source: 'remote', name: 'report.pdf', mimeType: 'application/pdf', url: '/report.pdf' }
  const files = [file('one.pdf', ''), file('two.pdf', '')]
  const multi = selectAttachments(files, [remote], options)
  assert.equal(multi.accepted.length, 1)
  assert.match(multi.rejected[0].message, /up to 2 files/)
  const single = selectAttachments(files, [remote], { ...options, multiple: false })
  assert.equal(single.accepted.length, 1)
  assert.match(single.rejected[0].message, /up to 1 file/)
})

test('image and document kinds enforce the same restrictions for dropped files', () => {
  assert.equal(selectAttachments([file('one.pdf', '')], [], { ...options, kind: 'image' }).accepted.length, 0)
  assert.equal(selectAttachments([file('one.png', 'image/png')], [], { ...options, kind: 'document' }).accepted.length, 0)
})

test('single replacement can reselect the current file after an invalid attempt', () => {
  const image = file('photo.png', 'image/png')
  const selected = selectAttachments([image], [], { ...options, multiple: false }).accepted
  const invalid = selectAttachments([file('bad.exe', '')], selected, { ...options, multiple: false })
  assert.equal(invalid.accepted.length, 0)
  const retry = selectAttachments([image], selected, { ...options, multiple: false })
  assert.equal(retry.accepted.length, 1)
  assert.equal(retry.rejected.length, 0)
})

test('preview URLs are revoked on replacement, removal, and scope disposal; restored files get new previews', () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} })
  const originalCreate = URL.createObjectURL
  const originalRevoke = URL.revokeObjectURL
  const revoked: string[] = []
  let sequence = 0
  URL.createObjectURL = () => `blob:test-${++sequence}`
  URL.revokeObjectURL = value => { revoked.push(value) }
  const scope = effectScope()
  try {
    const items = ref<Attachment[]>([])
    const attachments = scope.run(() => useAttachments(() => items.value, value => { items.value = value }, () => ({ ...options, multiple: false })))!
    attachments.add([file('first.png', 'image/png')])
    const saved = [...items.value]
    assert.equal(attachments.urlFor(items.value[0]), 'blob:test-1')
    attachments.add([file('second.png', 'image/png')])
    assert.deepEqual(revoked, ['blob:test-1'])
    attachments.remove(items.value[0].id)
    assert.deepEqual(revoked, ['blob:test-1', 'blob:test-2'])
    items.value = saved
    assert.equal(attachments.urlFor(items.value[0]), 'blob:test-3')
    scope.stop()
    assert.deepEqual(revoked, ['blob:test-1', 'blob:test-2', 'blob:test-3'])
  }
  finally {
    scope.stop()
    URL.createObjectURL = originalCreate
    URL.revokeObjectURL = originalRevoke
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow)
    else Reflect.deleteProperty(globalThis, 'window')
  }
})

test('demo serialization preserves existing remote URLs and empty values', async () => {
  assert.equal(await attachmentToDataUrl(), '')
  assert.equal(await attachmentToDataUrl({ id: 'stored', source: 'remote', name: 'cover', mimeType: 'image/png', url: '/cover.png' }), '/cover.png')
})
