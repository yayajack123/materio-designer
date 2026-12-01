# News template and rich text editor

## Goal and scope

Implement the News list, add, and edit screens from the Inwan Store Figma News section (`28954:188810`, frames `28842:52717`, `28842:52994`, `28842:53112`) inside Materio Designer. Preserve the existing Materio shell, Poppins, semantic brand colors, and shared components. The user selected Tiptap instead of adding CKEditor, and a horizontally scrolling table on mobile. Document the actual engine as Rich text editor.

## Implementation

- `pages/page-template/news/index.vue`, `create.vue`, and `[id].vue` provide list and add/edit routes.
- `components/news/NewsForm.vue` reuses UiSectionHeader, VForm, VTabs, VSelect, VTextField, outlined VCard, and UiAttachment. Desktop uses an 8/4 grid with 24px gutter; mobile stacks.
- `composables/useNewsTemplateDemo.ts` owns session-only CRUD; `utils/newsTemplate.ts` owns types, fixtures, cloning, and validation. No API, account, or publishing integration is implied.
- Reuse and extend `@core/components/TiptapEditor.vue` for labeled HTML input, formatting, lists, headings, alignment, link/image dialogs, undo/redo, readonly/disabled, and errors. Reuse installed Tiptap extensions; do not add dependencies or label Tiptap as CKEditor.
- `pages/components/rich-text-editor.vue` uses BaseComponentDoc, live examples, states, API, and accessibility notes. Update navigation, contracts, component guides, template prompt, and generated manifest.

## Data and interactions

News contains id, category, createdAt, image URL/data string, and English/Indonesia/Mandarin translations (title, shortDescription, content HTML). Default editing language is Indonesia, as in Figma. A title and nonempty content are required for any started translation; at least one translation must be complete. Optional translations stay optional. Listing falls back to a populated title, and search matches stored titles/category before pagination. Category fixtures use Entertainment, the category shown in Figma. No status workflow is added.

Save commits a cloned draft and encodes a newly selected cover only for the session demo. Discard restores the initial snapshot. Back navigation prompts before discarding changed drafts. Unknown IDs show a clear return action. Delete requires a named confirmation and updates the list with snackbar feedback. The list uses UiTableView and a VDataTable in its table slot to retain explicit pagination control and disable automatic mobile stacking.

## Design mapping

- Page title: text-h4. Card/section title: text-h5. News title: text-body-1 medium. Category/date/supporting text: text-body-2 and medium emphasis.
- Cards: surface, outlined, 12px radius, pa-6. Primary, on-surface, background, error, and existing border opacity provide colors. No new palette or type tokens.
- Table: existing header tokens, 20px horizontal cell padding, 8px vertical padding without nested vertical padding. Figma's 90px square thumbnails remain 90px, making rows grow naturally; do not invent a row density token.
- Cover: UiAttachment with JPEG/PNG, 500 KiB maximum and recommended 1:1 ratio. The edit frame's helper says 2:1 but both visual areas are square; use the square/add-screen treatment consistently.
- Download the five list photos and editorial example image to public/images/news. Keep row photos dynamic through demo records. Reuse bundled Remix icons for existing controls rather than replacing the Materio shell with Inwan branding.
- Rich-text toolbar wraps on mobile, with visible keyboard focus and state labels. No extra animation; dialogs follow existing accessibility patterns.

## Risks and validation

The user additionally requested local inline images. The editor image dialog defaults to a UiAttachment local picker, with an Image URL alternative. JPEG/PNG/WebP files up to maxImageSize (default 5 MiB) are decoded and encoded as data URLs for the local demo. Cancel/unmount invalidates pending reads so an old selection cannot insert into another draft. This is separate from the 500 KiB News cover field.

- Tiptap's existing component needs a stronger public contract and scoped styles; preserve its modelValue/placeholder/isDivider API. Existing ProductDescriptionEditor is out of scope.
- HTML emitted by the editor is content, not a general HTML sanitizer. Do not render arbitrary stored HTML through v-html in the News list; document backend sanitation for a future publishing integration.
- Validate fixture/model rules, translation drafts, URL handling, and empty rich text with focused tests. Run pnpm verify, relevant build, and link/diff checks; if the local pnpm registry issue recurs, run its constituent tools directly and report the limitation.
- Browser review: list/search/clear/pagination, add/edit/save/delete/discard, invalid ID, language switching, file validation, toolbar and preview, desktop/mobile, light/dark, focus and reduced motion behavior.
