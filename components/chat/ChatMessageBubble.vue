<script setup lang="ts">
import type { ChatImageAttachment, ChatInvoice, ChatMessage, ChatProduct } from './chatTypes'

defineProps<{
  message: ChatMessage
  customerName: string
  compact?: boolean
}>()

const emit = defineEmits<{
  (e: 'reply', message: ChatMessage): void
  (e: 'delete', message: ChatMessage): void
  (e: 'view-product', product: ChatProduct): void
  (e: 'view-invoice', invoice: ChatInvoice): void
  (e: 'view-image', image: ChatImageAttachment): void
}>()

function invoiceStatusColor(status: ChatInvoice['status']) {
  if (status === 'Finished') return 'success'
  if (status === 'Processing') return 'info'
  return 'warning'
}
</script>

<template>
  <div
    class="chat-msg-group"
    :class="{ 'is-outgoing': message.outgoing, 'is-compact': compact }"
  >
    <div
      v-if="message.outgoing && message.senderName"
      class="chat-sender-label mb-1 text-end"
    >
      {{ message.senderName }}
    </div>

    <div
      class="chat-msg-row"
      :class="{ 'is-outgoing': message.outgoing }"
    >
      <!-- Bubble -->
      <div
        v-if="message.deletedBy"
        class="chat-bubble chat-bubble--deleted"
      >
        <VIcon
          icon="ri-close-circle-line"
          size="16"
          class="flex-shrink-0"
          aria-hidden="true"
        />
        <span class="font-italic">This message is deleted by {{ message.deletedBy }}</span>
      </div>

      <div
        v-else
        class="chat-bubble"
        :class="{
          'chat-bubble--outgoing': message.outgoing,
          'chat-bubble--incoming': !message.outgoing,
        }"
      >
        <!-- Quoted reply -->
        <div
          v-if="message.reply"
          class="chat-reply-quote mb-2"
        >
          <div class="chat-reply-sender font-weight-medium">
            {{ message.reply.senderName }}
          </div>
          <div class="chat-reply-snippet">
            {{ message.reply.snippet }}
          </div>
        </div>

        <!-- Image attachments -->
        <div
          v-if="message.images?.length"
          class="chat-image-grid"
          :class="{ 'mb-2': message.text || message.products?.length || message.invoice }"
        >
          <VBtn
            v-for="img in message.images"
            :key="img.id"
            variant="text"
            color="default"
            rounded="md"
            class="chat-image-btn pa-0"
            :aria-label="`Preview ${img.alt}`"
            @click="emit('view-image', img)"
          >
            <VImg
              :src="img.url"
              :alt="img.alt"
              :width="compact ? 160 : 240"
              :height="compact ? 160 : 240"
              cover
              class="chat-image-thumb"
            />
          </VBtn>
        </div>

        <!-- Product card attachments -->
        <div
          v-if="message.products?.length"
          class="d-flex flex-column ga-2"
          :class="{ 'mb-2': message.text || message.invoice }"
        >
          <VCard
            v-for="product in message.products"
            :key="product.id"
            variant="outlined"
            color="surface"
            class="chat-attachment-card pa-3"
          >
            <div class="d-flex align-center ga-3">
              <VImg
                :src="product.image"
                :alt="product.name"
                width="56"
                height="56"
                cover
                class="rounded flex-grow-0 flex-shrink-0"
              />
              <div class="min-w-0 flex-grow-1">
                <div class="text-body-2 font-weight-medium text-high-emphasis text-truncate">
                  {{ product.name }}
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ product.variant }}
                </div>
                <div class="text-body-2 font-weight-semibold text-primary tabular-nums mt-1">
                  {{ product.price }}
                </div>
              </div>
              <VBtn
                v-if="!compact"
                size="small"
                variant="outlined"
                color="primary"
                rounded="pill"
                class="flex-shrink-0"
                @click="emit('view-product', product)"
              >
                See Details
              </VBtn>
            </div>
            <VBtn
              v-if="compact"
              size="x-small"
              variant="outlined"
              color="primary"
              rounded="pill"
              block
              class="mt-2"
              @click="emit('view-product', product)"
            >
              See Details
            </VBtn>
          </VCard>
        </div>

        <!-- Invoice card attachment -->
        <VCard
          v-if="message.invoice"
          variant="outlined"
          color="surface"
          class="chat-attachment-card pa-3"
          :class="{ 'mb-2': message.text }"
        >
          <div class="d-flex align-center ga-3">
            <VImg
              :src="message.invoice.image"
              :alt="message.invoice.id"
              width="56"
              height="56"
              cover
              class="rounded flex-grow-0 flex-shrink-0"
            />
            <div class="min-w-0 flex-grow-1">
              <VChip
                :color="invoiceStatusColor(message.invoice.status)"
                variant="tonal"
                size="x-small"
                class="mb-1"
              >
                {{ message.invoice.status }}
              </VChip>
              <div class="text-body-2 font-weight-medium text-high-emphasis text-truncate tabular-nums">
                {{ message.invoice.id }}
              </div>
              <div class="text-body-2 font-weight-semibold text-primary tabular-nums">
                {{ message.invoice.total }}
              </div>
            </div>
            <VBtn
              v-if="!compact"
              size="small"
              variant="outlined"
              color="primary"
              rounded="pill"
              class="flex-shrink-0"
              @click="emit('view-invoice', message.invoice)"
            >
              See Details
            </VBtn>
          </div>
          <VBtn
            v-if="compact"
            size="x-small"
            variant="outlined"
            color="primary"
            rounded="pill"
            block
            class="mt-2"
            @click="emit('view-invoice', message.invoice)"
          >
            See Details
          </VBtn>
        </VCard>

        <!-- Message text -->
        <div
          v-if="message.text"
          class="chat-bubble-text"
        >
          {{ message.text }}
        </div>
      </div>

      <!-- Hover / Focus-visible floating side actions (per Figma 15397:176362) -->
      <div
        v-if="!message.deletedBy"
        class="chat-hover-actions"
      >
        <VBtn
          icon
          variant="text"
          color="default"
          size="small"
          class="chat-action-pill"
          :aria-label="`Reply to ${message.outgoing ? (message.senderName || 'Admin') : customerName}`"
          @click="emit('reply', message)"
        >
          <VIcon
            icon="ri-reply-line"
            size="18"
            aria-hidden="true"
          />
          <VTooltip
            activator="parent"
            location="top"
          >
            Reply
          </VTooltip>
        </VBtn>

        <VBtn
          v-if="message.outgoing"
          icon
          variant="text"
          color="default"
          size="small"
          class="chat-action-pill chat-action-pill--danger"
          aria-label="Delete message"
          @click="emit('delete', message)"
        >
          <VIcon
            icon="ri-delete-bin-line"
            size="18"
            aria-hidden="true"
          />
          <VTooltip
            activator="parent"
            location="top"
          >
            Delete
          </VTooltip>
        </VBtn>
      </div>
    </div>

    <!-- Timestamp -->
    <div
      class="chat-msg-meta mt-1"
      :class="{ 'justify-end': message.outgoing }"
    >
      <span class="chat-msg-time">{{ message.time }}</span>
    </div>
  </div>
