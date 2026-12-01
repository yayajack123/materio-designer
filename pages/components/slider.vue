<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-slider' })
useHead({ title: 'Slider' })

const value = ref(40)
const range = ref([20, 80])
const modes = [
  { title: 'Single', value: 'single' },
  { title: 'Range', value: 'range' },
] as const
const steps = [1, 5, 10, 25] as const
const thumbLabelOptions = [
  { title: 'On drag', value: 'drag' },
  { title: 'Always', value: 'always' },
  { title: 'Off', value: 'off' },
] as const

const previewMode = ref<'single' | 'range'>('single')
const previewStep = ref<typeof steps[number]>(10)
const previewThumbLabel = ref<'drag' | 'always' | 'off'>('drag')
const previewShowTicks = ref(false)
const previewDisabled = ref(false)
const previewReadonly = ref(false)

const resolvedThumbLabel = computed(() =>
  previewThumbLabel.value === 'always' ? 'always' : previewThumbLabel.value === 'drag',
)

const previewDirty = computed(() =>
  previewMode.value !== 'single'
  || previewStep.value !== 10
  || previewThumbLabel.value !== 'drag'
  || previewShowTicks.value
  || previewDisabled.value
  || previewReadonly.value,
)

const resetPreview = () => {
  value.value = 40
  range.value = [20, 80]
  previewMode.value = 'single'
  previewStep.value = 10
  previewThumbLabel.value = 'drag'
  previewShowTicks.value = false
  previewDisabled.value = false
  previewReadonly.value = false
}

const feedbackText = computed(() =>
  previewMode.value === 'range'
    ? `Range: ${range.value[0]}–${range.value[1]}%`
    : `Opacity: ${value.value}%`,
)

const previewCode = computed(() => {
  const tag = previewMode.value === 'range' ? 'VRangeSlider' : 'VSlider'
  const attrs = [
    previewMode.value === 'range' ? 'v-model="range"' : 'v-model="value"',
    previewMode.value === 'range' ? 'label="Range"' : 'label="Opacity"',
    ':min="0"',
    ':max="100"',
    `:step="${previewStep.value}"`,
    previewThumbLabel.value === 'always' ? 'thumb-label="always"' : previewThumbLabel.value === 'drag' ? 'thumb-label' : '',
    previewShowTicks.value ? 'show-ticks' : '',
    previewDisabled.value ? 'disabled' : '',
    previewReadonly.value ? 'readonly' : '',
  ].filter(Boolean)

  return `<${tag} ${attrs.join(' ')} />`
})

const api = [
  { name: 'v-model', type: 'number', description: 'Current value; VRangeSlider uses a pair of values.' },
  { name: 'min / max / step', type: 'number', description: 'Define the allowed range and increments.' },
  { name: 'label / thumb-label', type: 'string / boolean | string', description: 'Label the control and optionally show the current value.' },
  { name: 'disabled / readonly', type: 'boolean', description: 'Prevent changes to an unavailable or read-only value.' },
]
const accessibility = ['Provide a visible label and meaningful range.', 'Support keyboard adjustments and show the current value.', 'Offer a precise input when small increments matter.']
</script>

<template>
  <BaseComponentDoc
    title="Slider"
    description="Adjust a value or range within defined limits."
    component-name="VSlider / VRangeSlider"
    source="plugins/vuetify/defaults.ts; components/marketing/MarketingElementProperties.vue"
    overview="Use sliders for bounded values."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    preview-stage-layout="block"
    :preview-feedback="feedbackText"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VRangeSlider
        v-if="previewMode === 'range'"
        v-model="range"
        label="Range"
        :min="0"
        :max="100"
        :step="previewStep"
        :thumb-label="resolvedThumbLabel"
        :show-ticks="previewShowTicks"
        :disabled="previewDisabled"
        :readonly="previewReadonly"
        hide-details
      />
      <VSlider
        v-else
        v-model="value"
        label="Opacity"
        :min="0"
        :max="100"
        :step="previewStep"
        :thumb-label="resolvedThumbLabel"
        :show-ticks="previewShowTicks"
        :disabled="previewDisabled"
        :readonly="previewReadonly"
        hide-details
      />
    </template>
    <template #preview-controls>
      <VSelect v-model="previewMode" label="Mode" :items="modes" item-title="title" item-value="value" hide-details />
      <VSelect v-model="previewStep" label="Step" :items="steps" hide-details />
      <VSelect v-model="previewThumbLabel" label="Thumb label" :items="thumbLabelOptions" item-title="title" item-value="value" hide-details />
      <VSwitch v-model="previewShowTicks" label="Show ticks" hide-details />
      <VSwitch v-model="previewDisabled" label="Disabled" hide-details />
      <VSwitch v-model="previewReadonly" label="Readonly" hide-details />
    </template>
    <template #variants><VRangeSlider v-model="range" label="Range" :min="0" :max="100" :step="10" thumb-label /><p class="text-body-2 mb-0">Range: {{ range[0] }}–{{ range[1] }}</p></template>
    <template #states><VSlider label="Unavailable" :model-value="40" disabled /></template>
  </BaseComponentDoc>
</template>
