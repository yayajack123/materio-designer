<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'
import CodeHighlight from '@/components/ui/CodeHighlight.vue'

definePageMeta({ sidebarRoute: 'components-skeleton' })
useHead({ title: 'Skeleton' })

const examples = [
  { title: 'Avatar', type: 'list-item-avatar-two-line', description: 'Reserve space for a profile image and two lines of text.' },
  { title: 'Card', type: 'card', description: 'Reserve space for a cover image and title.' },
  { title: 'Text', type: 'heading, paragraph', description: 'Keep the shape of a heading and body copy while text loads.' },
  { title: 'Form', type: 'heading, list-item@2, actions', description: 'Reserve space for labels and actions while initial form values load.' },
  { title: 'Table', type: 'table-thead, table-row-divider@3', description: 'Preview a header and three loading rows. For listing pages, use the loading prop on UiTableView.' },
]

const previewTypes = [
  { title: 'Profile', value: 'list-item-avatar-two-line' },
  { title: 'Card', value: 'card' },
  { title: 'Text', value: 'paragraph' },
]
const previewType = ref(previewTypes[0].value)
const previewWidth = ref(360)
const loading = ref(true)
const motionPreference = usePreferredReducedMotion()
const reducedMotion = computed(() => motionPreference.value === 'reduce')

const previewDirty = computed(() => previewType.value !== previewTypes[0].value || previewWidth.value !== 360 || !loading.value)
const resetPreview = () => {
  previewType.value = previewTypes[0].value
  previewWidth.value = 360
  loading.value = true
}

const usage = computed(() => `<section aria-label="Profile" :aria-busy="loading">
  <VSkeletonLoader
    :loading="loading"
    type="${previewType.value}"
    max-width="${previewWidth.value}"
    :boilerplate="reducedMotion || !loading"
    :aria-hidden="loading || undefined"
    class="mx-auto"
  >
    <div class="pa-4">
      <p class="text-subtitle-1 mb-0">Avery Morgan</p>
      <p class="text-body-2 text-medium-emphasis mb-0">Product designer</p>
    </div>
  </VSkeletonLoader>
</section>`)

const api = [
  { name: 'type', type: 'string | string[]', description: 'Choose a preset or combine presets with commas. Use @ to repeat a shape, such as text@3.' },
  { name: 'loading', type: 'boolean', description: 'Show placeholders when true. Without a default slot, the loader always shows placeholders.' },
  { name: 'default', type: 'slot', description: 'Content to render when loading is false.' },
  { name: 'width / max-width / height', type: 'number | string', description: 'Size the placeholder to match the content it replaces.' },
  { name: 'boilerplate', type: 'boolean', description: 'Render a static skeleton and delegate loading semantics to the surrounding region.' },
]

const accessibility = [
  'Set aria-busy on the named region while it loads and clear it when loading finishes.',
  'Keep decorative placeholders out of the accessibility tree to avoid repeated loading announcements.',
  'Use a static placeholder when reduced motion is preferred. Bind boilerplate to the user’s motion preference.',
]
</script>

<template>
  <BaseComponentDoc
    title="Skeleton"
    description="Reserve space for content while it loads."
    component-name="VSkeletonLoader"
    source="components/ui/UiTableView.vue, pages/reports.vue, pages/assessments.vue"
    overview="Use Vuetify’s existing skeleton loader for loading placeholders."
    :usage="usage"
    :api="api"
    :accessibility="accessibility"
    :preview-dirty="previewDirty"
    preview-stage-layout="block"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <section aria-label="Profile" :aria-busy="loading">
        <VSkeletonLoader
          :loading="loading"
          :type="previewType"
          :max-width="previewWidth"
          :boilerplate="reducedMotion || !loading"
          :aria-hidden="loading || undefined"
          class="mx-auto"
        >
          <div class="pa-4">
            <p class="text-subtitle-1 mb-0">Avery Morgan</p>
            <p class="text-body-2 text-medium-emphasis mb-0">Product designer</p>
          </div>
        </VSkeletonLoader>
      </section>
    </template>

    <template #preview-controls>
      <VSelect v-model="previewType" label="Placeholder" :items="previewTypes" hide-details />
      <VSelect v-model="previewWidth" label="Maximum width (px)" :items="[280, 360, 480]" hide-details />
      <VSwitch v-model="loading" label="Loading" hide-details />
    </template>

    <template #examples>
      <p class="text-body-2 mb-6">
        <code>VSkeletonLoader</code> is available through the existing Vuetify setup. Use <code>usePreferredReducedMotion</code> from <code>@vueuse/core</code> to make the placeholder static when the user prefers reduced motion.
      </p>
      <CodeHighlight
        class="mb-6"
        :code="'import { usePreferredReducedMotion } from &quot;@vueuse/core&quot;\n\nconst motionPreference = usePreferredReducedMotion()\nconst reducedMotion = computed(() => motionPreference.value === &quot;reduce&quot;)'"
        language="typescript"
      />
      <div class="d-flex flex-column gap-6">
        <section v-for="example in examples" :key="example.type">
          <h3 class="text-h6 mb-2">{{ example.title }}</h3>
          <p class="text-body-2 text-medium-emphasis mb-3">{{ example.description }}</p>
          <div class="border rounded-lg overflow-hidden">
            <div class="pa-4">
              <VSkeletonLoader
                :type="example.type"
                max-width="480"
                :boilerplate="reducedMotion"
                aria-hidden="true"
                class="mx-auto"
              />
            </div>
            <CodeHighlight
              :code="`<VSkeletonLoader type=&quot;${example.type}&quot; max-width=&quot;480&quot; :boilerplate=&quot;reducedMotion&quot; aria-hidden=&quot;true&quot; class=&quot;mx-auto&quot; />`"
              language="vue"
            />
          </div>
        </section>
      </div>
    </template>

    <template #variants>
      <p class="text-body-2 mb-0">
        Combine presets with commas, such as <code>heading, paragraph</code>. Add <code>@</code> and a count to repeat a shape.
      </p>
    </template>

    <template #states>
      <p class="text-body-2 mb-0">
        Toggle Loading in the preview to replace the placeholder with the default slot. For empty results or request errors, render the appropriate message in the loaded content.
      </p>
    </template>
  </BaseComponentDoc>
</template>

