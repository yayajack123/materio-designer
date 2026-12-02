<script setup lang="ts">
import type { DecisionDraft } from '@/data/chatDecisionTree'

const props = defineProps<{ modelValue: boolean; kind: 'topic' | 'message' | 'button'; editing?: boolean; initial: DecisionDraft; serverError?: string }>()
const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void; (e: 'save', draft: DecisionDraft): void }>()
const draft = reactive<DecisionDraft>({ label: '', message: '', type: 'subtopic' })
const submitted = ref(false)
watch(() => props.modelValue, open => { if (open) { Object.assign(draft, props.initial); submitted.value = false } })
const title = computed(() => props.kind === 'message' ? 'Edit message' : `${props.editing ? 'Edit' : 'Add'} ${props.kind === 'topic' ? 'content' : 'button'}`)
const typeHint = computed(() => ({ subtopic: 'Opens a child topic with its own message and buttons.', back: 'Returns the user to the previous topic.', end: 'Ends the decision flow so the user can describe their inquiry with text and images in the app.' })[draft.type])
const submit = () => {
  submitted.value = true
  if (!(props.kind === 'message' ? draft.message.trim() : draft.label.trim())) return
  emit('save', { ...draft, label: draft.label.trim(), message: draft.message.trim() })
}
</script>

<template>
  <VDialog :model-value="modelValue" max-width="560" aria-labelledby="decision-form-title" @update:model-value="emit('update:modelValue', $event)">
    <VCard>
      <DialogCloseBtn @click="emit('update:modelValue', false)" />
      <VCardTitle id="decision-form-title">{{ title }}</VCardTitle>
      <VForm @submit.prevent="submit">
        <VCardText class="d-flex flex-column gap-5 px-6 pt-2 pb-6">
          <VAlert v-if="serverError" type="error" variant="tonal">{{ serverError }}</VAlert>
          <VTextarea v-if="kind === 'message'" v-model="draft.message" label="Description" rows="4" auto-grow autofocus :error-messages="submitted && !draft.message.trim() ? ['Enter a message.'] : []" />
          <VTextField v-else v-model="draft.label" :label="kind === 'topic' ? 'Content name' : 'Button name'" autofocus :error-messages="submitted && !draft.label.trim() ? ['Enter a name.'] : []" />
          <VSelect v-if="kind === 'button'" v-model="draft.type" label="Button type" :items="[{ title: 'Subtopic', value: 'subtopic' }, { title: 'Back', value: 'back' }, { title: 'End', value: 'end' }]" :hint="typeHint" persistent-hint />
        </VCardText>
        <VCardActions class="px-6 py-4 gap-3 justify-end flex-wrap bg-grey-50"><VBtn variant="outlined" color="secondary" @click="emit('update:modelValue', false)">Close</VBtn><VBtn type="submit" color="primary" variant="flat">{{ editing ? 'Save changes' : 'Save' }}</VBtn></VCardActions>
      </VForm>
    </VCard>
  </VDialog>
</template>
