import { onScopeDispose, ref, shallowRef, watch } from 'vue'
import type { Attachment, AttachmentOptions } from '@/types/attachment'
import { selectAttachments } from '@/utils/attachments'

export function useAttachments(
  items: () => Attachment[],
  update: (value: Attachment[]) => void,
  options: () => AttachmentOptions,
) {
  const errors = ref<string[]>([])
  const previews = shallowRef(new Map<File, string>())
  watch(() => items().map(item => item.source === 'local' ? item.file : null), files => {
    if (typeof window === 'undefined') return
    const next = new Map(previews.value)
    for (const [file, url] of next) {
      if (!files.includes(file)) {
        URL.revokeObjectURL(url)
        next.delete(file)
      }
    }
    for (const file of files) {
      if (file && !next.has(file)) next.set(file, URL.createObjectURL(file))
    }
    previews.value = next
  }, { immediate: true, flush: 'sync' })

  onScopeDispose(() => {
    previews.value.forEach(url => URL.revokeObjectURL(url))
  })

  const add = (files: File[]) => {
    const result = selectAttachments(files, items(), options())
    errors.value = result.rejected.map(item => item.message)
    if (result.accepted.length)
      update(options().multiple ? [...items(), ...result.accepted] : result.accepted)
    return result
  }
  const remove = (id: string) => {
    update(items().filter(item => item.id !== id))
    errors.value = []
  }
  const urlFor = (item: Attachment) => item.source === 'remote' ? item.url : previews.value.get(item.file) ?? ''

  return { errors, add, remove, urlFor }
}
