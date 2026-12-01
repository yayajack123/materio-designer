import { cloneNewsDraft, createNewsFixtures, type NewsDraft, type NewsItem } from '@/utils/newsTemplate'

export function useNewsTemplateDemo() {
  const news = useState<NewsItem[]>('news-template-items', createNewsFixtures)
  const feedback = useState('news-template-feedback', () => '')
  const categories = ['Entertainment']
  const getNews = (id: string) => news.value.find(item => item.id === id)
  const saveNews = (draft: NewsDraft, id?: string) => {
    const existing = id ? getNews(id) : undefined
    if (id && !existing) throw new Error('This news item no longer exists.')
    const item: NewsItem = { ...cloneNewsDraft(draft), id: existing?.id ?? crypto.randomUUID(), createdAt: existing?.createdAt ?? new Date().toISOString() }
    news.value = existing ? news.value.map(value => value.id === item.id ? item : value) : [item, ...news.value]
    feedback.value = existing ? 'News changes saved for this session.' : 'News added for this session.'
    return item
  }
  const deleteNews = (id: string) => { news.value = news.value.filter(item => item.id !== id) }
  return { news, categories, feedback, getNews, saveNews, deleteNews }
}
