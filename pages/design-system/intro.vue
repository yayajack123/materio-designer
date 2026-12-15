<script setup lang="ts">
import DocPageLayout from '@/components/design-system/DocPageLayout.vue'
import DocSection from '@/components/design-system/DocSection.vue'

definePageMeta({ sidebarRoute: 'design-system-intro' })
useHead({ title: 'Introduction' })

const sections = [
  { id: 'what-you-get', title: 'What you get' },
  { id: 'get-started', title: 'Get started' },
]
</script>

<template>
  <DocPageLayout
    title="Introduction"
    description="Materio Designer is a Nuxt and Vuetify starter for building admin interfaces with shared components, design tokens, and page templates."
    :sections="sections"
  >
    <DocSection v-bind="sections[0]">
      <dl class="d-flex flex-column gap-4 text-body-1">
        <div>
          <dt class="font-weight-medium">Foundation</dt>
          <dd class="text-medium-emphasis">Use the shared typography, semantic colors, spacing, and icons to keep screens consistent.</dd>
        </div>
        <div>
          <dt class="font-weight-medium">Components</dt>
          <dd class="text-medium-emphasis">Explore live examples and usage guidance for controls such as buttons, dialogs, and tables.</dd>
        </div>
        <div>
          <dt class="font-weight-medium">Blocks</dt>
          <dd class="text-medium-emphasis">Adapt complete layouts for CRUD pages, forms, and account navigation.</dd>
        </div>
      </dl>
    </DocSection>

    <DocSection
      v-bind="sections[1]"
      description="Run the starter locally, then apply your brand and check the result in both color modes."
    >
      <div class="d-flex flex-wrap gap-3">
        <VBtn color="primary" to="/design-system/installation" append-icon="ri-arrow-right-line">
          Installation
        </VBtn>
        <VBtn variant="outlined" to="/design-system/theming">
          Theming
        </VBtn>
      </div>
    </DocSection>
  </DocPageLayout>
</template>
