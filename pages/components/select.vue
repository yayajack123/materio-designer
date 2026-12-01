<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-select' })
useHead({ title: 'Select' })

const selected = ref<string | string[] | null>(null)
const multiple = ref<string[]>([])
const options = ['Design', 'Development', 'Research']
const variants = ['outlined', 'filled', 'underlined'] as const
const densities = ['default', 'comfortable', 'compact'] as const

const previewVariant = ref<typeof variants[number]>('outlined')
const previewDensity = ref<typeof densities[number]>('comfortable')
const previewMultiple = ref(false)
const previewChips = ref(false)
const previewClearable = ref(true)
const previewDisabled = ref(false)

watch(previewMultiple, isMultiple => {
  if (isMultiple)
    selected.value = typeof selected.value === 'string' ? [selected.value] : []
  else
    selected.value = Array.isArray(selected.value) ? (selected.value[0] ?? null) : selected.value
})

const previewDirty = computed(() =>
  previewVariant.value !== 'outlined'
  || previewDensity.value !== 'comfortable'
  || previewMultiple.value
  || previewChips.value
  || !previewClearable.value
  || previewDisabled.value,
)

const resetPreview = () => {
  selected.value = null
  previewVariant.value = 'outlined'
  previewDensity.value = 'comfortable'
  previewMultiple.value = false
  previewChips.value = false
  previewClearable.value = true
  previewDisabled.value = false
}

const feedbackText = computed(() => {
  if (Array.isArray(selected.value))
    return `Selected: ${selected.value.length ? selected.value.join(', ') : 'None'}`

  return `Selected: ${selected.value || 'None'}`
})

const previewCode = computed(() => {
  const attrs = [
    'v-model="selected"',
    ':items="options"',
    'label="Category"',
    previewVariant.value !== 'outlined' ? `variant="${previewVariant.value}"` : '',
    previewDensity.value !== 'comfortable' ? `density="${previewDensity.value}"` : '',
    previewMultiple.value ? 'multiple' : '',
    previewChips.value ? 'chips' : '',
    previewClearable.value ? 'clearable' : '',
    previewDisabled.value ? 'disabled' : '',
  ].filter(Boolean)

  return `<VSelect ${attrs.join(' ')} />`
})

const api = [
  { name: 'v-model', type: 'value | array | null', description: 'Selected value; multiple mode uses an array.' },
  { name: 'items / item-title / item-value', type: 'array / string', description: 'Options and fields used for labels and values.' },
  { name: 'multiple / clearable / disabled / rules', type: 'boolean / array', description: 'Control selection, clearing, availability, and validation.' },
]
const accessibility = ['Provide a visible label.', 'Use keyboard arrows and Enter to select an option.', 'Explain validation errors in text.']
</script>

<template>
  <BaseComponentDoc
    title="Select"
    description="Choose from a known list of options."
    component-name="VSelect"
    source="plugins/vuetify/defaults.ts"
    overview="Use VSelect for a fixed set of choices. The project defaults to outlined, comfortable fields."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-feedback="feedbackText"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <div class="preview-field">
        <VSelect
          v-model="selected"
          :items="options"
          label="Category"
          :variant="previewVariant"
          :density="previewDensity"
          :multiple="previewMultiple"
          :chips="previewChips"
          :clearable="previewClearable"
          :disabled="previewDisabled"
          hide-details
        />
      </div>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewVariant" label="Variant" :items="variants" hide-details />
      <VSelect v-model="previewDensity" label="Density" :items="densities" hide-details />
      <VSwitch v-model="previewMultiple" label="Multiple" hide-details />
      <VSwitch v-model="previewChips" label="Chips" hide-details />
      <VSwitch v-model="previewClearable" label="Clearable" hide-details />
      <VSwitch v-model="previewDisabled" label="Disabled" hide-details />
    </template>
    <template #variants><VSelect v-model="multiple" :items="options" label="Multiple categories" multiple chips /><p class="text-body-2 mt-4 mb-0">{{ multiple.length }} selected</p></template>
    <template #states><VRow><VCol cols="12" md="6"><VSelect label="Unavailable" :items="options" disabled /></VCol><VCol cols="12" md="6"><VSelect label="Required category" :items="options" error-messages="Choose a category." /></VCol></VRow></template>
  </BaseComponentDoc>
</template>

<style scoped>
.preview-field { inline-size: 100%; max-inline-size: 360px; }
</style>
