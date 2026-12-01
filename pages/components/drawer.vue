<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-drawer' })
useHead({ title: 'Drawer' })

const drawerOpen = ref(false)
const drawerWidths = [400, 480, 640] as const
const drawerLocations = ['right', 'left'] as const
const drawerWidth = ref<typeof drawerWidths[number]>(480)
const drawerLocation = ref<typeof drawerLocations[number]>('right')
const submitted = ref(false)
const saving = ref(false)
const snackbarOpen = ref(false)
const feedback = ref('No drawer form submitted yet.')
const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
let saveTimer: ReturnType<typeof setTimeout> | undefined

const previewDirty = computed(() =>
  drawerWidth.value !== 480 || drawerLocation.value !== 'right',
)

const resetPreview = () => {
  drawerOpen.value = false
  drawerWidth.value = 480
  drawerLocation.value = 'right'
  feedback.value = 'No drawer form submitted yet.'
}

const form = reactive({
  name: 'Starter Bundle',
  sku: 'PRD-2041',
  category: 'Subscription',
  minOrder: 1,
  maxOrder: 10,
  notes: 'Applies to active member accounts.',
  active: true,
})

const required = (value: unknown) => !!String(value ?? '').trim() || 'This field is required.'
const positive = (value: unknown) => Number(value) > 0 || 'Enter a number greater than zero.'

const openDrawer = (width?: typeof drawerWidths[number]) => {
  if (width)
    drawerWidth.value = width
  submitted.value = false
  drawerOpen.value = true
}

const closeDrawer = () => {
  drawerOpen.value = false
}

const saveForm = async () => {
  submitted.value = true
  const result = await formRef.value?.validate()
  if (!result?.valid)
    return

  saving.value = true
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saving.value = false
    drawerOpen.value = false
    feedback.value = `Saved "${form.name}" (${form.sku}) via ${drawerWidth.value}px drawer.`
    snackbarOpen.value = true
  }, 450)
}

onBeforeUnmount(() => {
  clearTimeout(saveTimer)
})

const previewCode = computed(() => `<VNavigationDrawer
  v-model="drawerOpen"
  location="${drawerLocation.value}"
  temporary
  :width="${drawerWidth.value}"
  class="form-drawer"
  aria-label="Edit item"
>
  <div class="d-flex flex-column h-100">
    <!-- Sticky Header -->
    <AppDrawerHeaderSection
      title="Edit item"
      @cancel="drawerOpen = false"
    />
    <VDivider />

    <!-- Scrollable Form Body -->
    <VForm
      ref="formRef"
      :validate-on="submitted ? 'input' : 'submit'"
      class="flex-grow-1 overflow-y-auto pa-6 d-flex flex-column gap-6"
      @submit.prevent="saveForm"
    >
      <div>
        <h3 class="text-body-1 font-weight-medium mb-4">Basic details</h3>
        <VRow>
          <VCol cols="12">
            <VTextField v-model="form.name" label="Item name" :rules="[required]" />
          </VCol>
          <VCol cols="12" sm="6">
            <VTextField v-model="form.sku" label="SKU" :rules="[required]" />
          </VCol>
          <VCol cols="12" sm="6">
            <VSelect v-model="form.category" label="Category" :items="['Subscription', 'Physical', 'Digital']" />
          </VCol>
        </VRow>
      </div>
    </VForm>

    <!-- Sticky Footer -->
    <VDivider />
    <div class="pa-4 px-6 d-flex justify-end gap-3">
      <VBtn variant="outlined" color="secondary" @click="drawerOpen = false">Cancel</VBtn>
      <VBtn color="primary" :loading="saving" @click="saveForm">Save changes</VBtn>
    </div>
  </div>
</VNavigationDrawer>`)

const api = [
  { name: 'v-model', type: 'boolean', description: 'Controls drawer visibility from the parent page or table row trigger.' },
  { name: 'temporary', type: 'boolean', description: 'Renders the drawer as an overlay with backdrop scrim instead of shifting the main layout.' },
  { name: 'location', type: '"right" | "left"', description: 'Use "right" (end) for slide-over form and detail drawers.' },
  { name: 'width', type: 'number | string', description: 'Use 480 for standard multi-field forms and 640-860 for wide detail/settings drawers. Always pair with max-inline-size: 100vw.' },
  { name: 'AppDrawerHeaderSection', type: 'component', description: 'Reusable header in @core/components with title, #beforeClose slot, and @cancel close button.' },
]

const accessibility = [
  'Provide aria-label or aria-labelledby on VNavigationDrawer and an explicit aria-label on the close IconBtn.',
  'Keep the header and Save/Cancel footer pinned while only the form body scrolls vertically.',
  'Support Escape and backdrop click to close; ask for confirmation if unsaved changes would be lost.',
  'Ensure max-inline-size: 100vw so the drawer fits cleanly on 375px mobile viewports.',
]
</script>

