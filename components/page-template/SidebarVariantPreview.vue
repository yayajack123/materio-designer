<script setup lang="ts">
import '@/assets/styles/marketing-preview-segment.css'
import { VerticalNav } from '@layouts/components'
import {
  injectionKeyDisableNavCollapse,
  injectionKeyPreviewActiveNav,
  injectionKeyPreviewOverlayOverride,
  injectionKeyVerticalNavCollapsedOverride,
} from '@layouts/symbols'
import type { VerticalNavItems } from '@layouts/types'

export type SidebarVariant = 'default' | 'locked' | 'collapsible-submenus' | 'floating-submenus'
type SidebarSkin = 'bordered' | 'default'

export interface SidebarNavPageInfo {
  title: string
  section: string
  summary: string
}

const props = withDefaults(defineProps<{
  variant: SidebarVariant
  title: string
  subtitle: string
  chips: string[]
  navItems: VerticalNavItems
  bottomNavItems?: VerticalNavItems
  initialHref: string
  navLabelMap: Record<string, SidebarNavPageInfo>
}>(), {
  bottomNavItems: () => [],
})

const skin = ref<SidebarSkin>('bordered')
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

const currentPageInfo = computed<SidebarNavPageInfo>(() =>
  props.navLabelMap[activeHref.value]
  ?? props.navLabelMap[props.initialHref]
  ?? { title: 'Overview', section: 'Workspace', summary: '' },
)
</script>

