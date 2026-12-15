<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-button-group' })
useHead({ title: 'Button Group' })

const variants = ['outlined', 'tonal', 'flat'] as const
const densities = ['default', 'comfortable', 'compact'] as const
const colors = ['on-surface', 'primary', 'secondary', 'success', 'info', 'warning', 'error'] as const
const variant = ref<typeof variants[number]>('outlined')
const density = ref<typeof densities[number]>('default')
const color = ref<typeof colors[number]>('on-surface')
const divided = ref(true)
const feedback = ref('')
const revisions = ref<string[]>([])
const dirty = computed(() => variant.value !== 'outlined' || density.value !== 'default' || color.value !== 'on-surface' || !divided.value || Boolean(feedback.value))

function runRevision(action: 'Undo' | 'Redo') {
  revisions.value.push(action)
  feedback.value = `${action} activated.`
}

function showRevisionHistory() {
  feedback.value = revisions.value.length ? `Recent actions: ${revisions.value.slice(-5).join(', ')}.` : 'No revision actions yet.'
}

function reset() {
  variant.value = 'outlined'
  density.value = 'default'
  color.value = 'on-surface'
  divided.value = true
  feedback.value = ''
  revisions.value = []
}

const usage = computed(() => [
  '<script setup lang="ts">',
  "const feedback = ref('')",
  'const revisions = ref<string[]>([])',
  '',
  "function runRevision(action: 'Undo' | 'Redo') {",
  '  revisions.value.push(action)',
  '  feedback.value = `${action} activated.`',
  '}',
  '',
  'function showRevisionHistory() {',
  "  feedback.value = revisions.value.length ? `Recent actions: ${revisions.value.slice(-5).join(', ')}.` : 'No revision actions yet.'",
  '}',
  '<\/script>',
  '',
  '<template>',
  '  <VBtnGroup',
  '    role="group"',
  '    aria-label="Revision actions"',
  `    variant="${variant.value === 'outlined' ? 'text' : variant.value}"`,
  `    color="${color.value}"`,
  `    density="${density.value}"`,
  ...(divided.value ? ['    divided'] : []),
  `    class="doc-button-group${variant.value === 'outlined' ? ' border' : ''}"`,
  '    rounded="lg"',
  '  >',
  `    <VBtn rounded="0" @click="runRevision('Undo')">Undo</VBtn>`,
  `    <VBtn rounded="0" @click="runRevision('Redo')">Redo</VBtn>`,
  '    <VMenu location="bottom end" :offset="8">',
  '      <template #activator="{ props }">',
  '        <VBtn v-bind="props" rounded="0" icon="ri-arrow-down-s-line" aria-label="More revision actions" />',
  '      </template>',
  '      <VList density="compact" min-width="180">',
  '        <VListItem title="View history" prepend-icon="ri-history-line" @click="showRevisionHistory" />',
  `        <VListItem title="Clear feedback" prepend-icon="ri-close-line" @click="feedback = ''" />`,
  '      </VList>',
  '    </VMenu>',
  '  </VBtnGroup>',
  '  <p role="status">{{ feedback }}</p>',
  '</template>',
  '',
  '<style scoped>',
  '.doc-button-group.v-btn-group--divided :deep(.v-btn:not(:last-child)) {',
  '  border-inline-end-color: rgba(var(--v-border-color), var(--v-border-opacity));',
  '}',
  '</style>',
].join('\n'))

const api = [
  { name: 'variant / color', type: 'string', description: 'Share the visual treatment and semantic color. For an outline, apply the border to the group and use text buttons inside.' },
  { name: 'density / rounded', type: 'string', description: 'Set the group density and outer corner shape.' },
  { name: 'divided', type: 'boolean', description: 'Draw separators between actions.' },
  { name: 'default slot', type: 'VBtn children', description: 'Give each action its own click handler and disabled state.' },
  { name: 'VMenu activator', type: 'slot', description: 'Bind the menu activator props to the trailing button to expose and control the dropdown.' },
]
const accessibility = [
  'Give the group a contextual label and each icon-only button its own accessible name.',
  'Keep keyboard focus visible and use a density appropriate for the available touch targets.',
]
</script>

<template>
  <BaseComponentDoc
    title="Button Group"
    description="Join related actions in one control and use a dropdown for secondary actions."
    component-name="VBtnGroup"
    source="components/marketing/MarketingElementProperties.vue"
    overview="Use a single frame for related actions and keep each segment independently actionable."
    :usage="usage"
    :api="api"
    :accessibility="accessibility"
    :preview-dirty="dirty"
    :preview-feedback="feedback"
    @reset-preview="reset"
  >
    <template #preview>
      <VBtnGroup
        role="group"
        aria-label="Revision actions"
        :variant="variant === 'outlined' ? 'text' : variant"
        :color="color"
        :density="density"
        :divided="divided"
        class="doc-button-group"
        :class="{ border: variant === 'outlined' }"
        rounded="lg"
      >
        <VBtn rounded="0" @click="runRevision('Undo')">Undo</VBtn>
        <VBtn rounded="0" @click="runRevision('Redo')">Redo</VBtn>
        <VMenu location="bottom end" :offset="8">
          <template #activator="{ props }">
            <VBtn v-bind="props" rounded="0" icon="ri-arrow-down-s-line" aria-label="More revision actions" />
          </template>
          <VList density="compact" min-width="180">
            <VListItem title="View history" prepend-icon="ri-history-line" @click="showRevisionHistory" />
            <VListItem title="Clear feedback" prepend-icon="ri-close-line" @click="feedback = ''" />
          </VList>
        </VMenu>
      </VBtnGroup>
    </template>

    <template #preview-controls>
      <VSelect v-model="variant" label="Variant" :items="variants" hide-details />
      <VSelect v-model="color" label="Color" :items="colors" hide-details />
      <VSelect v-model="density" label="Density" :items="densities" hide-details />
      <VSwitch v-model="divided" label="Show separators" hide-details />
    </template>

    <template #variants>
      <VBtnGroup role="group" aria-label="Horizontal alignment" variant="text" color="on-surface" divided rounded="lg" class="doc-button-group border">
        <VBtn rounded="0" icon="ri-align-left" aria-label="Align left" @click="feedback = 'Align left activated.'" />
        <VBtn rounded="0" icon="ri-align-center" aria-label="Align center" @click="feedback = 'Align center activated.'" />
        <VBtn rounded="0" icon="ri-align-right" aria-label="Align right" @click="feedback = 'Align right activated.'" />
      </VBtnGroup>
    </template>

    <template #states>
      <VBtnGroup role="group" aria-label="Example revision availability" variant="text" color="on-surface" divided rounded="lg" class="doc-button-group border">
        <VBtn rounded="0" @click="feedback = 'Undo activated.'">Undo</VBtn>
        <VBtn rounded="0" disabled>Redo</VBtn>
      </VBtnGroup>
      <p class="text-body-2 text-medium-emphasis mt-3 mb-0">Redo is disabled until there is an undone change to restore.</p>
    </template>
  </BaseComponentDoc>
</template>

<style scoped>
.doc-button-group.v-btn-group--divided :deep(.v-btn:not(:last-child)) {
  border-inline-end-color: rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
