import type { Attachment, AttachmentOptions, AttachmentRejection } from '@/types/attachment'

export const formatAttachmentSize = (bytes?: number) => {
  if (bytes === undefined) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`
  return `${Number((bytes / (1024 * 1024)).toFixed(1))} MB`
}

export const isImageAttachment = (item: Pick<Attachment, 'mimeType'>) => item.mimeType.startsWith('image/')

export function reorderAttachments(items: Attachment[], from: number, to: number): Attachment[] {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= items.length || to >= items.length)
    return [...items]
  const next = [...items]
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)
  return next
}

export const matchesAttachmentAccept = (file: File, accept: string) => !accept.trim() || accept.split(',').some(value => {
  const pattern = value.trim().toLowerCase()
  if (!pattern) return false
  if (pattern.startsWith('.')) return file.name.toLowerCase().endsWith(pattern)
  if (pattern.endsWith('/*')) return file.type.toLowerCase().startsWith(pattern.slice(0, -1))
  return file.type.toLowerCase() === pattern
})

export function selectAttachments(files: File[], current: Attachment[], options: AttachmentOptions) {
  const accepted: Attachment[] = []
  const rejected: AttachmentRejection[] = []
  const limit = options.multiple ? Math.max(1, options.maxFiles) : 1
  for (const file of files) {
    let message = ''
    const image = file.type.startsWith('image/')
    if ((options.kind === 'image' && !image) || (options.kind === 'document' && image) || !matchesAttachmentAccept(file, options.accept))
      message = `${file.name}: file type is not allowed.`
    else if (file.size === 0)
      message = `${file.name}: this file is empty.`
    else if (file.size > options.maxFileSize)
      message = `${file.name}: maximum file size is ${formatAttachmentSize(options.maxFileSize)}.`
    else if ([...(options.multiple ? current : []), ...accepted].some(item => item.source === 'local' && item.file.name === file.name && item.file.size === file.size && item.file.lastModified === file.lastModified))
      message = `${file.name}: this file is already attached.`
    else if ((options.multiple ? current.length : 0) + accepted.length >= limit)
      message = `${file.name}: you can attach up to ${limit} file${limit === 1 ? '' : 's'}.`

    if (message) rejected.push({ file, message })
    else accepted.push({ id: crypto.randomUUID(), source: 'local', file, name: file.name, mimeType: file.type, size: file.size })
  }
  return { accepted, rejected }
}

// Demo forms keep image strings in session state; upload APIs should receive item.file instead.
export function attachmentToDataUrl(item?: Attachment): Promise<string> {
  if (!item) return Promise.resolve('')
  if (item.source === 'remote') return Promise.resolve(item.url)
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the file. Choose it again.'))
    reader.readAsDataURL(item.file)
  })
}