<template>
  <BaseComponentDoc
    title="Drawer"
    description="Slide-over panel for multi-field forms or settings when a modal is too cramped and a new page is unnecessary."
    component-name="VNavigationDrawer / AppDrawerHeaderSection"
    source="components/product/VariantAdvancedDrawer.vue; @core/components/AppDrawerHeaderSection.vue; components/marketing/MarketingTemplateDetailsDrawer.vue"
    overview="Use a temporary right-side VNavigationDrawer as a Form Drawer when editing 6-15 fields or 2-3 grouped sections while keeping the parent table or listing context intact."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-feedback="feedback"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VBtn color="primary" prepend-icon="ri-layout-right-2-line" @click="openDrawer()">
        Open drawer ({{ drawerLocation }}, {{ drawerWidth }}px)
      </VBtn>

      <VNavigationDrawer
        v-model="drawerOpen"
        :location="drawerLocation"
        temporary
        :width="drawerWidth"
        class="doc-form-drawer"
        aria-label="Edit item settings"
      >
        <div class="d-flex flex-column h-100">
          <div class="d-flex align-start justify-space-between gap-3 pa-6 pb-4">
            <div>
              <h2 class="text-h5 font-weight-medium text-high-emphasis mb-1">
                Edit item settings
              </h2>
              <p class="text-body-2 text-medium-emphasis mb-0">
                Multi-section form drawer ({{ drawerWidth }}px)
              </p>
            </div>
            <IconBtn aria-label="Close drawer" @click="closeDrawer">
              <VIcon icon="ri-close-line" aria-hidden="true" />
            </IconBtn>
          </div>

          <VDivider />

          <VForm
            ref="formRef"
            :validate-on="submitted ? 'input' : 'submit'"
            class="flex-grow-1 overflow-y-auto pa-6 d-flex flex-column gap-6"
            @submit.prevent="saveForm"
          >
            <div>
              <h3 class="text-body-1 font-weight-medium text-high-emphasis mb-4">
                Basic details
              </h3>
              <VRow>
                <VCol cols="12">
                  <VTextField v-model="form.name" label="Item name" :rules="[required]" />
                </VCol>
                <VCol cols="12" sm="6">
                  <VTextField v-model="form.sku" label="SKU" :rules="[required]" />
                </VCol>
                <VCol cols="12" sm="6">
                  <VSelect v-model="form.category" label="Category" :items="['Subscription', 'Physical', 'Digital']" />
                </VCol>
              </VRow>
            </div>

            <VDivider />

            <div>
              <h3 class="text-body-1 font-weight-medium text-high-emphasis mb-4">
                Order rules &amp; availability
              </h3>
              <VRow>
                <VCol cols="12" sm="6">
                  <VTextField v-model.number="form.minOrder" label="Min. quantity" type="number" :rules="[positive]" />
                </VCol>
                <VCol cols="12" sm="6">
                  <VTextField v-model.number="form.maxOrder" label="Max. quantity" type="number" :rules="[positive]" />
                </VCol>
                <VCol cols="12">
                  <VTextarea v-model="form.notes" label="Internal notes" rows="3" />
                </VCol>
                <VCol cols="12">
                  <VSwitch v-model="form.active" color="primary" label="Active for checkout" hide-details />
                </VCol>
              </VRow>
            </div>
          </VForm>

          <VDivider />

          <div class="pa-4 px-6 d-flex justify-end gap-3">
            <VBtn variant="outlined" color="secondary" :disabled="saving" @click="closeDrawer">
              Cancel
            </VBtn>
            <VBtn color="primary" :loading="saving" @click="saveForm">
              Save changes
            </VBtn>
          </div>
        </div>
      </VNavigationDrawer>

      <VSnackbar v-model="snackbarOpen" color="success" :timeout="3000">
        {{ feedback }}
      </VSnackbar>
    </template>

    <template #preview-controls>
      <VSelect v-model="drawerLocation" label="Location" :items="drawerLocations" hide-details />
      <VSelect v-model="drawerWidth" label="Width (px)" :items="drawerWidths" hide-details />
    </template>

    <template #variants>
      <VTable class="border rounded-lg">
        <thead>
          <tr>
            <th scope="col">Pattern</th>
            <th scope="col">Recommended width</th>
            <th scope="col">When to choose</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>VDialog</code></td>
            <td><code>440px–560px</code></td>
            <td>Confirmations or short forms (1–5 fields) that need immediate focus.</td>
          </tr>
          <tr>
            <td><code>VNavigationDrawer</code> (Standard)</td>
            <td><code>480px</code></td>
            <td>Form Drawer replacing a modal for 6–15 fields or 2–3 sections without leaving the list page (e.g. <code>VariantAdvancedDrawer.vue</code>).</td>
          </tr>
          <tr>
            <td><code>VNavigationDrawer</code> (Wide)</td>
            <td><code>640px–860px</code></td>
            <td>Rich detail preview or complex multi-column settings drawer (e.g. <code>MarketingTemplateDetailsDrawer.vue</code>).</td>
          </tr>
          <tr>
            <td>Dedicated Form Page</td>
            <td>Full route</td>
            <td>Multi-tab, multi-language, heavy media upload, or deep-linkable workflows (e.g. <code>pages/page-template/form.vue</code>).</td>
          </tr>
        </tbody>
      </VTable>
    </template>

    <template #states>
      <div class="d-flex flex-wrap align-center gap-3">
        <VBtn color="primary" loading>Saving changes</VBtn>
        <VBtn variant="outlined" color="secondary" disabled>Cancel</VBtn>
      </div>
      <p class="text-body-2 text-medium-emphasis mt-4 mb-0">
        Show <code>loading</code> on the primary Save button and disable Cancel while an async mutation is in progress. Show validation errors inline via <code>VForm</code> rules and completion feedback via <code>VSnackbar</code>.
      </p>
    </template>
  </BaseComponentDoc>
</template>

<style scoped>
.doc-form-drawer {
  max-inline-size: 100vw;
}
</style>
