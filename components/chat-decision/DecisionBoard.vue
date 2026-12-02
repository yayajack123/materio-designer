<script setup lang="ts">
import type { DecisionTopic, DecisionNode, DecisionButton } from '@/data/chatDecisionTree'

const props = defineProps<{ topic: DecisionTopic }>()
const emit = defineEmits<{
  (e: 'rename'): void
  (e: 'message', node: DecisionNode): void
  (e: 'add', node: DecisionNode): void
  (e: 'edit', node: DecisionNode, button: DecisionButton): void
  (e: 'delete', node: DecisionNode, button: DecisionButton): void
  (e: 'back'): void
}>()
const path = ref<string[]>([])
const board = ref<HTMLElement | null>(null)
const columns = computed(() => {
  const result: { node: DecisionNode; terminal: boolean; label: string }[] = [{ node: props.topic.node, terminal: false, label: props.topic.name }]
  for (const id of path.value) {
    const button = result[result.length - 1].node.buttons.find(item => item.id === id)
    if (!button?.child) break
    result.push({ node: button.child, terminal: button.type === 'end', label: button.label })
  }
  return result
})
watch(columns, value => { if (path.value.length >= value.length) path.value = path.value.slice(0, value.length - 1) })
const select = async (button: DecisionButton, level: number) => {
  if (button.type === 'back') {
    if (level === 0) emit('back')
    else path.value = path.value.slice(0, level - 1)
    return
  }
  path.value = [...path.value.slice(0, level), button.id]
  await nextTick()
  const last = board.value?.lastElementChild as HTMLElement | null
  if (last && board.value) board.value.scrollLeft = last.offsetLeft
}
const iconFor = (button: DecisionButton, selected: boolean) => button.type === 'back' ? 'ri-arrow-go-back-line' : button.type === 'end' ? 'ri-chat-forward-line' : selected ? 'ri-folder-5-line' : 'ri-folder-line'
</script>

<template>
  <VCard variant="outlined" class="decision-board">
    <div class="d-flex align-center gap-4 pa-5 border-b">
      <IconBtn aria-label="Edit content name" @click="emit('rename')"><VIcon icon="ri-pencil-line" size="20" /><VTooltip activator="parent">Edit content name</VTooltip></IconBtn>
      <h2 class="text-h4 decision-board__name">{{ topic.name }}</h2>
    </div>
    <div ref="board" class="decision-board__scroll" tabindex="0" role="region" aria-label="Decision flow columns. Scroll horizontally to explore the selected path.">
      <section v-for="(column, level) in columns" :key="column.node.id" class="decision-column" :aria-label="`Level ${level + 1}: ${column.label}`">
        <div class="decision-column__heading text-caption font-weight-medium text-uppercase">
          {{ column.terminal ? 'End conversation' : `${column.node.buttons.length} subtopic${column.node.buttons.length === 1 ? '' : 's'}` }}
        </div>
        <div class="decision-message">
          <VIcon icon="ri-chat-1-line" size="24" />
          <p class="text-body-1 mb-0">{{ column.node.message }}</p>
          <IconBtn :aria-label="`Message actions for level ${level + 1}`" size="small" rounded="sm" class="decision-menu">
            <VIcon icon="ri-more-line" size="20" />
            <VMenu activator="parent"><VList><VListItem title="Edit message" prepend-icon="ri-pencil-line" @click="emit('message', column.node)" /></VList></VMenu>
          </IconBtn>
        </div>
        <div v-for="button in column.node.buttons" :key="button.id" class="decision-row" :class="{ 'decision-row--selected': path[level] === button.id }">
          <VBtn variant="text" color="default" :rounded="0" class="decision-row__select" :aria-pressed="button.type === 'back' ? undefined : path[level] === button.id" @click="select(button, level)">
            <VIcon :icon="iconFor(button, path[level] === button.id)" size="24" class="flex-shrink-0" />
            <span class="text-body-1 font-weight-medium">{{ button.label }}</span>
          </VBtn>
          <IconBtn :aria-label="`Actions for ${button.label}`" size="small" rounded="sm" class="decision-menu">
            <VIcon icon="ri-more-line" size="20" />
            <VMenu activator="parent"><VList>
              <VListItem title="Edit button" prepend-icon="ri-pencil-line" @click="emit('edit', column.node, button)" />
              <VListItem title="Delete button" prepend-icon="ri-delete-bin-line" @click="emit('delete', column.node, button)" />
            </VList></VMenu>
          </IconBtn>
        </div>
        <div v-if="!column.terminal" class="pa-4">
          <p v-if="!column.node.buttons.length" class="text-body-2 text-medium-emphasis mb-4">No buttons yet. Add a button to build this decision.</p>
          <VBtn block variant="outlined" color="primary" @click="emit('add', column.node)">Add button</VBtn>
        </div>
      </section>
    </div>
  </VCard>
</template>

<style scoped>
.decision-board { border-radius: 6px; background: rgb(var(--v-theme-surface)); }
.decision-board__name { overflow-wrap: anywhere; min-inline-size: 0; }
.decision-board__scroll { display: flex; overflow-x: auto; min-block-size: 620px; position: relative; }
.decision-board__scroll:focus-visible { outline: 2px solid rgb(var(--v-theme-primary)); outline-offset: -2px; }
.decision-column { flex: 0 0 320px; inline-size: 320px; border-inline-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.decision-column__heading { padding: 16px 20px; background: rgb(var(--v-table-header-color)); }
.decision-message { display: grid; grid-template-columns: 24px minmax(0, 1fr) 32px; gap: 10px; align-items: start; padding: 16px; border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.decision-message p { white-space: pre-wrap; overflow-wrap: anywhere; }
.decision-row { display: flex; align-items: center; gap: 10px; padding: 16px; border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); background: rgb(var(--v-theme-background)); }
.decision-row--selected { background: rgba(var(--v-theme-primary), 0.12); }
.decision-row__select { flex: 1 1 0; min-inline-size: 0; block-size: auto; min-block-size: 32px; padding: 0; justify-content: start; text-transform: none; border-radius: 0; }
.decision-row__select :deep(.v-btn__content) { display: flex; gap: 12px; white-space: normal; text-align: start; overflow-wrap: anywhere; inline-size: 100%; }
.decision-menu { border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); border-radius: 4px; background: rgb(var(--v-theme-surface)); flex-shrink: 0; }
@media (max-width: 599px) { .decision-board__scroll { min-block-size: 500px; } }
</style>
