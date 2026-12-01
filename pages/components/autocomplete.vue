<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'
import UiAutoComplete from '@/components/ui/UiAutoComplete.vue'

definePageMeta({ sidebarRoute: 'components-autocomplete' })
useHead({ title: 'Autocomplete' })

const selected = ref<string | string[] | null>(null)
const remote = ref<string | null>(null)
const options = ['Design', 'Development', 'Research']
const densities = ['default', 'comfortable', 'compact'] as const

const previewDensity = ref<typeof densities[number]>('comfortable')
const previewMultiple = ref(false)
const previewClearable = ref(true)
const previewLoading = ref(false)
const previewDisabled = ref(false)

watch(previewMultiple, isMultiple => {
  if (isMultiple)
    selected.value = typeof selected.value === 'string' ? [selected.value] : []
  else
    selected.value = Array.isArray(selected.value) ? (selected.value[0] ?? null) : selected.value
})

const previewDirty = computed(() =>
  previewDensity.value !== 'comfortable'
  || previewMultiple.value
  || !previewClearable.value
  || previewLoading.value
  || previewDisabled.value,
)

const resetPreview = () => {
  selected.value = null
  previewDensity.value = 'comfortable'
  previewMultiple.value = false
  previewClearable.value = true
  previewLoading.value = false
  previewDisabled.value = false
}

const feedbackText = computed(() => {
  if (Array.isArray(selected.value))
    return `Selected: ${selected.value.length ? selected.value.join(', ') : 'None'}`

  return `Selected: ${selected.value || 'None'}`
})

const previewCode = computed(() => {
  const attrs = [
    'v-model="value"',
    ':items="options"',
    'label="Search category"',
    previewDensity.value !== 'comfortable' ? `density="${previewDensity.value}"` : '',
    previewMultiple.value ? 'multiple' : '',
    previewClearable.value ? 'clearable' : '',
    previewLoading.value ? 'loading' : '',
    previewDisabled.value ? 'disabled' : '',
  ].filter(Boolean)

  return `<VAutocomplete ${attrs.join(' ')} />`
})

const callback = async ({ search, page }: { search: string | null; page: number }) => {
  await new Promise(resolve => setTimeout(resolve, 500))
  const filtered = options.filter(item => item.toLowerCase().includes((search || '').toLowerCase()))

  return { data: filtered, meta: { current_page: page, last_page: 1 } }
}

const api = [
  { name: 'v-model / items', type: 'value / array', description: 'Selected value and locally supplied options for VAutocomplete.' },
  { name: 'callback', type: '({ search, page }) => Promise', description: 'UiAutoComplete expects { data, meta: { current_page, last_page } }; search can be null when cleared.' },
  { name: 'loading / disabled / no-data', type: 'boolean / slot', description: 'Indicate pending work, unavailable input, or empty results.' },
]
const accessibility = ['Provide a label and announce empty results.', 'Test keyboard selection and clearing.', 'Show a useful error when a data source fails.']
</script>

<template>
  <BaseComponentDoc
    title="Autocomplete"
    description="Search and select from local or asynchronous options."
    component-name="VAutocomplete / UiAutoComplete"
    source="components/ui/UiAutoComplete.vue"
    overview="VAutocomplete filters supplied items. UiAutoComplete calls a parent callback with search and page; this demo uses local data and a short simulated delay."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-feedback="feedbackText"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <div class="preview-field">
        <VAutocomplete
          v-model="selected"
          :items="options"
          label="Search category"
          :density="previewDensity"
          :multiple="previewMultiple"
          :clearable="previewClearable"
          :loading="previewLoading"
          :disabled="previewDisabled"
          hide-details
        />
      </div>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewDensity" label="Density" :items="densities" hide-details />
      <VSwitch v-model="previewMultiple" label="Multiple" hide-details />
      <VSwitch v-model="previewClearable" label="Clearable" hide-details />
      <VSwitch v-model="previewLoading" label="Loading" hide-details />
      <VSwitch v-model="previewDisabled" label="Disabled" hide-details />
    </template>
    <template #variants><UiAutoComplete v-model="remote" :callback="callback" label="Search async demo" clearable /><p class="text-body-2 mt-4 mb-0">Selected: {{ remote || 'None' }}. Search for an unknown term to see the empty state.</p></template>
    <template #states><VRow><VCol cols="12" md="6"><VAutocomplete label="Loading" loading :items="[]" /></VCol><VCol cols="12" md="6"><VAutocomplete label="Disabled" disabled :items="options" /></VCol></VRow><p class="text-body-2 text-medium-emphasis mt-4 mb-0">UiAutoComplete currently logs callback errors; the parent must provide error feedback.</p></template>
  </BaseComponentDoc>
</template>

<style scoped>
.preview-field { inline-size: 100%; max-inline-size: 360px; }
</style>
