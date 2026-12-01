export const newsLanguages = ['en', 'id', 'zh'] as const
export type NewsLanguage = typeof newsLanguages[number]
export interface NewsTranslation { title: string; shortDescription: string; content: string }
export interface NewsDraft { category: string; image: string; translations: Record<NewsLanguage, NewsTranslation> }
export interface NewsItem extends NewsDraft { id: string; createdAt: string }

export const emptyNewsDraft = (): NewsDraft => ({
  category: '', image: '',
  translations: { en: { title: '', shortDescription: '', content: '' }, id: { title: '', shortDescription: '', content: '' }, zh: { title: '', shortDescription: '', content: '' } },
})
export const cloneNewsDraft = (item: NewsDraft): NewsDraft => ({
  category: item.category, image: item.image,
  translations: { en: { ...item.translations.en }, id: { ...item.translations.id }, zh: { ...item.translations.zh } },
})
export const hasRichTextContent = (html: string) => Boolean(html
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/<[^>]*>/g, '')
  .replace(/&(?:nbsp|#160|#x0*a0);/gi, ' ')
  .replace(/[\s\u200B-\u200D\uFEFF]/g, ''))

export function validateNewsDraft(draft: NewsDraft): { category?: string; language?: NewsLanguage; title?: string; content?: string } {
  if (!draft.category.trim()) return { category: 'Select a news category.' }
  let complete = false
  for (const language of newsLanguages) {
    const item = draft.translations[language]
    const title = item.title.trim()
    const content = hasRichTextContent(item.content)
    if (!title && !item.shortDescription.trim() && !content) continue
    if (!title) return { language, title: 'Enter a title for this translation.' }
    if (!content) return { language, content: 'Write the news content for this translation.' }
    complete = true
  }
  return complete ? {} : { language: 'id', title: 'Enter a news title.', content: 'Write the news content.' }
}

export const newsTitle = (item: NewsDraft) => item.translations.id.title || item.translations.en.title || item.translations.zh.title || 'Untitled news'
export const searchNews = (items: NewsItem[], query: string) => {
  const needle = query.trim().toLowerCase()
  return items.filter(item => !needle || [item.category, ...newsLanguages.map(language => item.translations[language].title)].some(value => value.toLowerCase().includes(needle)))
}
export const newsDate = (value: string) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Taipei' }).format(new Date(value))

export function createNewsFixtures(): NewsItem[] {
  const examples = [
    ['Mid-Autumn Festival Sale: Up to 50% Off on Daily Essentials!', 'festival.png', 'Stock up on your daily needs at discounted prices during our Mid-Autumn Festival sale!'],
    ['Beauty Week: Exclusive Cosmetic Deals!', 'beauty.png', 'Explore the latest offers on your favorite cosmetics.'],
    ['Beauty Week: Skincare Favorites', 'skincare.png', 'Discover everyday skincare essentials.'],
    ['New Season Fashion Picks', 'fashion.png', 'Refresh your wardrobe with our seasonal selection.'],
    ['Everyday Essentials: Store Highlights', 'essentials.png', 'Explore practical essentials for daily life.'],
    ['Behind the Scenes at Inwan Store', 'editorial.png', 'Meet the team preparing our next store update.'],
  ]
  return Array.from({ length: 13 }, (_, index) => {
    const [title, image, shortDescription] = examples[index % examples.length]
    const draft = emptyNewsDraft()
    draft.category = 'Entertainment'
    draft.image = `/images/news/${image}`
    draft.translations.id = { title: index < examples.length ? title : `${title} — ${index + 1}`, shortDescription, content: index === 0 ? '<p>Celebrate the Mid-Autumn Festival with incredible discounts on all your daily essentials! From household cleaning products to kitchen staples, everything is available at up to <strong>50% off</strong>. Whether you are planning a festive gathering or just restocking your home, this sale is perfect for keeping your household running smoothly without breaking the bank.</p>' : `<p>${shortDescription}</p>` }
    return { ...draft, id: `news-${index + 1}`, createdAt: '2024-08-24T12:30:00.000Z' }
  })
}
