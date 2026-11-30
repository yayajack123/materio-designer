<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'
definePageMeta({ sidebarRoute: 'components-dialog' })
useHead({ title: 'Dialog' })
const open = ref(false)
const confirmed = ref('No action yet.')
const usage = `<VDialog v-model="open" aria-labelledby="confirmation-title">
  <VCard>
    <DialogCloseBtn @click="open = false" />
    <VCardTitle id="confirmation-title">Confirm action?</VCardTitle>
    <VCardText>Review the details before continuing.</VCardText>
    <VCardActions>
      <VBtn color="secondary" variant="outlined" @click="open = false">Cancel</VBtn>
      <VBtn color="primary" @click="confirm">Confirm</VBtn>
    </VCardActions>
  </VCard>
</VDialog>`
const api = [{ name: 'v-model / max-width', type: 'boolean / string | number', description: 'Control visibility and constrain the dialog width.' }, { name: 'persistent', type: 'boolean', description: 'Prevent dismissal by outside click or Escape only when necessary.' }, { name: 'activator / default', type: 'slots', description: 'Connect a trigger and supply dialog content.' }]
const accessibility = ['Use a clear title and focusable close action.', 'Return focus to the trigger after closing.', 'Support Escape unless an explicit decision is required.']
</script>
<template>
  <BaseComponentDoc title="Dialog" description="Request attention for a focused task or confirmation." component-name="VDialog" source="components/dialogs/ConfirmDialog.vue" overview="Use VDialog for short, focused interactions. The parent owns visibility and the result." :usage="usage" :api="api" :accessibility="accessibility">
    <template #preview>
      <VBtn @click="open = true">Open confirmation</VBtn>
      <p role="status" class="text-body-2 mt-4 mb-0">{{ confirmed }}</p>
      <VDialog v-model="open" aria-labelledby="dialog-demo-title" aria-describedby="dialog-demo-description">
        <VCard>
          <DialogCloseBtn @click="open = false" />
          <VCardTitle id="dialog-demo-title">Mark journal as sent?</VCardTitle>
          <VCardText id="dialog-demo-description">Confirm that the journal for Putu Pradhira Armandana has been shared manually. This uses one send and does not send a message.</VCardText>
          <VCardActions>
            <VBtn color="secondary" variant="outlined" @click="open = false; confirmed = 'Cancelled.'">Cancel</VBtn>
            <VBtn color="primary" @click="open = false; confirmed = 'Marked as sent in this demo.'">Mark as sent</VBtn>
          </VCardActions>
        </VCard>
      </VDialog>
    </template>
    <template #variants><p class="text-body-2 mb-0">Use confirmation dialogs for decisions and form dialogs for focused editing. Both reuse VDialog and VCard.</p></template>
    <template #states><VBtn disabled>Unavailable action</VBtn><p class="text-body-2 text-medium-emphasis mt-4 mb-0">Disable the trigger when the action is unavailable and explain why in context.</p></template>
  </BaseComponentDoc>
</template>
