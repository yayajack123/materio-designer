<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-dialog' })
useHead({ title: 'Dialog' })

const open = ref(false)
const confirmed = ref('No action yet.')
const widths = [420, 520, 680] as const

const previewMaxWidth = ref<typeof widths[number]>(520)
const previewPersistent = ref(false)
const previewScrollable = ref(false)

const previewDirty = computed(() =>
  previewMaxWidth.value !== 520
  || previewPersistent.value
  || previewScrollable.value,
)

const resetPreview = () => {
  open.value = false
  previewMaxWidth.value = 520
  previewPersistent.value = false
  previewScrollable.value = false
  confirmed.value = 'No action yet.'
}

const previewCode = computed(() => {
  const attrs = [
    'v-model="open"',
    `:max-width="${previewMaxWidth.value}"`,
    previewPersistent.value ? 'persistent' : '',
    previewScrollable.value ? 'scrollable' : '',
    'aria-labelledby="confirmation-title"',
  ].filter(Boolean)

  return `<VDialog ${attrs.join(' ')}>\n  <VCard>\n    <DialogCloseBtn @click="open = false" />\n    <VCardTitle id="confirmation-title">Confirm action?</VCardTitle>\n    <VCardText>Review the details before continuing.</VCardText>\n    <VCardActions>\n      <VBtn color="secondary" variant="outlined" @click="open = false">Cancel</VBtn>\n      <VBtn color="primary" @click="confirm">Confirm</VBtn>\n    </VCardActions>\n  </VCard>\n</VDialog>`
})

const api = [{ name: 'v-model / max-width', type: 'boolean / string | number', description: 'Control visibility and constrain the dialog width.' }, { name: 'persistent', type: 'boolean', description: 'Prevent dismissal by outside click or Escape only when necessary.' }, { name: 'activator / default', type: 'slots', description: 'Connect a trigger and supply dialog content.' }]
const accessibility = ['Use a clear title and focusable close action.', 'Return focus to the trigger after closing.', 'Support Escape unless an explicit decision is required.']
</script>

<template>
  <BaseComponentDoc
    title="Dialog"
    description="Request attention for a focused task or confirmation."
    component-name="VDialog"
    source="components/dialogs/ConfirmDialog.vue"
    overview="Use VDialog for short, focused interactions. The parent owns visibility and the result."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-feedback="confirmed"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VBtn @click="open = true">Open confirmation</VBtn>
      <VDialog
        v-model="open"
        :max-width="previewMaxWidth"
        :persistent="previewPersistent"
        :scrollable="previewScrollable"
        aria-labelledby="dialog-demo-title"
        aria-describedby="dialog-demo-description"
      >
        <VCard>
          <DialogCloseBtn @click="open = false" />
          <VCardTitle id="dialog-demo-title">Mark journal as sent?</VCardTitle>
          <VCardText id="dialog-demo-description">
            <p class="mb-0">
              Confirm that the journal for Putu Pradhira Armandana has been shared manually. This uses one send and does not send a message.
            </p>
            <p v-if="previewScrollable" class="mt-4 mb-0 text-medium-emphasis">
              Scrollable mode keeps header and action buttons fixed while long dialog content scrolls inside VCardText.
            </p>
          </VCardText>
          <VCardActions>
            <VBtn color="secondary" variant="outlined" @click="open = false; confirmed = 'Cancelled.'">Cancel</VBtn>
            <VBtn color="primary" @click="open = false; confirmed = 'Marked as sent in this demo.'">Mark as sent</VBtn>
          </VCardActions>
        </VCard>
      </VDialog>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewMaxWidth" label="Max width (px)" :items="widths" hide-details />
      <VSwitch v-model="previewPersistent" label="Persistent" hide-details />
      <VSwitch v-model="previewScrollable" label="Scrollable" hide-details />
    </template>
    <template #variants><p class="text-body-2 mb-0">Use confirmation dialogs for decisions and form dialogs for focused editing. Both reuse VDialog and VCard.</p></template>
    <template #states><VBtn disabled>Unavailable action</VBtn><p class="text-body-2 text-medium-emphasis mt-4 mb-0">Disable the trigger when the action is unavailable and explain why in context.</p></template>
  </BaseComponentDoc>
</template>
