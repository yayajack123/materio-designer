<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'
import UiBubble from '@/components/ui/UiBubble.vue'
import type { BubbleVariant } from '@/components/ui/UiBubble.vue'

definePageMeta({ sidebarRoute: 'components-bubble' })
useHead({ title: 'Bubble' })

const variants: { name: BubbleVariant; example: string }[] = [
  { name: 'default', example: 'Please send the invoice here.' },
  { name: 'secondary', example: 'I can share it now.' },
  { name: 'muted', example: 'The order was updated at 10:42.' },
  { name: 'tinted', example: 'You can track the delivery from your order page.' },
  { name: 'outline', example: 'Estimated delivery: Thursday, 2–5 PM.' },
  { name: 'ghost', example: 'Prices include tax and shipping.' },
  { name: 'destructive', example: 'The invoice could not be sent. Please try again.' },
]
const alignment = ref<'start' | 'end'>('start')
const variant = ref<BubbleVariant>('secondary')
const showReaction = ref(false)
const reaction = '<VChip size="small" variant="outlined">Thanks · 1</VChip>'
const previewDirty = computed(() => alignment.value !== 'start' || variant.value !== 'secondary' || showReaction.value)
const previewCode = computed(() => [
  '<script setup lang="ts">',
  "import UiBubble from '@/components/ui/UiBubble.vue'",
  '<\/script>',
  '',
  '<template>',
  '  <div class="d-flex flex-column gap-2 bg-chat-bg pa-4">',
  '    <UiBubble align="end" variant="default">',
  '      Could you send the invoice for order #1042?',
  '    </UiBubble>',
  `    <UiBubble align="${alignment.value}" variant="${variant.value}">`,
  '      I found your order.',
  ...(showReaction.value ? ['      <template #reactions>', `        ${reaction}`, '      </template>'] : []),
  '    </UiBubble>',
  `    <UiBubble align="${alignment.value}" variant="${variant.value}">`,
  '      I’ll send the invoice here in a moment.',
  '    </UiBubble>',
  '  </div>',
  '</template>',
].join('\n'))

function resetPreview() {
  alignment.value = 'start'
  variant.value = 'secondary'
  showReaction.value = false
}

const api = [
  { name: 'align', type: "'start' | 'end'", description: 'Logical alignment in the conversation. Defaults to start.' },
  { name: 'variant', type: variants.map(({ name }) => name).join(' | '), description: 'Surface treatment. Defaults to secondary.' },
  { name: 'default slot', type: 'slot', description: 'Message text or rich content, such as a quoted reply.' },
  { name: 'reactions', type: 'slot', description: 'Optional reaction chips or controls beneath the bubble.' },
]
const accessibility = [
  'Identify senders in the surrounding conversation markup. Alignment and color alone cannot identify who sent a message.',
  'Write errors in the message text. Give interactive reaction controls a descriptive label and expose their pressed state when applicable.',
]
</script>

<template>
  <BaseComponentDoc
    title="Bubble"
    description="Display incoming and outgoing messages using the same bubble styles as Chat List."
    component-name="UiBubble"
    source="components/ui/UiBubble.vue"
    overview="Use bubbles for conversational content, quoted replies, and optional reactions. Keep names, timestamps, and message actions in the surrounding conversation."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    preview-stage-layout="block"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <div class="d-flex flex-column gap-2 bg-chat-bg rounded pa-4" role="group" aria-label="Example order conversation">
        <UiBubble align="end" variant="default">
          <span class="d-sr-only">Customer: </span>Could you send the invoice for order #1042?
        </UiBubble>
        <UiBubble :align="alignment" :variant="variant">
          <span class="d-sr-only">Support: </span>I found your order.
          <template v-if="showReaction" #reactions>
            <VChip size="small" variant="outlined">Thanks · 1</VChip>
          </template>
        </UiBubble>
        <UiBubble :align="alignment" :variant="variant">
          <span class="d-sr-only">Support: </span>I’ll send the invoice here in a moment.
        </UiBubble>
      </div>
    </template>

    <template #preview-controls>
      <VSelect v-model="alignment" label="Reply alignment" :items="['start', 'end']" hide-details />
      <VSelect v-model="variant" label="Reply variant" :items="variants.map(({ name }) => name)" hide-details />
      <VSwitch v-model="showReaction" label="Show reaction" hide-details />
    </template>

    <template #variants>
      <div class="d-flex flex-column gap-4 bg-chat-bg rounded pa-4">
        <div v-for="item in variants" :key="item.name">
          <p class="text-caption text-medium-emphasis mb-1">{{ item.name }}</p>
          <UiBubble :variant="item.name">{{ item.example }}</UiBubble>
        </div>
      </div>
    </template>

    <template #states>
      <div class="bg-chat-bg rounded pa-4">
        <UiBubble variant="destructive">
          <VIcon icon="ri-error-warning-line" size="16" class="me-1" aria-hidden="true" />
          Message failed to send. Check your connection and try again.
        </UiBubble>
      </div>
    </template>
  </BaseComponentDoc>
</template>
