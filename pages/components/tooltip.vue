<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-tooltip' })
useHead({ title: 'Tooltip' })

const locations = ['top', 'bottom', 'start', 'end'] as const
const delays = [0, 200, 500] as const

const previewLocation = ref<typeof locations[number]>('top')
const previewDelay = ref<typeof delays[number]>(0)
const previewDisabled = ref(false)

const previewDirty = computed(() =>
  previewLocation.value !== 'top'
  || previewDelay.value !== 0
  || previewDisabled.value,
)

const resetPreview = () => {
  previewLocation.value = 'top'
  previewDelay.value = 0
  previewDisabled.value = false
}

const previewCode = computed(() => {
  const attrs = [
    'activator="parent"',
    `location="${previewLocation.value}"`,
    previewDelay.value > 0 ? `:open-delay="${previewDelay.value}"` : '',
    previewDisabled.value ? 'disabled' : '',
  ].filter(Boolean)

  return `<IconBtn aria-label="Edit item">\n  <VIcon icon="ri-pencil-line" aria-hidden="true" />\n  <VTooltip ${attrs.join(' ')}>Edit item</VTooltip>\n</IconBtn>`
})

const api = [
  { name: 'activator', type: 'string | element', description: 'Connect the tooltip to its trigger; use parent for a nested tooltip.' },
  { name: 'location', type: 'string', description: 'Choose the preferred placement relative to the trigger.' },
  { name: 'open-delay / close-delay', type: 'number | string', description: 'Control hover opening and closing delay when needed.' },
  { name: 'disabled', type: 'boolean', description: 'Prevent the tooltip from opening.' },
]
const accessibility = ['Give icon-only controls an accessible name independent of the tooltip.', 'Keep tooltip text brief and available on keyboard focus.', 'Do not put essential instructions or interactive controls inside a tooltip.']
</script>

<template>
  <BaseComponentDoc
    title="Tooltip"
    description="Show a short hint for a control on hover or focus."
    component-name="VTooltip / IconBtn"
    source="plugins/vuetify/defaults.ts; components/design-system/DesignSystemShowcase.vue"
    overview="Use tooltips for supplementary hints."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    preview-feedback="Hover or focus the icon button to test the tooltip."
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <IconBtn aria-label="Edit item">
        <VIcon icon="ri-pencil-line" aria-hidden="true" />
        <VTooltip
          activator="parent"
          :location="previewLocation"
          :open-delay="previewDelay"
          :disabled="previewDisabled"
        >
          Edit item
        </VTooltip>
      </IconBtn>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewLocation" label="Location" :items="locations" hide-details />
      <VSelect v-model="previewDelay" label="Open delay (ms)" :items="delays" hide-details />
      <VSwitch v-model="previewDisabled" label="Disabled" hide-details />
    </template>
    <template #variants><div class="d-flex flex-wrap gap-3"><VBtn variant="outlined">Top<VTooltip activator="parent" location="top">Top placement</VTooltip></VBtn><VBtn variant="outlined">Bottom<VTooltip activator="parent" location="bottom">Bottom placement</VTooltip></VBtn></div></template>
    <template #states><VBtn variant="outlined">Tooltip disabled<VTooltip activator="parent" disabled>Unavailable</VTooltip></VBtn><p class="text-body-2 text-medium-emphasis mt-4 mb-0">A disabled tooltip does not open.</p></template>
  </BaseComponentDoc>
</template>
