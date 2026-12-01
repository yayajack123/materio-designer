<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'

definePageMeta({ sidebarRoute: 'components-section-header' })
useHead({ title: 'Section Header' })

const lastAction = ref('Click the back button or header actions to test interactions.')

const titleClasses = ['text-h4', 'text-h5'] as const
const previewTitleClass = ref<typeof titleClasses[number]>('text-h4')
const previewShowBack = ref(true)
const previewShowDescription = ref(true)
const previewShowPrepend = ref(false)
const previewShowActions = ref(true)

const previewDirty = computed(() =>
  previewTitleClass.value !== 'text-h4'
  || !previewShowBack.value
  || !previewShowDescription.value
  || previewShowPrepend.value
  || !previewShowActions.value,
)

const resetPreview = () => {
  previewTitleClass.value = 'text-h4'
  previewShowBack.value = true
  previewShowDescription.value = true
  previewShowPrepend.value = false
  previewShowActions.value = true
  lastAction.value = 'Click the back button or header actions to test interactions.'
}

const triggerAction = (label: string) => {
  lastAction.value = `Triggered: ${label}`
}

const previewCode = computed(() => {
  const attrs = [
    'title="Wireless Mechanical Keyboard"',
    previewTitleClass.value !== 'text-h4' ? `title-class="${previewTitleClass.value}"` : '',
    previewShowDescription.value ? 'description="View and edit product information."' : '',
    previewShowBack.value ? `:back="{ path: '/page-template/product-management' }"` : '',
    previewShowBack.value ? 'back-label="Back to products"' : '',
    'class="mb-6"',
  ].filter(Boolean)

  const slots: string[] = []
  if (previewShowPrepend.value)
    slots.push(`  <template #prepend>\n    <VAvatar size="34" color="primary" variant="tonal" aria-hidden="true">\n      <span class="text-caption font-weight-medium">WK</span>\n    </VAvatar>\n  </template>`)
  if (previewShowActions.value)
    slots.push(`  <template #actions>\n    <VBtn variant="text" @click="preview">Preview</VBtn>\n    <VBtn variant="outlined" @click="discard">Discard</VBtn>\n    <VBtn color="primary" prepend-icon="ri-check-line" @click="save">Save</VBtn>\n  </template>`)

  if (slots.length)
    return `<UiSectionHeader\n  ${attrs.join('\n  ')}\n>\n${slots.join('\n')}\n</UiSectionHeader>`

  return `<UiSectionHeader\n  ${attrs.join('\n  ')}\n/>`
})

const api = [
  { name: 'title', type: 'string', description: 'Optional page or section heading rendered as h1 when the default slot is not provided.' },
  { name: 'titleClass', type: 'string · default text-h4', description: 'Typography utility for the heading. Defaults to text-h4 to keep all page titles uniform; override to text-h5 only for nested section headers.' },
  { name: 'description', type: 'string', description: 'Optional supporting subtitle rendered below the default title.' },
  { name: 'back', type: 'RouteLocationRaw', description: 'Route target for the standardized flat secondary IconBtn (ri-arrow-left-line) with tooltip.' },
  { name: 'customBack', type: 'boolean · default false', description: 'Renders the back IconBtn without router navigation and emits click:back instead.' },
  { name: 'backLabel', type: 'string · default Back', description: 'Accessible label (aria-label) and VTooltip text for the back IconBtn.' },
  { name: '@click:back', type: 'event', description: 'Emitted when customBack is true and the user activates the back IconBtn.' },
  { name: '#prepend', type: 'slot', description: 'Optional leading media (e.g. VAvatar or tonal icon tile) placed between the back button and content.' },
  { name: '#default', type: 'slot', description: 'Replaces the default title/description stack when a detail page needs custom identity or inline metadata.' },
  { name: '#actions', type: 'slot', description: 'Right-aligned horizontal action row (flex-direction: row, gap-3). Keep at most 1 primary CTA; use outlined or text buttons for all other actions.' },
]

const accessibility = [
  'Renders a semantic <header> landmark so assistive technology identifies the top page header.',
  'Provide a descriptive backLabel (e.g. "Back to products") so the icon-only back button has a clear accessible name and tooltip.',
  'Keep the back arrow icon decorative with aria-hidden="true" and rely on the button label.',
  'Maintain one <h1> per page—when using the #default slot, keep the primary title as <h1>.',
  'Action buttons stay horizontal and wrap cleanly with visible keyboard focus rings in both light and dark themes.',
]
</script>

