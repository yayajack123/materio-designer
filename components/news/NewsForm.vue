<script setup lang="ts">
import { onBeforeRouteLeave } from 'vue-router'
import TiptapEditor from '@core/components/TiptapEditor.vue'
import type { Attachment } from '@/types/attachment'
import { attachmentToDataUrl } from '@/utils/attachments'
import { cloneNewsDraft, emptyNewsDraft, validateNewsDraft, type NewsDraft, type NewsItem, type NewsLanguage } from '@/utils/newsTemplate'

const props = defineProps<{ item?: NewsItem; categories: string[] }>()
const emit = defineEmits<{ save: [draft: NewsDraft] }>()
const draft = ref(props.item ? cloneNewsDraft(props.item) : emptyNewsDraft())
const initial = cloneNewsDraft(draft.value)
const language = ref<NewsLanguage>('id')
const languages = [{ value: 'en', label: 'English' }, { value: 'id', label: 'Indonesia' }, { value: 'zh', label: 'Mandarin' }]
const createInitialImage = (): Attachment[] => initial.image ? [{ id: 'news-cover', source: 'remote', name: 'News cover', mimeType: 'image/png', url: initial.image }] : []
const attachments = ref<Attachment[]>(createInitialImage())
const attachmentRef = ref<{ resetValidation: () => void } | null>(null)
const attachmentErrors = ref<string[]>([])
const submitted = ref(false)
const saving = ref(false)
const saveError = ref('')
const discardOpen = ref(false)
const leaveOpen = ref(false)
let resolveLeave: ((value: boolean) => void) | null = null
let saved = false
const validation = computed(() => submitted.value ? validateNewsDraft(draft.value) : {})
const dirty = computed(() => JSON.stringify(draft.value) !== JSON.stringify(initial) || attachments.value.length !== createInitialImage().length || attachments.value.some(item => item.source === 'local'))
const reset = () => {
  draft.value = cloneNewsDraft(initial)
  attachments.value = createInitialImage()
  attachmentRef.value?.resetValidation()
  attachmentErrors.value = []
  saveError.value = ''
  submitted.value = false
  discardOpen.value = false
}
const save = async () => {
  if (saving.value) return
  submitted.value = true
  const result = validateNewsDraft(draft.value)
  if (result.language) language.value = result.language
  if (Object.keys(result).length || attachmentErrors.value.length) return
  saving.value = true
  saveError.value = ''
  try {
    const image = await attachmentToDataUrl(attachments.value[0])
    const payload = cloneNewsDraft(draft.value)
    payload.image = image
    saved = true
    emit('save', payload)
  }
  catch (error) {
    saved = false
    saveError.value = error instanceof Error ? error.message : 'Could not save this news item. Try again.'
  }
  finally { saving.value = false }
}
onBeforeRouteLeave(() => {
  if (!dirty.value || saved) return true
  leaveOpen.value = true
  return new Promise<boolean>(resolve => { resolveLeave = resolve })
})
const finishLeave = (leave: boolean) => {
  resolveLeave?.(leave)
  resolveLeave = null
  leaveOpen.value = false
}
watch(leaveOpen, value => { if (!value && resolveLeave) finishLeave(false) })
</script>

