<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-toast' })
useHead({ title: 'Toast' })

const open = ref(false)
const message = ref('Changes saved.')
const color = ref('success')
const show = (nextMessage: string, nextColor: string) => { message.value = nextMessage; color.value = nextColor; open.value = true }

const colors = ['success', 'info', 'warning', 'error'] as const
const locations = ['top end', 'bottom end', 'top', 'bottom'] as const
const timeouts = [
  { title: '2500 ms', value: 2500 },
  { title: '3000 ms', value: 3000 },
  { title: '5000 ms', value: 5000 },
  { title: 'Persistent (-1)', value: -1 },
]

const previewOpen = ref(false)
const previewColor = ref<typeof colors[number]>('success')
const previewLocation = ref<typeof locations[number]>('bottom')
const previewTimeout = ref(3000)
const previewClosable = ref(false)

const previewDirty = computed(() =>
  previewColor.value !== 'success'
  || previewLocation.value !== 'bottom'
  || previewTimeout.value !== 3000
  || previewClosable.value,
)

const resetPreview = () => {
  previewOpen.value = false
  previewColor.value = 'success'
  previewLocation.value = 'bottom'
  previewTimeout.value = 3000
  previewClosable.value = false
}

const previewCode = computed(() => {
  const attrs = [
    'v-model="open"',
    `color="${previewColor.value}"`,
    previewLocation.value !== 'bottom' ? `location="${previewLocation.value}"` : '',
    `:timeout="${previewTimeout.value}"`,
  ].filter(Boolean)

  const closeSlot = previewClosable.value
    ? '\n  <template #actions>\n    <IconBtn aria-label="Dismiss toast" @click="open = false">\n      <VIcon icon="ri-close-line" aria-hidden="true" />\n    </IconBtn>\n  </template>'
    : ''

  return `<VBtn @click="open = true">Show toast</VBtn>\n<VSnackbar ${attrs.join(' ')}>\n  Changes saved.${closeSlot}\n</VSnackbar>`
})

const api = [
  { name: 'v-model', type: 'boolean', description: 'Control visibility of the underlying VSnackbar.' },
  { name: 'color', type: 'string', description: 'Use a semantic color appropriate to the result.' },
  { name: 'timeout', type: 'number', description: 'Set the display duration in milliseconds.' },
  { name: 'default', type: 'slot', description: 'Supply a short result message.' },
]
const accessibility = ['Keep feedback concise and understandable without color.', 'Allow enough time to read the message.', 'Keep important errors available in context rather than only in a toast.']
</script>

<template>
  <BaseComponentDoc
    title="Toast"
    description="Give brief feedback after an action using the project snackbar pattern."
    component-name="VSnackbar"
    source="pages/dashboard-teacher.vue; components/design-system/DesignSystemShowcase.vue"
    overview="Toast feedback uses VSnackbar in this project."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-feedback="previewOpen ? `Toast shown (${previewColor}, ${previewLocation}).` : 'Click Show toast to preview.'"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VBtn :color="previewColor" @click="previewOpen = true">Show toast</VBtn>
      <VSnackbar
        v-model="previewOpen"
        :color="previewColor"
        :location="previewLocation"
        :timeout="previewTimeout"
      >
        Changes saved.
        <template v-if="previewClosable" #actions>
          <IconBtn aria-label="Dismiss toast" @click="previewOpen = false">
            <VIcon icon="ri-close-line" aria-hidden="true" />
          </IconBtn>
        </template>
      </VSnackbar>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewColor" label="Color" :items="colors" hide-details />
      <VSelect v-model="previewLocation" label="Location" :items="locations" hide-details />
      <VSelect v-model="previewTimeout" label="Timeout" :items="timeouts" item-title="title" item-value="value" hide-details />
      <VSwitch v-model="previewClosable" label="Closable" hide-details />
    </template>
    <template #variants>
      <div class="d-flex flex-wrap gap-3">
        <VBtn color="success" @click="show('Changes saved.', 'success')">Success</VBtn>
        <VBtn color="error" @click="show('Changes could not be saved.', 'error')">Error</VBtn>
        <VBtn color="info" @click="show('Your update is ready.', 'info')">Info</VBtn>
      </div>
      <VSnackbar v-model="open" :color="color" :timeout="3000">{{ message }}</VSnackbar>
    </template>
    <template #states><p class="text-body-2 mb-0">The toast closes automatically. Use the Snackbar pattern when a visible action or dismissal control is needed.</p></template>
  </BaseComponentDoc>
</template>
