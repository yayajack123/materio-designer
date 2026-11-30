<script setup lang="ts">
import DocPageLayout from '@/components/design-system/DocPageLayout.vue'
import DocSection from '@/components/design-system/DocSection.vue'

definePageMeta({ sidebarRoute: 'design-system-spacing' })
useHead({ title: 'Spacing' })

const sections = [
  { id: 'spacing-scale', title: 'Spacing scale' },
  { id: 'patterns', title: 'Patterns in this project' },
  { id: 'grid-gutters', title: 'Grid gutters' },
  { id: 'utility-examples', title: 'Utility examples' },
]

const spacingSteps = Array.from({ length: 17 }, (_, step) => ({ step, pixels: step * 4 }))
const patterns = [
  { size: '4px', utility: 'gap-1', usage: 'Small gaps inside compact builder controls.' },
  { size: '8px', utility: 'gap-2', usage: 'Related controls and builder property fields.' },
  { size: '12px', utility: 'gap-3', usage: 'Header icons, labels, and actions in UiSectionHeader.' },
  { size: '16px', utility: 'gap-4 / pa-4', usage: 'Builder sections and compact card content.' },
  { size: '24px', utility: 'gap-6 / pa-6', usage: 'Primary section spacing and standard showcase card content.' },
]
</script>

<template>
  <DocPageLayout title="Spacing" description="A 4px base unit for padding, margins, gaps, and grid gutters." :sections="sections">
    <DocSection id="spacing-scale" title="Spacing scale" description="Vuetify spacing utilities use 4px increments, from 0 to 16. The bars show each value at its actual size.">
      <div v-for="space in spacingSteps" :key="space.step" class="d-flex align-center gap-4 py-2">
        <code class="text-body-2 spacing-step">{{ space.step }}</code>
        <span class="text-body-2 spacing-value">{{ space.pixels }}px</span>
        <span v-if="space.step" class="bg-primary spacing-bar" :style="{ inlineSize: `${space.pixels}px` }" aria-hidden="true" />
        <span v-else class="text-caption text-medium-emphasis">No spacing</span>
      </div>
    </DocSection>

    <DocSection id="patterns" title="Patterns in this project" description="Use smaller gaps within groups and 24px between primary sections.">
      <div class="border rounded-lg">
        <div v-for="(pattern, index) in patterns" :key="pattern.size">
          <VDivider v-if="index" />
          <div class="d-flex flex-wrap align-center gap-x-6 gap-y-1 px-5 py-4">
            <span class="text-body-1 font-weight-medium pattern-size">{{ pattern.size }}</span>
            <code class="text-body-2 text-primary pattern-utility">{{ pattern.utility }}</code>
            <span class="text-body-2 text-medium-emphasis">{{ pattern.usage }}</span>
          </div>
        </div>
      </div>
    </DocSection>

    <DocSection id="grid-gutters" title="Grid gutters">
      <p class="text-body-2 mb-3">
        Use VRow and VCol for page columns. Their default gutters provide 24px between columns: each column has 12px padding on either side.
      </p>
      <p class="text-body-2 text-medium-emphasis mb-0">
        Start with cols="12", then add md or lg for wider screens. Keep a 24px gap inside content stacks. Do not add another 24px gap on top of the existing row gutters.
      </p>
    </DocSection>

    <DocSection id="utility-examples" title="Utility examples" description="Use logical start/end utilities for layouts that support both text directions.">
      <VRow>
        <VCol cols="12" md="4">
          <h3 class="text-h6 mb-2">Padding · pa-4</h3>
          <div class="bg-background pa-4 rounded border">
            <div class="bg-surface pa-3 text-body-2 rounded border">16px inside the container</div>
          </div>
          <p class="text-body-2 text-medium-emphasis mt-3 mb-0">pa: all · px/py: axes · pt/pb: top/bottom · ps/pe: start/end</p>
        </VCol>
        <VCol cols="12" md="4">
          <h3 class="text-h6 mb-2">Margin · mb-4</h3>
          <div class="bg-background pa-4 rounded border">
            <div class="bg-surface pa-3 mb-4 text-body-2 rounded border">16px margin below</div>
            <div class="bg-surface pa-3 text-body-2 rounded border">Next element</div>
          </div>
          <p class="text-body-2 text-medium-emphasis mt-3 mb-0">ma: all · mx/my: axes · mt/mb: top/bottom · ms/me: start/end</p>
        </VCol>
        <VCol cols="12" md="4">
          <h3 class="text-h6 mb-2">Gap · gap-2</h3>
          <div class="d-flex flex-wrap gap-2 bg-background pa-4 rounded border">
            <span v-for="label in ['One', 'Two', 'Three']" :key="label" class="bg-surface pa-3 text-body-2 rounded border">{{ label }}</span>
          </div>
          <p class="text-body-2 text-medium-emphasis mt-3 mb-0">8px between flex items. Use gap-x-* and gap-y-* to set one axis.</p>
        </VCol>
      </VRow>
    </DocSection>
  </DocPageLayout>
</template>

<style scoped>
.spacing-step { inline-size: 2rem; flex-shrink: 0; }
.spacing-value { inline-size: 3rem; flex-shrink: 0; }
.spacing-bar { block-size: 12px; border-radius: 2px; flex-shrink: 0; }
.pattern-size { inline-size: 3rem; flex-shrink: 0; }
.pattern-utility { inline-size: 7rem; flex-shrink: 0; }
</style>