<template>
  <section>
    <UiSectionHeader :title="item ? 'Edit news' : 'Add news'" :description="item ? undefined : 'Complete the form below to add a news item.'" title-class="text-h4" :back="{ name: 'page-template-news' }" class="mb-6">
      <template #actions><div class="d-flex flex-wrap gap-3"><TemplatePrompt template="news" /><VBtn variant="outlined" :disabled="saving || !dirty" @click="discardOpen = true">Discard</VBtn><VBtn prepend-icon="ri-check-line" :loading="saving" :disabled="saving" @click="save">{{ item ? 'Save changes' : 'Save' }}</VBtn></div></template>
    </UiSectionHeader>
    <VAlert v-if="saveError" type="error" variant="tonal" class="mb-6">{{ saveError }}</VAlert>
    <VForm :validate-on="submitted ? 'input' : 'submit'" @submit.prevent="save">
      <VRow>
        <VCol cols="12" md="8">
          <VCard variant="outlined" class="news-form-card bg-surface pa-6">
            <div class="d-flex align-center gap-2 mb-6"><VAvatar color="primary" variant="tonal" rounded size="32"><VIcon icon="ri-book-read-line" size="20" aria-hidden="true" /></VAvatar><h2 class="text-h5">Basic info</h2></div>
            <VSelect v-model="draft.category" :items="categories" label="News category" :disabled="saving" :error-messages="validation.category ? [validation.category] : []" class="mb-6" />
            <VTabs v-model="language" class="v-tabs-bordered mb-6" aria-label="News content language"><VTab v-for="tab in languages" :key="tab.value" :value="tab.value">{{ tab.label }}</VTab></VTabs>
            <div class="d-flex flex-column gap-6">
              <VTextField v-model="draft.translations[language].title" label="Title" :disabled="saving" :error-messages="validation.language === language && validation.title ? [validation.title] : []" />
              <VTextField v-model="draft.translations[language].shortDescription" label="Short description" :disabled="saving" />
              <ClientOnly><TiptapEditor :key="language" v-model="draft.translations[language].content" label="Content" placeholder="Description" :disabled="saving" :error-messages="validation.language === language && validation.content ? [validation.content] : []" /><template #fallback><VSkeletonLoader type="paragraph" aria-label="Loading content editor" /></template></ClientOnly>
            </div>
            <p class="text-caption text-medium-emphasis mt-4 mb-0">Add a title and content in at least one language. Other translations are optional.</p>
          </VCard>
        </VCol>
        <VCol cols="12" md="4">
          <VCard variant="outlined" class="news-form-card bg-surface pa-6">
            <div class="d-flex align-center gap-2 mb-6"><VAvatar color="primary" variant="tonal" rounded size="32"><VIcon icon="ri-settings-3-line" size="20" aria-hidden="true" /></VAvatar><h2 class="text-h5">Settings</h2></div>
            <UiAttachment ref="attachmentRef" v-model="attachments" class="news-cover" label="News image" kind="image" accept="image/jpeg,image/png" :max-file-size="500 * 1024" :aspect-ratio="1" :busy="saving" hint="JPG or PNG, recommended ratio 1:1, maximum 500 KB." @errors="attachmentErrors = $event" />
          </VCard>
          <p class="text-caption text-medium-emphasis mt-4">Demo changes are kept for this page session.</p>
        </VCol>
      </VRow>
    </VForm>
    <VDialog v-model="discardOpen" :transition="false" aria-labelledby="discard-news-title"><VCard><DialogCloseBtn @click="discardOpen = false" /><VCardTitle id="discard-news-title">Discard changes?</VCardTitle><VCardText>Restore the news item to its initial values?</VCardText><VCardActions><VBtn variant="outlined" color="secondary" @click="discardOpen = false">Cancel</VBtn><VBtn @click="reset">Discard changes</VBtn></VCardActions></VCard></VDialog>
    <VDialog v-model="leaveOpen" :transition="false" aria-labelledby="leave-news-title"><VCard><DialogCloseBtn @click="finishLeave(false)" /><VCardTitle id="leave-news-title">Leave without saving?</VCardTitle><VCardText>Your unsaved news changes will be lost.</VCardText><VCardActions><VBtn variant="outlined" color="secondary" @click="finishLeave(false)">Keep editing</VBtn><VBtn @click="finishLeave(true)">Leave page</VBtn></VCardActions></VCard></VDialog>
  </section>
</template>

<style scoped>
.news-form-card { border-radius: 12px; }
.news-cover :deep(.ui-attachment__picker), .news-cover :deep(.ui-attachment__image-picker) { aspect-ratio: 1; max-block-size: none; min-block-size: 0; }
</style>
