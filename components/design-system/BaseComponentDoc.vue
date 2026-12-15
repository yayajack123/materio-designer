<script setup lang="ts">
import CodeHighlight from '@/components/ui/CodeHighlight.vue'
import DocPageLayout from '@/components/design-system/DocPageLayout.vue'
import DocSection from '@/components/design-system/DocSection.vue'
import { findComponentContract, type ComponentContract } from '@/data/componentContracts'

interface ApiItem {
  name: string
  type: string
  description: string
}

const props = withDefaults(defineProps<{
  title: string
  description: string
  componentName: string
  source: string
  overview: string
  usage: string
  api: ApiItem[]
  accessibility: string[]
  examplesTitle?: string
  examplesDescription?: string
  contract?: ComponentContract
  previewStageLayout?: 'centered' | 'block'
  previewFeedback?: string
  previewDirty?: boolean
}>(), {
  previewStageLayout: 'centered',
  previewDirty: false,
})

const emit = defineEmits<{
  'reset-preview': []
}>()

const slots = useSlots()
const codeExpanded = ref(false)
const codeId = useId()
const hasCodeDisclosure = computed(() => props.usage.trimEnd().split(/\r?\n/).length > 3)
const resolvedContract = computed(() => props.contract ?? findComponentContract(props.componentName))

const sections = computed(() => [
  { id: 'preview', title: 'Preview' },
  ...(slots.examples ? [{ id: 'examples', title: props.examplesTitle || 'Examples' }] : []),
  { id: 'variants', title: 'Variants' },
  { id: 'states', title: 'States' },
  { id: 'api', title: 'API reference' },
  ...(resolvedContract.value ? [{ id: 'contract', title: 'Component contract' }] : []),
  { id: 'accessibility', title: 'Accessibility' },
])
</script>

