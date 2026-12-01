<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-snackbar' })
useHead({ title: 'Snackbar' })

const open = ref(false)
const message = ref('Changes saved.')
const color = ref('success')
const show = (nextMessage: string, nextColor: string) => { message.value = nextMessage; color.value = nextColor; open.value = true }

const colors = ['primary', 'success', 'warning', 'error', 'info'] as const
const locations = ['bottom', 'top', 'bottom end', 'top end'] as const
const timeouts = [
  { title: '2000 ms', value: 2000 },
  { title: '4000 ms', value: 4000 },
  { title: '6000 ms', value: 6000 },
  { title: 'Persistent (-1)', value: -1 },
]

const previewOpen = ref(false)
const previewColor = ref<typeof colors[number]>('success')
const previewLocation = ref<typeof locations[number]>('bottom')
const previewTimeout = ref(4000)
const previewShowAction = ref(true)

const previewDirty = computed(() =>
  previewColor.value !== 'success'
  || previewLocation.value !== 'bottom'
  || previewTimeout.value !== 4000
  || !previewShowAction.value,
)

const resetPreview = () => {
  previewOpen.value = false
  previewColor.value = 'success'
  previewLocation.value = 'bottom'
  previewTimeout.value = 4000
  previewShowAction.value = true
}

const previewCode = computed(() => {
  const attrs = [
    'v-model="open"',
    `color="${previewColor.value}"`,
    previewLocation.value !== 'bottom' ? `location="${previewLocation.value}"` : '',
    `:timeout="${previewTimeout.value}"`,
  ].filter(Boolean)

  const actionBlock = previewShowAction.value
    ? '\n  <template #actions>\n    <VBtn variant="text" @click="open = false">Close</VBtn>\n  </template>'
    : ''

  return `<VBtn @click="open = true">Show snackbar</VBtn>\n<VSnackbar ${attrs.join(' ')}>\n  Changes saved.${actionBlock}\n</VSnackbar>`
})

const api = [
  { name: 'v-model', type: 'boolean', description: 'Control snackbar visibility.' },
  { name: 'color / timeout', type: 'string / number', description: 'Set a semantic color and display duration in milliseconds.' },
  { name: 'location', type: 'string', description: 'Choose the snackbar position.' },
  { name: 'actions', type: 'slot', description: 'Provide an optional dismissal or related action.' },
]
const accessibility = ['Keep messages concise and announce the result.', 'Provide enough time to read and activate any action.', 'Do not use temporary messages for information that must remain available.']
</script>

<template>
  <BaseComponentDoc
    title="Snackbar"
    description="Show temporary feedback with an optional action."
    component-name="VSnackbar"
    source="components/design-system/DesignSystemShowcase.vue; pages/account.vue"
    overview="Use snackbars for transient feedback."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-feedback="previewOpen ? `Snackbar active (${previewColor}, ${previewLocation}).` : 'Click Show snackbar to preview.'"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VBtn :color="previewColor" @click="previewOpen = true">Show snackbar</VBtn>
      <VSnackbar
        v-model="previewOpen"
        :color="previewColor"
        :location="previewLocation"
        :timeout="previewTimeout"
      >
        Changes saved.
        <template v-if="previewShowAction" #actions>
          <VBtn variant="text" @click="previewOpen = false">Close</VBtn>
        </template>
      </VSnackbar>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewColor" label="Color" :items="colors" hide-details />
      <VSelect v-model="previewLocation" label="Location" :items="locations" hide-details />
      <VSelect v-model="previewTimeout" label="Timeout" :items="timeouts" item-title="title" item-value="value" hide-details />
      <VSwitch v-model="previewShowAction" label="Show action" hide-details />
    </template>
    <template #variants>
      <div class="d-flex flex-wrap gap-3">
        <VBtn color="success" @click="show('Changes saved.', 'success')">Success</VBtn>
        <VBtn color="error" @click="show('Changes could not be saved.', 'error')">Error</VBtn>
      </div>
      <VSnackbar v-model="open" :color="color" :timeout="4000">
        {{ message }}
        <template #actions>
          <VBtn variant="text" @click="open = false">Close</VBtn>
        </template>
      </VSnackbar>
    </template>
    <template #states><p class="text-body-2 mb-0">A snackbar closes after its timeout or when the user selects Close. Persistent errors should remain visible in context.</p></template>
  </BaseComponentDoc>
</template>
