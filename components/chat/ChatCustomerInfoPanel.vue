<script setup lang="ts">
import type { ChatConversation } from './chatTypes'
import { getInitials } from './chatTypes'

defineProps<{
  customer: ChatConversation
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()
</script>

<template>
  <aside
    class="chat-info-panel"
    aria-label="Customer information"
  >
    <div class="d-flex justify-end mb-2">
      <IconBtn
        aria-label="Close customer information"
        @click="emit('close')"
      >
        <VIcon icon="ri-close-line" />
      </IconBtn>
    </div>

    <div class="d-flex flex-column align-center text-center mb-6">
      <VAvatar
        size="84"
        color="primary"
        variant="tonal"
        class="mb-4"
      >
        <VImg
          v-if="customer.avatar"
          :src="customer.avatar"
          :alt="customer.name"
          cover
        />
        <span
          v-else
          class="text-h4 font-weight-medium"
        >{{ getInitials(customer.name) }}</span>
      </VAvatar>
      <div class="text-h6 font-weight-medium">
        {{ customer.name }}
      </div>
      <div class="text-body-2 text-medium-emphasis">
        {{ customer.since }}
      </div>
      <VChip
        size="x-small"
        color="primary"
        variant="tonal"
        class="mt-2"
      >
        {{ customer.role }}
      </VChip>
    </div>

    <VDivider class="mb-5" />

    <div>
      <div class="text-overline text-disabled mb-2">
        PERSONAL INFORMATION
      </div>

      <VList
        density="compact"
        class="pa-0 bg-transparent"
      >
        <VListItem class="px-2">
          <template #prepend>
            <VIcon
              icon="ri-mail-line"
              size="20"
              class="me-3 text-medium-emphasis"
              aria-hidden="true"
            />
          </template>
          <VListItemTitle class="text-body-2 text-wrap">
            {{ customer.email }}
          </VListItemTitle>
        </VListItem>

        <VListItem class="px-2">
          <template #prepend>
            <VIcon
              icon="ri-phone-line"
              size="20"
              class="me-3 text-medium-emphasis"
              aria-hidden="true"
            />
          </template>
          <VListItemTitle class="text-body-2 tabular-nums">
            {{ customer.phone }}
          </VListItemTitle>
        </VListItem>
      </VList>
    </div>
  </aside>
</template>

<style scoped>
.chat-info-panel {
  width: 320px;
  flex: 0 0 320px;
  padding: 20px;
  background: rgb(var(--v-theme-surface));
  border-inline-start: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  overflow-y: auto;
}

@media (max-width: 1199px) {
  .chat-info-panel {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    z-index: 20;
    width: min(320px, 100%);
    box-shadow: -4px 0 16px rgba(var(--v-shadow-key-umbra-color), 0.12);
  }
}
</style>
