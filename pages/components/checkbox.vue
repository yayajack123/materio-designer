<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-checkbox' })
useHead({ title: 'Checkbox' })

const selected = ref<string[]>([])
const accepted = ref(false)
const colors = ['primary', 'success', 'warning', 'error'] as const
const densities = ['default', 'comfortable', 'compact'] as const

const previewColor = ref<typeof colors[number]>('primary')
const previewDensity = ref<typeof densities[number]>('default')
const previewIndeterminate = ref(false)
const previewError = ref(false)
const previewDisabled = ref(false)

const previewDirty = computed(() =>
  previewColor.value !== 'primary'
  || previewDensity.value !== 'default'
  || previewIndeterminate.value
  || previewError.value
  || previewDisabled.value,
)

const resetPreview = () => {
  accepted.value = false
  previewColor.value = 'primary'
  previewDensity.value = 'default'
  previewIndeterminate.value = false
  previewError.value = false
  previewDisabled.value = false
}

const feedbackText = computed(() => {
  if (previewIndeterminate.value)
    return 'State: Indeterminate'

  return `State: ${accepted.value ? 'Selected' : 'Not selected'}`
})

const previewCode = computed(() => {
  const attrs = [
    'v-model="accepted"',
    'label="Receive updates"',
    previewColor.value !== 'primary' ? `color="${previewColor.value}"` : '',
    previewDensity.value !== 'default' ? `density="${previewDensity.value}"` : '',
    previewIndeterminate.value ? 'indeterminate' : '',
    previewError.value ? 'error-messages="Select this option to continue."' : '',
    previewDisabled.value ? 'disabled' : '',
  ].filter(Boolean)

  return `<VCheckbox ${attrs.join(' ')} />`
})

const api = [{ name: 'v-model / value', type: 'boolean | array / unknown', description: 'Bind a single selection or an array of selected values.' }, { name: 'label / disabled / indeterminate', type: 'string / boolean', description: 'Describe the choice and show its availability or partial state.' }, { name: 'rules / error-messages', type: 'array / string', description: 'Validate choices and explain errors.' }]
const accessibility = ['Use a descriptive label for each checkbox.', 'Group related choices with a fieldset and legend.', 'Expose validation messages in text.']
</script>

<template>
  <BaseComponentDoc
    title="Checkbox"
    description="Select one or more independent options."
    component-name="VCheckbox"
    source="plugins/vuetify/icons.ts; components/design-system/DesignSystemShowcase.vue"
    overview="Use checkboxes for independent choices or a single boolean value."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-feedback="feedbackText"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VCheckbox
        v-model="accepted"
        label="Receive updates"
        :color="previewColor"
        :density="previewDensity"
        :indeterminate="previewIndeterminate"
        :error-messages="previewError ? 'Select this option to continue.' : undefined"
        :disabled="previewDisabled"
        hide-details="auto"
      />
    </template>
    <template #preview-controls>
      <VSelect v-model="previewColor" label="Color" :items="colors" hide-details />
      <VSelect v-model="previewDensity" label="Density" :items="densities" hide-details />
      <VSwitch v-model="previewIndeterminate" label="Indeterminate" hide-details />
      <VSwitch v-model="previewError" label="Error state" hide-details />
      <VSwitch v-model="previewDisabled" label="Disabled" hide-details />
    </template>
    <template #variants><fieldset class="border rounded pa-4"><legend class="text-body-1">Topics</legend><VCheckbox v-for="item in ['Design', 'Research', 'Development']" :key="item" v-model="selected" :label="item" :value="item" hide-details /></fieldset><p class="text-body-2 mt-4 mb-0">Selected: {{ selected.join(', ') || 'None' }}</p></template>
    <template #states><VCheckbox label="Partially selected" indeterminate hide-details /><VCheckbox label="Unavailable" disabled hide-details /><VCheckbox label="Required agreement" error-messages="Select this option to continue." /></template>
  </BaseComponentDoc>
</template>
