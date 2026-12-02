<script setup lang="ts">
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import UiTableView from '@/components/ui/UiTableView.vue'
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import DecisionFormDialog from '@/components/chat-decision/DecisionFormDialog.vue'
import type { DecisionDraft, DecisionTopic } from '@/data/chatDecisionTree'

definePageMeta({ sidebarRoute: 'page-template-chat-content' })
useHead({ title: 'Chat content decision maker' })
const { topics, saveTopic, removeTopic } = useChatDecisionDemo()
const search = ref('')
const visible = computed(() => topics.value.filter(topic => topic.name.toLowerCase().includes(search.value?.trim().toLowerCase() || '')).map(topic => ({ ...topic, count: topic.node.buttons.length })))
const headers = [
  { title: 'Name', key: 'name', minWidth: 300 },
  { title: 'Total subtopic', key: 'count', minWidth: 180 },
  { title: 'Last updated', key: 'updatedAt', minWidth: 210 },
  { title: 'Action', key: 'action', sortable: false, minWidth: 180 },
]
const formOpen = ref(false)
const editingId = ref<string>()
const formError = ref('')
const initial = ref<DecisionDraft>({ label: '', message: '', type: 'subtopic' })
const deleting = ref<DecisionTopic | null>(null)
const feedback = ref('')
const feedbackOpen = ref(false)
const notify = (message: string) => { feedback.value = message; feedbackOpen.value = true }
const openForm = (topic?: DecisionTopic) => {
  editingId.value = topic?.id
  initial.value = { label: topic?.name || '', message: '', type: 'subtopic' }
  formError.value = ''
  formOpen.value = true
}
const save = (draft: DecisionDraft) => {
  formError.value = saveTopic(draft.label, editingId.value)
  if (formError.value) return
  formOpen.value = false
  notify(editingId.value ? 'Content updated.' : 'Content added.')
}
const deleteTopic = () => {
  if (!deleting.value) return
  removeTopic(deleting.value.id)
  deleting.value = null
  notify('Content and its decision flow deleted.')
}
const formatUpdated = (value: string) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' }).format(new Date(value))
</script>

<template>
  <section>
    <UiSectionHeader title="Chatbot Management" description="Manage your chat content when users start an inquiry in the app.">
      <template #actions><TemplatePrompt template="chatDecision" /><VBtn prepend-icon="ri-add-line" @click="openForm()">Add content</VBtn></template>
    </UiSectionHeader>
    <p class="text-body-2 text-medium-emphasis mb-4">Demo template. Changes stay in this session; no live chatbot is connected.</p>
    <UiTableView title="" :headers="headers" :items="visible" :reset-disabled="!search" @reset-filters="search = ''">
      <template #filters><VTextField v-model="search" label="Search content" placeholder="Search content name..." prepend-inner-icon="ri-search-line" clearable class="ui-table-filter ui-table-filter--search" hide-details /></template>
      <template #item.name="{ item }"><NuxtLink :to="`/page-template/chat-content/${item.id}`" class="text-body-1 font-weight-medium text-primary">{{ item.name }}</NuxtLink></template>
      <template #item.count="{ item }"><span class="text-body-1">{{ item.count }} subtopics</span></template>
      <template #item.updatedAt="{ item }"><span class="text-body-2 text-medium-emphasis">{{ formatUpdated(item.updatedAt) }}</span></template>
      <template #item.action="{ item }"><div class="d-flex gap-3">
        <VBtn icon rounded="sm" size="small" variant="outlined" color="secondary" class="action-btn" :aria-label="`Delete ${item.name}`" @click="deleting = item"><VIcon icon="ri-delete-bin-line" size="20" /><VTooltip activator="parent">Delete content</VTooltip></VBtn>
        <VBtn icon rounded="sm" size="small" variant="outlined" color="secondary" class="action-btn" :aria-label="`Edit ${item.name}`" @click="openForm(item)"><VIcon icon="ri-pencil-line" size="20" /><VTooltip activator="parent">Edit content</VTooltip></VBtn>
        <VBtn icon rounded="sm" size="small" variant="outlined" color="secondary" class="action-btn" :aria-label="`View ${item.name}`" :to="`/page-template/chat-content/${item.id}`"><VIcon icon="ri-eye-line" size="20" /><VTooltip activator="parent">View decision flow</VTooltip></VBtn>
      </div></template>
      <template #no-data><div class="pa-6 text-center"><p class="text-body-1 font-weight-medium">{{ search ? 'No matching content' : 'No chat content yet' }}</p><p class="text-body-2 text-medium-emphasis">{{ search ? 'Try another name or reset your search.' : 'Add content to start a decision flow.' }}</p><VBtn v-if="search" variant="outlined" @click="search = ''">Reset search</VBtn><VBtn v-else @click="openForm()">Add content</VBtn></div></template>
    </UiTableView>
    <DecisionFormDialog v-model="formOpen" kind="topic" :editing="!!editingId" :initial="initial" :server-error="formError" @save="save" />
    <VDialog :model-value="!!deleting" max-width="440" aria-labelledby="delete-content-title" @update:model-value="!$event && (deleting = null)"><VCard>
      <DialogCloseBtn @click="deleting = null" /><VCardTitle id="delete-content-title">Delete content?</VCardTitle>
      <VCardText>Delete “{{ deleting?.name }}” and all its subtopics and messages? This cannot be undone in this session.</VCardText>
      <VCardActions><VBtn variant="outlined" color="secondary" @click="deleting = null">Close</VBtn><VBtn color="error" @click="deleteTopic">Delete</VBtn></VCardActions>
    </VCard></VDialog>
    <VSnackbar v-model="feedbackOpen" color="success">{{ feedback }}</VSnackbar>
  </section>
</template>
