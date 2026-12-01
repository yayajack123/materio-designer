<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-tabs' })
useHead({ title: 'Tabs' })

const activeTab = ref('details')
const verticalTab = ref('details')
const stateTab = ref('available')
const tabs = [
  { value: 'details', label: 'Details', text: 'Details panel: use tabs for related content within one context.' },
  { value: 'activity', label: 'Activity', text: 'Activity panel: changing tabs updates the visible panel without leaving the page.' },
  { value: 'settings', label: 'Settings', text: 'Settings panel: keep each tab label short and descriptive.' },
]

const directions = ['horizontal', 'vertical'] as const
const previewDirection = ref<typeof directions[number]>('horizontal')
const previewGrow = ref(false)
const previewShowArrows = ref(true)
const previewDisableSettings = ref(false)

watch(previewDisableSettings, disabled => {
  if (disabled && activeTab.value === 'settings')
    activeTab.value = 'details'
})

const previewDirty = computed(() =>
  previewDirection.value !== 'horizontal'
  || previewGrow.value
  || !previewShowArrows.value
  || previewDisableSettings.value,
)

const resetPreview = () => {
  activeTab.value = 'details'
  previewDirection.value = 'horizontal'
  previewGrow.value = false
  previewShowArrows.value = true
  previewDisableSettings.value = false
}

const previewCode = computed(() => {
  const attrs = [
    'v-model="activeTab"',
    previewDirection.value !== 'horizontal' ? `direction="${previewDirection.value}"` : '',
    previewGrow.value ? 'grow' : '',
    !previewShowArrows.value ? ':show-arrows="false"' : '',
    'aria-label="Item sections"',
  ].filter(Boolean)

  return `<VTabs ${attrs.join(' ')}>\n  <VTab value="details">Details</VTab>\n  <VTab value="activity">Activity</VTab>\n  <VTab value="settings"${previewDisableSettings.value ? ' disabled' : ''}>Settings</VTab>\n</VTabs>\n<VWindow v-model="activeTab">\n  <VWindowItem value="details">Item details</VWindowItem>\n  <VWindowItem value="activity">Item activity</VWindowItem>\n  <VWindowItem value="settings">Item settings</VWindowItem>\n</VWindow>`
})

const api = [
  { name: 'v-model', type: 'string | number', description: 'Selected tab value. Share it with the matching VWindow or VTabsWindow panel container.' },
  { name: 'VTab value', type: 'string | number', description: 'Unique value matching the corresponding content panel.' },
  { name: 'direction', type: 'horizontal | vertical', description: 'Horizontal is the default. Builder navigation uses a vertical treatment on desktop.' },
  { name: 'disabled', type: 'boolean on VTab', description: 'Prevents selecting an unavailable tab. Explain why content is unavailable when needed.' },
  { name: 'show-arrows', type: 'boolean', description: 'Project VTabs defaults enable slide-group arrows when tabs overflow.' },
  { name: 'default', type: 'slot', description: 'Contains VTab items. Keep panels separate and synchronize their model.' },
]
const accessibility = ['Give the tab list an accessible label describing its content group.', 'Keep tab labels short and meaningful; do not use icons as the only label.', 'Test keyboard focus and arrow-key navigation, with the selected panel matching the focused action.', 'For navigation to separate pages, use route links rather than local tabs.']
</script>

<template>
  <BaseComponentDoc
    title="Tabs"
    description="Switch related panels while keeping the same page context."
    component-name="VTabs / VTab / VWindow"
    source="components/ui/UiTableView.vue; components/marketing/MarketingBuilder.vue; plugins/vuetify/defaults.ts"
    overview="The project uses bordered tabs for query views and responsive panel navigation in the builder. Keep selected state in the parent and connect each value to its content panel."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    preview-stage-layout="block"
    :preview-feedback="`Active tab: ${activeTab}`"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <div :class="previewDirection === 'vertical' ? 'd-flex flex-column flex-sm-row gap-4' : ''">
        <VTabs
          v-model="activeTab"
          :direction="previewDirection"
          :grow="previewGrow"
          :show-arrows="previewShowArrows"
          :class="previewDirection === 'horizontal' ? 'v-tabs-bordered' : ''"
          aria-label="Preview sections"
        >
          <VTab
            v-for="tab in tabs"
            :id="`preview-tab-${tab.value}`"
            :key="tab.value"
            :value="tab.value"
            :disabled="previewDisableSettings && tab.value === 'settings'"
            :aria-controls="`preview-panel-${tab.value}`"
          >
            {{ tab.label }}
          </VTab>
        </VTabs>
        <VWindow v-model="activeTab" :class="previewDirection === 'vertical' ? 'flex-grow-1' : 'mt-4'">
          <VWindowItem
            v-for="tab in tabs"
            :id="`preview-panel-${tab.value}`"
            :key="tab.value"
            :value="tab.value"
            role="tabpanel"
            :aria-labelledby="`preview-tab-${tab.value}`"
          >
            <p class="text-body-1 mb-0">{{ tab.text }}</p>
          </VWindowItem>
        </VWindow>
      </div>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewDirection" label="Direction" :items="directions" hide-details />
      <VSwitch v-model="previewGrow" label="Grow" hide-details />
      <VSwitch v-model="previewShowArrows" label="Show arrows" hide-details />
      <VSwitch v-model="previewDisableSettings" label="Disable Settings tab" hide-details />
    </template>
    <template #variants>
      <p class="text-body-2 text-medium-emphasis mb-4">Vertical tabs are available for side panels. The same selected value controls the panel text.</p>
      <VRow>
        <VCol cols="12" sm="4"><VTabs v-model="verticalTab" direction="vertical" aria-label="Vertical sections"><VTab v-for="tab in tabs" :key="tab.value" :value="tab.value">{{ tab.label }}</VTab></VTabs></VCol>
        <VCol cols="12" sm="8"><p class="text-body-1 mb-0">{{ tabs.find(tab => tab.value === verticalTab)?.text }}</p></VCol>
      </VRow>
    </template>
    <template #states>
      <VTabs v-model="stateTab" aria-label="Availability example"><VTab value="available">Available</VTab><VTab value="unavailable" disabled>Unavailable</VTab></VTabs>
      <p class="text-body-2 text-medium-emphasis mt-4 mb-0">The disabled tab cannot be selected. Available remains the active panel.</p>
    </template>
  </BaseComponentDoc>
</template>
