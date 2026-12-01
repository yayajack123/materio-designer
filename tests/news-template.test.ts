import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cloneNewsDraft, createNewsFixtures, emptyNewsDraft, hasRichTextContent, newsDate, newsTitle, searchNews, validateNewsDraft } from '../utils/newsTemplate'
import { isAllowedEditorUrl } from '../utils/richText'

test('editor-empty HTML, comments and whitespace cannot satisfy required content', () => {
  for (const value of ['', '<p><br></p>', '<ul><li><p>&nbsp;</p></li></ul>', '<!-- x -->', '<p>\u200b</p>', '<script>alert(1)</script>']) assert.equal(hasRichTextContent(value), false)
  assert.equal(hasRichTextContent('<p>News <strong>update</strong></p>'), true)
})
test('one complete translation is sufficient; started translations must have a title and content', () => {
  const draft = emptyNewsDraft()
  assert.ok(validateNewsDraft(draft).category)
  draft.category = 'Entertainment'
  assert.equal(validateNewsDraft(draft).language, 'id')
  draft.translations.id = { title: 'News', shortDescription: '', content: '<p>Update</p>' }
  assert.deepEqual(validateNewsDraft(draft), {})
  draft.translations.en.shortDescription = 'Started English translation'
  assert.deepEqual(validateNewsDraft(draft), { language: 'en', title: 'Enter a title for this translation.' })
  draft.translations.en.title = 'Update'
  assert.ok(validateNewsDraft(draft).content)
})
test('draft clones isolate translation edits and discard snapshots', () => {
  const original = createNewsFixtures()[0]
  const clone = cloneNewsDraft(original)
  clone.translations.id.title = 'Changed'
  assert.notEqual(original.translations.id.title, clone.translations.id.title)
  assert.equal(cloneNewsDraft(original).translations.id.title, original.translations.id.title)
})
test('search considers all stored titles and category before pagination', () => {
  const items = createNewsFixtures()
  items[0].translations.en.title = 'English headline'
  assert.equal(searchNews(items, ' ENGLISH headline ').length, 1)
  assert.equal(searchNews(items, 'entertainment').length, 13)
  assert.equal(searchNews(items, 'missing').length, 0)
  assert.equal(newsTitle(items[0]), items[0].translations.id.title)
  assert.match(newsDate(items[0].createdAt), /24 Aug 2024, 20:30/)
})
test('link/image dialogs reject unsafe URLs and constrain mailto to links', () => {
  for (const value of ['javascript:alert(1)', 'data:text/html,test', '//other.example', 'bad url', 'https://exa\nmple.com/']) assert.equal(isAllowedEditorUrl(value, true), false)
  assert.equal(isAllowedEditorUrl('https://example.com/image.png', true), true)
  assert.equal(isAllowedEditorUrl('/images/news/festival.png', true), true)
  assert.equal(isAllowedEditorUrl('mailto:news@example.com'), true)
  assert.equal(isAllowedEditorUrl('mailto:news@example.com', true), false)
})
