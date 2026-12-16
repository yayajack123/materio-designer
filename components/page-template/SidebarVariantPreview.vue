<script setup lang="ts">
import { VerticalNav } from '@layouts/components'
import {
  injectionKeyDisableNavCollapse,
  injectionKeyPreviewActiveNav,
  injectionKeyPreviewOverlayOverride,
  injectionKeyVerticalNavCollapsedOverride,
} from '@layouts/symbols'
import type { VerticalNavItems } from '@layouts/types'

export type SidebarVariant = 'default' | 'locked' | 'collapsible-submenus' | 'floating-submenus'

const props = withDefaults(defineProps<{
  variant: SidebarVariant
  title: string
  subtitle: string
  chips: string[]
  navItems: VerticalNavItems
  bottomNavItems?: VerticalNavItems
  initialHref: string
}>(), {
  bottomNavItems: () => [],
})

const previewCollapsed = ref(false)
const previewOverlayRef = ref(false)
const activeHref = ref(props.initialHref)

const isTreeSubmenuVariant = computed(() =>
  props.variant === 'collapsible-submenus' || props.variant === 'floating-submenus',
)

const isFloatingVariant = computed(() => props.variant === 'floating-submenus')
const isLockedVariant = computed(() => props.variant === 'locked')

provide(injectionKeyDisableNavCollapse, isLockedVariant)
provide(injectionKeyVerticalNavCollapsedOverride, previewCollapsed)
provide(injectionKeyPreviewOverlayOverride, previewOverlayRef)
provide(injectionKeyPreviewActiveNav, activeHref)
</script>

<template>
  <section
    :id="`sidebar-${variant}`"
    class="sidebar-variant-section"
    :aria-labelledby="`sidebar-${variant}-title`"
  >
    <VCard
      variant="outlined"
      :elevation="0"
      class="mb-4 bg-surface"
    >
      <VCardText>
        <div class="sidebar-meta-copy">
          <h3
            :id="`sidebar-${variant}-title`"
            class="text-h6 font-weight-semibold text-high-emphasis mb-1"
          >
            {{ title }}
          </h3>
          <p class="text-body-2 text-medium-emphasis mb-3">
            {{ subtitle }}
          </p>
          <div class="d-flex flex-wrap gap-2">
            <VChip
              v-for="chip in chips"
              :key="chip"
              size="small"
              color="primary"
              variant="tonal"
            >
              {{ chip }}
            </VChip>
          </div>
        </div>
      </VCardText>
    </VCard>

    <div class="sidebar-stage bg-background border pa-4 pa-sm-6">
      <div
        class="sidebar-preview-shell layout-wrapper layout-nav-type-vertical"
        :class="{
          'layout-vertical-nav-collapsed': previewCollapsed && !isLockedVariant,
          'layout-nav-sections': isLockedVariant,
          'layout-vertical-nav-tree-submenus': isTreeSubmenuVariant,
          'layout-vertical-nav-floating': isFloatingVariant,
          'skin--bordered': !isFloatingVariant,
        }"
      >
        <div class="vertical-nav-wrapper preview-vertical-nav-host">
          <VerticalNav
            :nav-items="navItems"
            :bottom-nav-items="bottomNavItems"
            :is-overlay-nav-active="false"
            :toggle-is-overlay-nav-active="() => {}"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.sidebar-variant-section {
  scroll-margin-block-start: 88px;
}

.sidebar-meta-copy {
  max-inline-size: 640px;
}

.sidebar-stage {
  border-radius: 16px;
  display: flex;
  justify-content: center;
}

.preview-vertical-nav-host {
  position: relative;
  display: flex;
}

/* Scope real @layouts VerticalNav inside preview frame */
.sidebar-preview-shell :deep(.layout-vertical-nav) {
  position: relative;
  inset-block-start: auto;
  inset-inline-start: auto;
  z-index: 2;
  block-size: auto;
  min-block-size: 580px;
  background-color: rgb(var(--v-theme-surface));
}

.sidebar-preview-shell.layout-vertical-nav-floating :deep(.layout-vertical-nav) {
  min-block-size: calc(580px - 24px);
}

.sidebar-preview-shell :deep(.layout-vertical-nav:not(.visible)) {
  transform: none;
}

.sidebar-preview-shell.skin--bordered :deep(.layout-vertical-nav) {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 12px;
  box-shadow: none;
}

.sidebar-preview-shell.layout-vertical-nav-collapsed :deep(.layout-vertical-nav:not(.hovered)) {
  inline-size: 68px;
}

.sidebar-preview-shell.layout-vertical-nav-collapsed :deep(.layout-vertical-nav.hovered) {
  box-shadow: 0 8px 24px rgba(var(--v-shadow-key-umbra-color), 0.16);
}

@media (prefers-reduced-motion: reduce) {
  .sidebar-preview-shell :deep(.layout-vertical-nav) {
    transition: none;
  }
}
</style>