<template>
  <section
    :id="`sidebar-${variant}`"
    class="sidebar-variant-section"
    :aria-labelledby="`sidebar-${variant}-title`"
  >
    <!-- Variant summary + live controls -->
    <VCard
      variant="outlined"
      :elevation="0"
      class="mb-4 bg-surface"
    >
      <VCardText class="d-flex flex-wrap align-center justify-space-between gap-4">
        <div class="sidebar-meta-copy">
          <h2
            :id="`sidebar-${variant}-title`"
            class="text-h5 font-weight-semibold text-high-emphasis mb-1"
          >
            {{ title }}
          </h2>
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

        <div class="d-flex flex-wrap align-center gap-3">
          <VBtnToggle
            v-if="!isFloatingVariant"
            v-model="skin"
            class="marketing-preview-segment"
            mandatory
            divided
            density="comfortable"
            variant="outlined"
            color="primary"
            :aria-label="`${title} skin`"
          >
            <VBtn
              value="bordered"
              size="small"
            >
              Bordered
            </VBtn>
            <VBtn
              value="default"
              size="small"
            >
              Elevated
            </VBtn>
          </VBtnToggle>

          <VBtn
            v-if="!isLockedVariant"
            variant="outlined"
            size="small"
            :prepend-icon="previewCollapsed ? 'ri-side-bar-fill' : 'ri-side-bar-line'"
            @click="previewCollapsed = !previewCollapsed"
          >
            {{ previewCollapsed ? 'Pin expanded' : 'Collapse to rail' }}
          </VBtn>
        </div>
      </VCardText>
    </VCard>

    <!-- 1:1 Real VerticalNav Preview Stage -->
    <div class="sidebar-stage bg-background border pa-4 pa-sm-6">
      <div
        class="sidebar-preview-shell desktop-frame layout-wrapper layout-nav-type-vertical bg-background border"
        :class="[
          !isFloatingVariant ? (skin === 'bordered' ? 'skin--bordered' : 'skin--default') : '',
          {
            'layout-vertical-nav-collapsed': previewCollapsed && !isLockedVariant,
            'layout-nav-sections': isLockedVariant,
            'layout-vertical-nav-tree-submenus': isTreeSubmenuVariant,
            'layout-vertical-nav-floating': isFloatingVariant,
          },
        ]"
      >
        <div class="vertical-nav-wrapper preview-vertical-nav-host">
          <VerticalNav
            :nav-items="navItems"
            :bottom-nav-items="bottomNavItems"
            :is-overlay-nav-active="false"
            :toggle-is-overlay-nav-active="() => {}"
          />
        </div>

        <div class="preview-main">
          <header
            class="preview-navbar bg-surface px-5 d-flex align-center justify-space-between"
            :class="isFloatingVariant ? 'preview-navbar--floating border rounded-lg mx-3 mt-3' : 'border-b'"
          >
            <div class="d-flex align-center gap-2 text-body-2">
              <span class="text-medium-emphasis">{{ currentPageInfo.section }}</span>
              <VIcon
                icon="ri-arrow-right-s-line"
                size="16"
                class="text-medium-emphasis"
                aria-hidden="true"
              />
              <span class="font-weight-medium text-high-emphasis">{{ currentPageInfo.title }}</span>
            </div>

            <div class="d-flex align-center gap-2">
              <VChip
                size="small"
                variant="tonal"
                color="secondary"
              >
                {{ title }}
              </VChip>
              <VAvatar
                color="primary"
                variant="tonal"
                size="30"
              >
                <span class="text-caption font-weight-medium">AD</span>
              </VAvatar>
            </div>
          </header>

          <div class="preview-content pa-5">
            <h3 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
              {{ currentPageInfo.title }}
            </h3>
            <p class="text-body-2 text-medium-emphasis mb-5">
              {{ currentPageInfo.summary }}
            </p>

            <VRow>
              <VCol
                cols="12"
                sm="4"
              >
                <VCard
                  variant="outlined"
                  :elevation="0"
                  class="bg-surface pa-4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Active route
                  </div>
                  <div class="text-h6 font-weight-semibold text-high-emphasis">
                    {{ currentPageInfo.title }}
                  </div>
                </VCard>
              </VCol>
              <VCol
                cols="12"
                sm="4"
              >
                <VCard
                  variant="outlined"
                  :elevation="0"
                  class="bg-surface pa-4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Sidebar state
                  </div>
                  <div class="text-h6 font-weight-semibold text-high-emphasis">
                    {{ previewCollapsed && !isLockedVariant ? 'Collapsed rail' : 'Expanded' }}
                  </div>
                </VCard>
              </VCol>
              <VCol
                cols="12"
                sm="4"
              >
                <VCard
                  variant="outlined"
                  :elevation="0"
                  class="bg-surface pa-4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Style
                  </div>
                  <div class="text-h6 font-weight-semibold text-high-emphasis text-capitalize">
                    {{ isFloatingVariant ? 'Floating card' : skin }}
                  </div>
                </VCard>
              </VCol>
            </VRow>
          </div>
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
  overflow-x: auto;
}

.sidebar-preview-shell {
  position: relative;
  min-block-size: 580px;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
}

.desktop-frame {
  min-inline-size: 740px;
}

.preview-vertical-nav-host {
  position: relative;
  display: flex;
  flex-shrink: 0;
  min-block-size: 580px;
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

.sidebar-preview-shell.skin--bordered :deep(.layout-vertical-nav) {
  border-inline-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  box-shadow: none;
}

.sidebar-preview-shell.skin--default :deep(.layout-vertical-nav) {
  border-inline-end: 0;
  box-shadow: 0 4px 18px rgba(var(--v-shadow-key-umbra-color), 0.12);
}

.sidebar-preview-shell.layout-vertical-nav-collapsed :deep(.layout-vertical-nav:not(.hovered)) {
  inline-size: 68px;
}

.sidebar-preview-shell.layout-vertical-nav-collapsed :deep(.layout-vertical-nav.hovered) {
  box-shadow: 0 8px 24px rgba(var(--v-shadow-key-umbra-color), 0.16);
}

.preview-main {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-inline-size: 0;
}

.preview-navbar {
  min-block-size: 60px;
  flex-shrink: 0;
}

.preview-content {
  flex: 1 1 auto;
}

@media (prefers-reduced-motion: reduce) {
  .sidebar-preview-shell :deep(.layout-vertical-nav) {
    transition: none;
  }
}
</style>
