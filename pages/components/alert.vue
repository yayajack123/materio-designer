<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-alert' })
useHead({ title: 'Alert' })

const visible = ref(true)
const alertTypes = ['info', 'success', 'warning', 'error'] as const
const alertVariants = ['tonal', 'outlined', 'flat', 'elevated', 'text'] as const

const previewOpen = ref(true)
const previewType = ref<typeof alertTypes[number]>('info')
const previewVariant = ref<typeof alertVariants[number]>('tonal')
const previewClosable = ref(false)
const previewShowTitle = ref(true)

const previewDirty = computed(() =>
  !previewOpen.value
  || previewType.value !== 'info'
  || previewVariant.value !== 'tonal'
  || previewClosable.value
  || !previewShowTitle.value,
)

const resetPreview = () => {
  previewOpen.value = true
  previewType.value = 'info'
  previewVariant.value = 'tonal'
  previewClosable.value = false
  previewShowTitle.value = true
}

const previewCode = computed(() => {
  const attrs = [
    `type="${previewType.value}"`,
    `variant="${previewVariant.value}"`,
    previewShowTitle.value ? 'title="Review required"' : '',
    previewClosable.value ? 'closable' : '',
  ].filter(Boolean)

  return `<VAlert ${attrs.join(' ')}>\n  Check the details before continuing.\n</VAlert>`
})

const api = [
  { name: 'type / color / variant', type: 'string', description: 'Choose the message severity and visual treatment.' },
  { name: 'title / text', type: 'string', description: 'Provide a concise title and message, or use the default slot.' },
  { name: 'closable / v-model', type: 'boolean', description: 'Allow dismissal and control visibility.' },
]
const accessibility = ['Use a clear message and identify the next action.', 'Do not rely on color alone to communicate severity.', 'Reserve assertive announcements for urgent messages; do not interrupt users for routine information.']
</script>

<template>
  <BaseComponentDoc
    title="Alert"
    description="Display contextual information, warnings, and errors."
    component-name="VAlert"
    source="components/marketing/MarketingBuilder.vue"
    overview="Use alerts for contextual messages."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    preview-stage-layout="block"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VAlert
        v-model="previewOpen"
        :type="previewType"
        :variant="previewVariant"
        :title="previewShowTitle ? 'Review required' : undefined"
        :closable="previewClosable"
      >
        Check the details before continuing.
      </VAlert>
      <div v-if="!previewOpen" class="d-flex justify-center">
        <VBtn variant="text" @click="previewOpen = true">Show alert again</VBtn>
      </div>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewType" label="Type" :items="alertTypes" hide-details />
      <VSelect v-model="previewVariant" label="Variant" :items="alertVariants" hide-details />
      <VSwitch v-model="previewShowTitle" label="Show title" hide-details />
      <VSwitch v-model="previewClosable" label="Closable" hide-details />
    </template>
    <template #variants><div class="d-flex flex-column gap-4"><VAlert type="success" variant="tonal">Changes saved.</VAlert><VAlert type="warning" variant="tonal">Review the missing information.</VAlert><VAlert type="error" variant="tonal">Changes could not be saved.</VAlert></div></template>
    <template #states><VAlert v-model="visible" type="info" variant="tonal" closable>Dismiss this message when finished.</VAlert><VBtn v-if="!visible" variant="text" @click="visible = true">Show alert again</VBtn></template>
  </BaseComponentDoc>
</template>
