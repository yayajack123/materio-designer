<script setup lang="ts">
import DocPageLayout from '@/components/design-system/DocPageLayout.vue'
import DocSection from '@/components/design-system/DocSection.vue'
import CodeHighlight from '@/components/ui/CodeHighlight.vue'

definePageMeta({ sidebarRoute: 'design-system-theming' })
useHead({ title: 'Theming' })

const sections = [
  { id: 'brand-color', title: 'Set your brand color' },
  { id: 'semantic-colors', title: 'Use semantic colors' },
  { id: 'light-and-dark', title: 'Check light and dark modes' },
]

const example = `<VCard color="surface">
  <VCardText class="text-on-surface">
    Update your profile details.
  </VCardText>
  <VCardActions>
    <VBtn color="primary" variant="flat">Save changes</VBtn>
  </VCardActions>
</VCard>`
</script>

<template>
  <DocPageLayout
    title="Theming"
    description="Apply your brand through Vuetify theme roles that resolve for both light and dark modes."
    :sections="sections"
  >
    <DocSection
      v-bind="sections[0]"
      description="Set the primary brand color in .env and restart the dev server. Vuetify derives the brand shades and the foreground color from this value."
    >
      <CodeHighlight code='NUXT_PUBLIC_BRAND_PRIMARY="#10AF13"' language="bash" />
    </DocSection>

    <DocSection
      v-bind="sections[1]"
      description="Use primary for key actions, background for the page, and surface with on-surface for content. For custom CSS, Vuetify exposes these roles as variables such as rgb(var(--v-theme-surface))."
    >
      <CodeHighlight :code="example" />
    </DocSection>

    <DocSection
      v-bind="sections[2]"
      description="Use the theme controls in the toolbar to check text contrast, surfaces, and action states in both modes. Shared palette and role definitions live in plugins/vuetify/theme.ts."
    >
      <VBtn color="primary" variant="outlined" to="/design-system/color-system" append-icon="ri-arrow-right-line">
        Explore Color System
      </VBtn>
    </DocSection>
  </DocPageLayout>
</template>
