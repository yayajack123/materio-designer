<script setup lang="ts">
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import DecisionBoard from '@/components/chat-decision/DecisionBoard.vue'
import DecisionFormDialog from '@/components/chat-decision/DecisionFormDialog.vue'
import type { DecisionNode, DecisionButton, DecisionDraft } from '@/data/chatDecisionTree'

definePageMeta({ sidebarRoute: 'page-template-chat-content' })
useHead({ title: 'Chat content details' })
const route = useRoute()
const router = useRouter()
const { getTopic, getNode, saveTopic, saveMessage, saveButton, removeButton } = useChatDecisionDemo()
const topicId = computed(() => String(route.params.id))
const topic = computed(() => getTopic(topicId.value))
const formOpen = ref(false)
const formKind = ref<'topic' | 'message' | 'button'>('button')
const targetNodeId = ref('')
const targetButtonId = ref<string>()
const initial = ref<DecisionDraft>({ label: '', message: '', type: 'subtopic' })
const formError = ref('')
const feedback = ref('')
const feedbackOpen = ref(false)
const deleting = ref<{ nodeId: string; button: DecisionButton } | null>(null)
const conversion = ref<DecisionDraft | null>(null)
const notify = (message: string) => { feedback.value = message; feedbackOpen.value = true }
const openForm = (kind: 'topic' | 'message' | 'button', node?: DecisionNode, button?: DecisionButton) => {
  formKind.value = kind
  targetNodeId.value = node?.id || ''
  targetButtonId.value = button?.id
  initial.value = { label: kind === 'topic' ? topic.value?.name || '' : button?.label || '', message: node?.message || '', type: button?.type || 'subtopic' }
  formError.value = ''
  formOpen.value = true
}
const commit = (draft: DecisionDraft) => {
  let success = false
  if (formKind.value === 'topic') {
    formError.value = saveTopic(draft.label, topicId.value)
    success = !formError.value
  }
  else if (formKind.value === 'message') success = saveMessage(topicId.value, targetNodeId.value, draft.message)
  else success = saveButton(topicId.value, targetNodeId.value, draft, targetButtonId.value)
  if (!success) { formError.value ||= 'This content is no longer available. Close this dialog and try again.'; return }
  formOpen.value = false
  conversion.value = null
  notify('Changes saved.')
}
const save = (draft: DecisionDraft) => {
  const button = getNode(topicId.value, targetNodeId.value)?.buttons.find(item => item.id === targetButtonId.value)
  const losesContent = button?.type !== draft.type && button?.child && (draft.type === 'back' || (draft.type === 'end' && button.child.buttons.length > 0))
  if (formKind.value === 'button' && losesContent) { conversion.value = draft; return }
  commit(draft)
}
const deleteButton = () => {
  if (!deleting.value) return
  removeButton(topicId.value, deleting.value.nodeId, deleting.value.button.id)
  deleting.value = null
  notify('Button and its child content deleted.')
}
const closeConversion = () => { conversion.value = null }
</script>

<template>
  <section>
    <UiSectionHeader title="Detail Topics" description="Manage the messages and decisions in this chat topic." back="/page-template/chat-content" back-label="Back to chat content" />
    <template v-if="topic">
      <p class="text-body-2 text-medium-emphasis mb-4">Select a subtopic to open its next level. Changes apply to this session’s demo only.</p>
      <DecisionBoard :key="topic.id" :topic="topic" @rename="openForm('topic')" @message="openForm('message', $event)" @add="openForm('button', $event)" @edit="(node, button) => openForm('button', node, button)" @delete="(node, button) => deleting = { nodeId: node.id, button }" @back="router.push('/page-template/chat-content')" />
    </template>
    <VAlert v-else type="info" variant="tonal" title="Content not found">This demo content may have been deleted or reset.<template #append><VBtn to="/page-template/chat-content" variant="outlined">Back to content</VBtn></template></VAlert>

    <DecisionFormDialog v-model="formOpen" :kind="formKind" :editing="formKind !== 'button' || !!targetButtonId" :initial="initial" :server-error="formError" @save="save" />
    <VDialog :model-value="!!deleting" max-width="440" aria-labelledby="delete-button-title" @update:model-value="!$event && (deleting = null)"><VCard>
      <DialogCloseBtn @click="deleting = null" /><VCardTitle id="delete-button-title">Delete button?</VCardTitle>
      <VCardText>Delete “{{ deleting?.button.label }}”{{ deleting?.button.child ? ' and all its child messages and buttons' : '' }}? This cannot be undone in this session.</VCardText>
      <VCardActions><VBtn variant="outlined" color="secondary" @click="deleting = null">Close</VBtn><VBtn color="error" @click="deleteButton">Delete</VBtn></VCardActions>
    </VCard></VDialog>
    <VDialog :model-value="!!conversion" max-width="440" aria-labelledby="convert-button-title" @update:model-value="!$event && closeConversion()"><VCard>
      <DialogCloseBtn @click="closeConversion" /><VCardTitle id="convert-button-title">Change button type?</VCardTitle>
      <VCardText>Changing “{{ conversion?.label }}” to {{ conversion?.type }} removes its child {{ conversion?.type === 'back' ? 'messages and buttons' : 'buttons' }}. Continue?</VCardText>
      <VCardActions><VBtn variant="outlined" color="secondary" @click="closeConversion">Keep editing</VBtn><VBtn color="primary" @click="conversion && commit(conversion)">Change type</VBtn></VCardActions>
    </VCard></VDialog>
    <VSnackbar v-model="feedbackOpen" color="success">{{ feedback }}</VSnackbar>
  </section>
</template>