<template>
  <DocPageLayout :title="title" :description="description" :sections="sections">
    <template #meta>
      <div class="d-flex flex-wrap gap-2" aria-label="Components">
        <VChip v-for="name in componentName.split(' / ')" :key="name" size="small" color="secondary" variant="tonal">
          <code>{{ name }}</code>
        </VChip>
      </div>
    </template>

    <DocSection id="preview" title="Preview">
      <div class="border rounded-lg">
        <div class="pa-10">
          <template v-if="$slots['preview-controls']">
            <div
              class="doc-preview-stage"
              :class="previewStageLayout === 'block' ? 'doc-preview-stage--block' : 'd-flex align-center justify-center'"
            >
              <slot name="preview" />
            </div>
            <div class="doc-preview-controls mt-6">
              <slot name="preview-controls" />
            </div>
            <div v-if="previewFeedback || previewDirty" class="d-flex flex-wrap align-center justify-space-between gap-3 mt-4">
              <p v-if="previewFeedback" class="text-body-2 text-medium-emphasis mb-0" role="status">
                {{ previewFeedback }}
              </p>
              <VBtn
                v-if="previewDirty"
                variant="text"
                size="small"
                color="secondary"
                prepend-icon="ri-restart-line"
                class="ms-auto"
                @click="emit('reset-preview')"
              >
                Reset
              </VBtn>
            </div>
          </template>
          <slot v-else name="preview" />
        </div>
        <div class="doc-example-code border-t" :class="{ 'doc-example-code--expanded': codeExpanded }">
          <VBtn
            v-if="hasCodeDisclosure"
            class="doc-code-toggle"
            size="small"
            color="surface"
            variant="flat"
            border
            rounded="pill"
            :icon="codeExpanded ? 'ri-arrow-up-s-line' : undefined"
            :aria-label="codeExpanded ? 'Hide code' : 'View code'"
            :title="codeExpanded ? 'Hide code' : undefined"
            :aria-controls="codeId"
            :aria-expanded="codeExpanded"
            @click="codeExpanded = !codeExpanded"
          >
            <template v-if="!codeExpanded" #default>View code</template>
          </VBtn>
          <CodeHighlight
            :id="codeId"
            :code="usage"
            language="vue"
            :display-mode="!hasCodeDisclosure ? 'inline' : codeExpanded ? 'expanded' : 'collapsed'"
          />
        </div>
      </div>
    </DocSection>

    <DocSection v-if="$slots.examples" id="examples" :title="examplesTitle || 'Examples'" :description="examplesDescription">
      <slot name="examples" />
    </DocSection>

    <DocSection id="variants" title="Variants">
      <slot name="variants" />
    </DocSection>

    <DocSection id="states" title="States">
      <slot name="states" />
    </DocSection>

    <DocSection id="api" title="API reference" description="Key props, models, events, and slots used in these examples; not the full upstream API.">
      <VTable class="doc-api-table border rounded-lg">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Type</th>
            <th scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in api" :key="item.name">
            <th scope="row"><code class="text-high-emphasis">{{ item.name }}</code></th>
            <td><code class="text-high-emphasis">{{ item.type }}</code></td>
            <td>{{ item.description }}</td>
          </tr>
        </tbody>
      </VTable>
    </DocSection>

    <DocSection v-if="resolvedContract" id="contract" title="Component contract" :description="resolvedContract.intent">
      <div class="d-flex flex-column gap-4">
        <div class="d-flex flex-wrap align-center gap-2 text-body-2">
          <span class="text-medium-emphasis">Import:</span>
          <code>{{ resolvedContract.importPath }}</code>
          <template v-if="resolvedContract.goldenReference">
            <span class="text-medium-emphasis ms-2">Golden ref:</span>
            <code>{{ resolvedContract.goldenReference }}</code>
          </template>
        </div>

        <VRow>
          <VCol cols="12" md="6">
            <VCard variant="outlined" class="h-100">
              <VCardText>
                <p class="text-subtitle-2 text-success mb-3">When to use</p>
                <ul class="text-body-2 ps-5 mb-0">
                  <li v-for="rule in resolvedContract.whenToUse" :key="rule" class="mb-2">{{ rule }}</li>
                </ul>
              </VCardText>
            </VCard>
          </VCol>
          <VCol cols="12" md="6">
            <VCard variant="outlined" class="h-100">
              <VCardText>
                <p class="text-subtitle-2 text-error mb-3">When NOT to use (Anti-patterns)</p>
                <ul class="text-body-2 ps-5 mb-0">
                  <li v-for="rule in resolvedContract.whenNotToUse" :key="rule" class="mb-2">{{ rule }}</li>
                </ul>
              </VCardText>
            </VCard>
          </VCol>
        </VRow>

        <VRow>
          <VCol cols="12" md="6">
            <VCard variant="outlined" class="h-100">
              <VCardText>
                <p class="text-subtitle-2 mb-3">Anatomy &amp; slots</p>
                <ul class="text-body-2 ps-5 mb-0">
                  <li v-for="part in resolvedContract.anatomy" :key="part" class="mb-2">{{ part }}</li>
                </ul>
              </VCardText>
            </VCard>
          </VCol>
          <VCol cols="12" md="6">
            <VCard variant="outlined" class="h-100">
              <VCardText>
                <p class="text-subtitle-2 mb-3">Allowed variants &amp; constraints</p>
                <ul class="text-body-2 ps-5 mb-0">
                  <li v-for="variant in resolvedContract.allowedVariants" :key="variant" class="mb-2">{{ variant }}</li>
                </ul>
              </VCardText>
            </VCard>
          </VCol>
        </VRow>
      </div>
    </DocSection>

    <DocSection id="accessibility" title="Accessibility">
      <ul class="text-body-2 ps-5 mb-0">
        <li v-for="guideline in accessibility" :key="guideline" class="mb-2">{{ guideline }}</li>
      </ul>
    </DocSection>
  </DocPageLayout>
</template>

<style scoped>
.doc-preview-stage { min-block-size: 208px; }
.doc-preview-stage--block { min-block-size: 0; }
.doc-preview-controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; align-items: center; }
.doc-example-code {
  position: relative;
  border-end-start-radius: inherit;
  border-end-end-radius: inherit;
  overflow: hidden;
}
.doc-code-toggle {
  position: absolute;
  z-index: 1;
  inset-block-start: calc(50% - 8px);
  inset-inline: 0;
  margin-inline: auto;
  inline-size: max-content;
  block-size: 32px;
  padding-inline: 12px;
  translate: 0 -50%;
  text-transform: none;
}
.doc-example-code--expanded .doc-code-toggle {
  inset-block-start: 12px;
  inset-inline: auto 52px;
  inline-size: 28px;
  block-size: 28px;
  min-inline-size: 28px;
  padding: 0;
  translate: none;
}
.doc-code-toggle:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
.doc-api-table :deep(table) { min-width: 600px; }
.doc-api-table :deep(.v-table__wrapper > table > thead > tr > th),
.doc-api-table :deep(.v-table__wrapper > table > tbody > tr > th),
.doc-api-table :deep(.v-table__wrapper > table > tbody > tr > td) { padding-block: 16px; vertical-align: middle; }
.doc-api-table :deep(tbody th) { text-align: start; font-weight: normal; }
.doc-api-table code { overflow-wrap: anywhere; }
</style>
