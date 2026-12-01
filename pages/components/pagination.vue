<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'
import TablePagination from '@/@core/components/TablePagination.vue'

definePageMeta({ sidebarRoute: 'components-pagination' })
useHead({ title: 'Pagination' })

const page = ref(1)
const lengths = [5, 10, 20] as const
const visibleCounts = [3, 5, 7] as const
const densities = ['default', 'comfortable', 'compact'] as const

const previewLength = ref<typeof lengths[number]>(5)
const previewTotalVisible = ref<typeof visibleCounts[number]>(5)
const previewDensity = ref<typeof densities[number]>('default')
const previewDisabled = ref(false)

watch(previewLength, nextLength => {
  if (page.value > nextLength)
    page.value = nextLength
})

const previewDirty = computed(() =>
  previewLength.value !== 5
  || previewTotalVisible.value !== 5
  || previewDensity.value !== 'default'
  || previewDisabled.value,
)

const resetPreview = () => {
  page.value = 1
  previewLength.value = 5
  previewTotalVisible.value = 5
  previewDensity.value = 'default'
  previewDisabled.value = false
}

const previewCode = computed(() => {
  const attrs = [
    'v-model="page"',
    `:length="${previewLength.value}"`,
    `:total-visible="${previewTotalVisible.value}"`,
    previewDensity.value !== 'default' ? `density="${previewDensity.value}"` : '',
    previewDisabled.value ? 'disabled' : '',
  ].filter(Boolean)

  return `<VPagination ${attrs.join(' ')} />`
})

const api = [{ name: 'v-model / length', type: 'number', description: 'Current page and total page count.' }, { name: 'total-visible', type: 'number', description: 'Limit the number of visible page buttons.' }, { name: 'disabled', type: 'boolean', description: 'Prevent navigation while data is unavailable.' }, { name: 'TablePagination', type: 'component', description: 'Project helper for table pagination; parent supplies paging metadata and handles updates.' }]
const accessibility = ['Provide an accessible pagination label.', 'Expose current page and disabled navigation controls.', 'Update results and announce loading or errors when fetching a page.']
</script>

<template>
  <BaseComponentDoc
    title="Pagination"
    description="Navigate through pages of results."
    component-name="VPagination / TablePagination"
    source="@core/components/TablePagination.vue; plugins/vuetify/defaults.ts"
    overview="Use VPagination for page navigation. TablePagination adds a result summary for table views; the parent controls data fetching."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-feedback="`Page ${page} of ${previewLength}`"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VPagination
        v-model="page"
        :length="previewLength"
        :total-visible="$vuetify.display.xs ? 1 : previewTotalVisible"
        :density="previewDensity"
        :disabled="previewDisabled"
        aria-label="Demo pages"
      />
    </template>
    <template #preview-controls>
      <VSelect v-model="previewLength" label="Length" :items="lengths" hide-details />
      <VSelect v-model="previewTotalVisible" label="Total visible" :items="visibleCounts" hide-details />
      <VSelect v-model="previewDensity" label="Density" :items="densities" hide-details />
      <VSwitch v-model="previewDisabled" label="Disabled" hide-details />
    </template>
    <template #variants><p class="text-body-2 mb-4">TablePagination pairs page controls with a result summary.</p><TablePagination v-model:page="page" :items-per-page="5" :total-items="25" /></template>
    <template #states><VPagination :model-value="1" :length="3" :total-visible="$vuetify.display.xs ? 1 : 3" disabled aria-label="Unavailable pages" /></template>
  </BaseComponentDoc>
</template>
