<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-chips' })
useHead({ title: 'Chips' })

const visible = ref(true)
const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'error'] as const
const variants = ['tonal', 'flat', 'outlined', 'elevated', 'text'] as const
const sizes = ['x-small', 'small', 'default', 'large'] as const

const previewOpen = ref(true)
const previewColor = ref<typeof colors[number]>('success')
const previewVariant = ref<typeof variants[number]>('tonal')
const previewSize = ref<typeof sizes[number]>('default')
const previewPrependIcon = ref(false)
const previewClosable = ref(false)
const previewDisabled = ref(false)

const previewDirty = computed(() =>
  !previewOpen.value
  || previewColor.value !== 'success'
  || previewVariant.value !== 'tonal'
  || previewSize.value !== 'default'
  || previewPrependIcon.value
  || previewClosable.value
  || previewDisabled.value,
)

const resetPreview = () => {
  previewOpen.value = true
  previewColor.value = 'success'
  previewVariant.value = 'tonal'
  previewSize.value = 'default'
  previewPrependIcon.value = false
  previewClosable.value = false
  previewDisabled.value = false
}

const previewCode = computed(() => {
  const attrs = [
    `color="${previewColor.value}"`,
    `variant="${previewVariant.value}"`,
    previewSize.value !== 'default' ? `size="${previewSize.value}"` : '',
    previewPrependIcon.value ? 'prepend-icon="ri-checkbox-circle-line"' : '',
    previewClosable.value ? 'closable' : '',
    previewDisabled.value ? 'disabled' : '',
  ].filter(Boolean)

  return `<VChip ${attrs.join(' ')}>Published</VChip>`
})

const api = [
  { name: 'color / variant', type: 'string', description: 'Choose a semantic color and visual treatment.' },
  { name: 'size / prepend-icon', type: 'string', description: 'Set the chip size and an optional supporting icon.' },
  { name: 'closable / v-model', type: 'boolean', description: 'Allow a chip to be removed and control its visibility.' },
  { name: 'disabled', type: 'boolean', description: 'Prevent interaction when a chip is unavailable.' },
]
const accessibility = ['Use text as well as color to communicate status.', 'Give removable chips a clear context and accessible removal action.', 'Use interactive chips only when they perform an action.']
</script>

<template>
  <BaseComponentDoc
    title="Chips"
    description="Show compact labels, statuses, and removable selections."
    component-name="VChip"
    source="components/marketing/MarketingTemplateDetailsDrawer.vue"
    overview="Use chips for compact labels."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VChip
        v-model="previewOpen"
        :color="previewColor"
        :variant="previewVariant"
        :size="previewSize"
        :prepend-icon="previewPrependIcon ? 'ri-checkbox-circle-line' : undefined"
        :closable="previewClosable"
        :disabled="previewDisabled"
        close-label="Remove Published chip"
      >
        Published
      </VChip>
      <VBtn v-if="!previewOpen" size="small" variant="text" @click="previewOpen = true">Restore chip</VBtn>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewColor" label="Color" :items="colors" hide-details />
      <VSelect v-model="previewVariant" label="Variant" :items="variants" hide-details />
      <VSelect v-model="previewSize" label="Size" :items="sizes" hide-details />
      <VSwitch v-model="previewPrependIcon" label="Prepend icon" hide-details />
      <VSwitch v-model="previewClosable" label="Closable" hide-details />
      <VSwitch v-model="previewDisabled" label="Disabled" hide-details />
    </template>
    <template #variants><div class="d-flex flex-wrap gap-3"><VChip color="primary" variant="flat">Primary</VChip><VChip color="info" variant="outlined">In review</VChip><VChip color="warning" variant="tonal">Pending</VChip></div></template>
    <template #states><div class="d-flex flex-wrap align-center gap-3"><VChip v-model="visible" closable close-label="Remove Design filter">Design</VChip><VBtn v-if="!visible" size="small" variant="text" @click="visible = true">Restore filter</VBtn><VChip disabled>Unavailable</VChip></div></template>
  </BaseComponentDoc>
</template>