</template>

<style scoped>
.chat-msg-group {
  align-self: flex-start;
  max-width: 82%;
}

.chat-msg-group.is-outgoing {
  align-self: flex-end;
}

.chat-msg-group.is-compact {
  max-width: 92%;
}

.chat-sender-label {
  font-size: 0.75rem;
  line-height: 1.25;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

.chat-msg-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.chat-msg-row.is-outgoing {
  flex-direction: row-reverse;
}

.chat-bubble {
  padding: 10px 16px;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(var(--v-shadow-key-umbra-color), 0.1);
  overflow-wrap: anywhere;
  min-width: 0;
}

.chat-bubble--incoming {
  background: rgb(var(--v-theme-surface));
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
  border-top-left-radius: 2px;
}

.chat-bubble--outgoing {
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  border-top-right-radius: 2px;
}

.chat-bubble--deleted {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(var(--v-theme-on-surface), 0.08);
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  font-size: 0.875rem;
}

.chat-bubble-text {
  font-size: 0.9375rem;
  line-height: 1.45;
  white-space: pre-wrap;
  color: inherit;
}

.chat-reply-quote {
  border-inline-start: 2px solid currentColor;
  padding-inline-start: 8px;
  color: inherit;
  opacity: 0.92;
}

.chat-reply-sender {
  font-size: 0.75rem;
  line-height: 1.3;
  color: inherit;
}

.chat-reply-snippet {
  font-size: 0.75rem;
  line-height: 1.35;
  color: inherit;
  opacity: 0.88;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.chat-image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chat-image-btn {
  height: auto !important;
  min-width: 0 !important;
  border-radius: 6px !important;
  overflow: hidden;
}

.chat-image-btn :deep(.v-btn__overlay) {
  border-radius: 6px !important;
}

.chat-image-thumb {
  border-radius: 6px !important;
}

.chat-image-btn:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.chat-attachment-card {
  min-width: 268px;
  background: rgb(var(--v-theme-surface)) !important;
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity)) !important;
}

.is-compact .chat-attachment-card {
  min-width: 204px;
}

/* Hover / focus-within side actions */
.chat-hover-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding-block-start: 2px;
  transition: opacity 160ms cubic-bezier(0.23, 1, 0.32, 1);
}

@media (hover: hover) and (pointer: fine) {
  .chat-hover-actions {
    opacity: 0;
    pointer-events: none;
  }

  .chat-msg-group:hover .chat-hover-actions,
  .chat-msg-group:focus-within .chat-hover-actions {
    opacity: 1;
    pointer-events: auto;
  }
}

.chat-action-pill {
  width: 32px !important;
  height: 32px !important;
  border-radius: 999px !important;
  background-color: rgba(var(--v-theme-on-surface), 0.1) !important;
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity)) !important;
  transition: background-color 150ms cubic-bezier(0.23, 1, 0.32, 1), color 150ms cubic-bezier(0.23, 1, 0.32, 1), transform 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.chat-action-pill :deep(.v-btn__overlay) {
  opacity: 0 !important;
}

.chat-action-pill:active {
  transform: scale(0.95);
}

@media (hover: hover) and (pointer: fine) {
  .chat-action-pill:hover {
    background-color: rgba(var(--v-theme-on-surface), 0.18) !important;
    color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity)) !important;
  }

  .chat-action-pill--danger:hover {
    background-color: rgba(var(--v-theme-error), 0.14) !important;
    color: rgb(var(--v-theme-error)) !important;
  }
}

.chat-action-pill:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.chat-msg-meta {
  display: flex;
  align-items: center;
  gap: 4px;
}

.chat-msg-time {
  font-size: 0.75rem;
  line-height: 1.25;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

@media (prefers-reduced-motion: reduce) {
  .chat-hover-actions,
  .chat-action-pill {
    transition: none;
  }

  .chat-action-pill:active {
    transform: none;
  }
}

@media (max-width: 767px) {
  .chat-msg-group {
    max-width: 94%;
  }

  .chat-attachment-card {
    min-width: 0;
  }
}
</style>
