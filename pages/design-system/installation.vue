<script setup lang="ts">
import DocPageLayout from '@/components/design-system/DocPageLayout.vue'
import DocSection from '@/components/design-system/DocSection.vue'
import CodeHighlight from '@/components/ui/CodeHighlight.vue'

definePageMeta({ sidebarRoute: 'design-system-installation' })
useHead({ title: 'Installation' })

const sections = [
  { id: 'prerequisites', title: 'Prerequisites' },
  { id: 'local-setup', title: 'Local setup' },
  { id: 'production-build', title: 'Production build' },
]

const setup = [
  'cp -n .env.example .env',
  'pnpm install',
  'pnpm dev',
].join('\n')
</script>

<template>
  <DocPageLayout
    title="Installation"
    description="Set up a local copy of the Materio Designer starter."
    :sections="sections"
  >
    <DocSection
      v-bind="sections[0]"
      description="Open a local checkout of Materio Designer. Use the Node.js version in .nvmrc and the pnpm version declared in package.json."
    />

    <DocSection
      v-bind="sections[1]"
      description="From the repository root, create a local environment file, install dependencies, and start Nuxt. The copy command preserves an existing .env file."
    >
      <CodeHighlight :code="setup" language="bash" />
      <p class="text-body-1 text-medium-emphasis mt-4 mb-0">
        Open the URL printed in your terminal, then visit <code>/design-system</code>. The starter can run locally with <code>AUTH_ENABLED=false</code> and empty backend URLs. For deployments with an API, configure the backend URLs and authentication in your environment.
      </p>
    </DocSection>

    <DocSection
      v-bind="sections[2]"
      description="Build the Nuxt application after configuring your environment."
    >
      <CodeHighlight code="pnpm build" language="bash" />
      <VBtn class="mt-4" color="primary" variant="outlined" to="/design-system/theming" append-icon="ri-arrow-right-line">
        Theming
      </VBtn>
    </DocSection>
  </DocPageLayout>
</template>
