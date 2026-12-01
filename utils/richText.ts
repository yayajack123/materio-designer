export function isAllowedEditorUrl(value: string, image = false): boolean {
  const url = value.trim()
  if (!url || /[\u0000-\u0020\u007F]/.test(url)) return false
  if (url.startsWith('/') && !url.startsWith('//') && !url.includes('\\')) return true
  try {
    const parsed = new URL(url)
    return ['http:', 'https:', ...(image ? [] : ['mailto:'])].includes(parsed.protocol)
  }
  catch { return false }
}