<template>
  <BaseComponentDoc
    title="Section Header"
    description="Standardized page and detail header with consistent back navigation, customizable identity content, and horizontal action rules."
    component-name="UiSectionHeader"
    source="components/ui/UiSectionHeader.vue"
    overview="UiSectionHeader is the single header primitive for listing, form, and detail pages. It enforces the Rating page and Product detail back-button style (flat secondary IconBtn with ri-arrow-left-line), supports customizable content via #prepend and #default (like /page-template/crud-page/demo-1), and keeps #actions strictly horizontal with at most one primary CTA."
    examples-title="Detail header patterns"
    examples-description="Common header compositions across detail, review, identity, and order views."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    preview-stage-layout="block"
    :preview-feedback="lastAction"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <div class="border rounded-lg pa-5 bg-surface">
        <UiSectionHeader
          title="Wireless Mechanical Keyboard"
          :title-class="previewTitleClass"
          :description="previewShowDescription ? 'View and edit product information in this local demo.' : undefined"
          :custom-back="previewShowBack"
          back-label="Back to products"
          class="mb-0"
          @click:back="triggerAction('Back to products')"
        >
          <template v-if="previewShowPrepend" #prepend>
            <VAvatar size="34" color="primary" variant="tonal" aria-hidden="true">
              <span class="text-caption font-weight-medium">WK</span>
            </VAvatar>
          </template>
          <template v-if="previewShowActions" #actions>
            <VBtn
              variant="text"
              @click="triggerAction('Preview (text button)')"
            >
              Preview
            </VBtn>
            <VBtn
              variant="outlined"
              @click="triggerAction('Discard (outlined button)')"
            >
              Discard
            </VBtn>
            <VBtn
              color="primary"
              prepend-icon="ri-check-line"
              @click="triggerAction('Save (single primary CTA)')"
            >
              Save
            </VBtn>
          </template>
        </UiSectionHeader>
      </div>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewTitleClass" label="Title class" :items="titleClasses" hide-details />
      <VSwitch v-model="previewShowBack" label="Show back button" hide-details />
      <VSwitch v-model="previewShowDescription" label="Show description" hide-details />
      <VSwitch v-model="previewShowPrepend" label="Show prepend avatar" hide-details />
      <VSwitch v-model="previewShowActions" label="Show actions" hide-details />
    </template>

    <template #examples>
      <div class="d-flex flex-column gap-5">
        <div class="border rounded-lg pa-5 bg-surface">
          <p class="text-caption font-weight-medium text-medium-emphasis text-uppercase mb-3">
            1. Rating &amp; reviews style (back + title + description)
          </p>
          <UiSectionHeader
            title="Rating &amp; reviews"
            title-class="text-h4"
            description="Review customer feedback and manage demo replies."
            custom-back
            back-label="Back to products"
            class="mb-0"
            @click:back="triggerAction('Rating page back')"
          />
        </div>

        <div class="border rounded-lg pa-5 bg-surface">
          <p class="text-caption font-weight-medium text-medium-emphasis text-uppercase mb-3">
            2. Custom identity content (#prepend avatar + custom #default)
          </p>
          <UiSectionHeader
            custom-back
            back-label="Back to student list"
            class="mb-0"
            @click:back="triggerAction('Student detail back')"
          >
            <template #prepend>
              <VAvatar
                size="34"
                color="grey-50"
                class="header-doc-avatar"
                aria-hidden="true"
              >
                <span class="text-caption font-weight-medium text-high-emphasis">AL</span>
              </VAvatar>
            </template>

            <h2 class="text-h4 font-weight-medium text-high-emphasis mb-0">
              Alexia Laurent
            </h2>
            <p class="text-body-2 text-medium-emphasis mb-0">
              alexia.laurent@demo.edu
            </p>

            <template #actions>
              <VBtn
                variant="outlined"
                prepend-icon="ri-pencil-line"
                @click="triggerAction('Edit student')"
              >
                Edit
              </VBtn>
              <VBtn
                color="primary"
                prepend-icon="ri-add-line"
                @click="triggerAction('Assign class')"
              >
                Assign class
              </VBtn>
            </template>
          </UiSectionHeader>
        </div>

        <div class="border rounded-lg pa-5 bg-surface">
          <p class="text-caption font-weight-medium text-medium-emphasis text-uppercase mb-3">
            3. Detail header with metadata &amp; record navigation
          </p>
          <UiSectionHeader
            title="Order details"
            title-class="text-h4"
            custom-back
            back-label="Back to order list"
            class="mb-0"
            @click:back="triggerAction('Order detail back')"
          >
            <template #actions>
              <span class="text-body-2 text-medium-emphasis">Order no. INV-2026-014</span>
              <VChip
                size="small"
                color="success"
                variant="tonal"
              >
                Completed
              </VChip>
              <VBtn
                icon="ri-arrow-left-s-line"
                variant="outlined"
                size="small"
                aria-label="Previous order"
                @click="triggerAction('Previous order')"
              />
              <VBtn
                icon="ri-arrow-right-s-line"
                variant="outlined"
                size="small"
                aria-label="Next order"
                @click="triggerAction('Next order')"
              />
            </template>
          </UiSectionHeader>
        </div>
      </div>
    </template>

    <template #variants>
      <div class="d-flex flex-column gap-4">
        <p class="text-body-2 text-medium-emphasis mb-0">
          Header actions always flow horizontally (<code>flex-direction: row</code>). Use at most <strong>one</strong> filled <code>color="primary"</code> CTA per header; all other actions must use <code>variant="outlined"</code> or <code>variant="text"</code>.
        </p>

        <VRow>
          <VCol
            cols="12"
            md="6"
          >
            <VCard
              variant="outlined"
              class="h-100"
            >
              <VCardText>
                <p class="text-subtitle-2 text-success mb-3">
                  Do: Horizontal, max 1 primary CTA
                </p>
                <div class="d-flex flex-row flex-wrap align-center gap-3">
                  <VBtn variant="text">
                    Reset
                  </VBtn>
                  <VBtn variant="outlined">
                    Discard
                  </VBtn>
                  <VBtn
                    color="primary"
                    prepend-icon="ri-check-line"
                  >
                    Save
                  </VBtn>
                </div>
              </VCardText>
            </VCard>
          </VCol>

          <VCol
            cols="12"
            md="6"
          >
            <VCard
              variant="outlined"
              class="h-100"
            >
              <VCardText>
                <p class="text-subtitle-2 text-error mb-3">
                  Don't: Competing primary CTAs or outlined back button
                </p>
                <ul class="text-body-2 text-medium-emphasis ps-5 mb-0">
                  <li class="mb-1">
                    Never place two filled <code>color="primary"</code> buttons side by side.
                  </li>
                  <li class="mb-1">
                    Never stack header action buttons in a vertical column.
                  </li>
                  <li>
                    Never replace the flat secondary <code>IconBtn</code> back button with an outlined or primary button.
                  </li>
                </ul>
              </VCardText>
            </VCard>
          </VCol>
        </VRow>
      </div>
    </template>

    <template #states>
      <div class="d-flex flex-column gap-5">
        <div class="border rounded-lg pa-5 bg-surface">
          <p class="text-caption font-weight-medium text-medium-emphasis text-uppercase mb-3">
            Without back button (listing / dashboard header)
          </p>
          <UiSectionHeader
            title="Product management"
            title-class="text-h4"
            description="Manage products, variants, inventory, and reviews."
            class="mb-0"
          >
            <template #actions>
              <VBtn
                variant="outlined"
                prepend-icon="ri-download-2-line"
              >
                Export
              </VBtn>
              <VBtn
                color="primary"
                prepend-icon="ri-add-line"
              >
                Add product
              </VBtn>
            </template>
          </UiSectionHeader>
        </div>

        <div class="border rounded-lg pa-5 bg-surface">
          <p class="text-caption font-weight-medium text-medium-emphasis text-uppercase mb-3">
            Long title &amp; unbreakable identifier wrapping safely
          </p>
          <UiSectionHeader
            title="enterprise.onboarding.very-long-account-identifier-2026@example-organization.co.id"
            description="Long titles and identifiers wrap cleanly without pushing horizontal header actions out of the viewport."
            custom-back
            back-label="Back to accounts"
            class="mb-0"
            @click:back="triggerAction('Long title back')"
          >
            <template #actions>
              <VBtn variant="outlined">
                Cancel
              </VBtn>
              <VBtn color="primary">
                Save
              </VBtn>
            </template>
          </UiSectionHeader>
        </div>
      </div>
    </template>
  </BaseComponentDoc>
</template>

<style scoped>
.header-doc-avatar {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
</style>
