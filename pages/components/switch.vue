<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-switch' })
useHead({ title: 'Switch' })

const enabled = ref(false)
const colors = ['primary', 'success', 'warning', 'error'] as const

const previewColor = ref<typeof colors[number]>('primary')
const previewInset = ref(true)
const previewLoading = ref(false)
const previewDisabled = ref(false)

const previewDirty = computed(() =>
  previewColor.value !== 'primary'
  || !previewInset.value
  || previewLoading.value
  || previewDisabled.value,
)

const resetPreview = () => {
  enabled.value = false
  previewColor.value = 'primary'
  previewInset.value = true
  previewLoading.value = false
  previewDisabled.value = false
}

const previewCode = computed(() => {
  const attrs = [
    'v-model="enabled"',
    'label="Enable notifications"',
    previewColor.value !== 'primary' ? `color="${previewColor.value}"` : '',
    !previewInset.value ? ':inset="false"' : '',
    previewLoading.value ? 'loading' : '',
    previewDisabled.value ? 'disabled' : '',
  ].filter(Boolean)

  return `<VSwitch ${attrs.join(' ')} />`
})

const api = [{ name: 'v-model', type: 'boolean', description: 'Current on or off value.' }, { name: 'label / color', type: 'string', description: 'Describe the setting and use semantic theme colors.' }, { name: 'disabled / loading', type: 'boolean', description: 'Indicate unavailable or pending settings.' }]
const accessibility = ['Label the setting, not the action to toggle it.', 'Do not rely on color alone to communicate state.', 'Explain whether changes save immediately and announce failures.']
</script>

<template>
  <BaseComponentDoc
    title="Switch"
    description="Toggle a single setting on or off."
    component-name="VSwitch"
    source="plugins/vuetify/defaults.ts; components/marketing/MarketingBuilder.vue"
    overview="Use a switch for a binary setting. Saving and error handling belong to the parent application."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-feedback="`Notifications: ${enabled ? 'On' : 'Off'}`"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VSwitch
        v-model="enabled"
        label="Enable notifications"
        :color="previewColor"
        :inset="previewInset"
        :loading="previewLoading"
        :disabled="previewDisabled"
        hide-details
      />
    </template>
    <template #preview-controls>
      <VSelect v-model="previewColor" label="Color" :items="colors" hide-details />
      <VSwitch v-model="previewInset" label="Inset" hide-details />
      <VSwitch v-model="previewLoading" label="Loading" hide-details />
      <VSwitch v-model="previewDisabled" label="Disabled" hide-details />
    </template>
    <template #variants><VSwitch v-model="enabled" label="Compact setting" density="compact" color="primary" hide-details /></template>
    <template #states><VSwitch label="Unavailable" disabled hide-details /><VSwitch label="Saving" :model-value="true" loading disabled hide-details /></template>
  </BaseComponentDoc>
</template>
