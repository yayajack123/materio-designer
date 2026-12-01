<script lang="ts" setup>
import { VerticalNav } from '@layouts/components';
import { useLayoutConfigStore } from '@layouts/stores/config';
import type { VerticalNavItems } from '@layouts/types';
import { injectionKeyDisableNavCollapse } from '@layouts/symbols'

interface Props {
  navItems: VerticalNavItems
  bottomNavItems?: VerticalNavItems
  disableNavCollapse?: boolean
  verticalNavAttrs?: {
    wrapper?: string
    wrapperProps?: Record<string, unknown>
  }
}

const props = withDefaults(defineProps<Props>(), {
  verticalNavAttrs: () => ({}),
})

const { width: windowWidth } = useWindowSize()
const configStore = useLayoutConfigStore()
provide(injectionKeyDisableNavCollapse, toRef(props, 'disableNavCollapse', false))

const layoutClasses = computed(() => configStore._layoutClasses.map(value =>
  typeof value === 'object' && value && 'layout-vertical-nav-collapsed' in value
    ? { ...value, 'layout-vertical-nav-collapsed': !props.disableNavCollapse && value['layout-vertical-nav-collapsed'] }
    : value,
))

const isOverlayNavActive = ref(false)
const isLayoutOverlayVisible = ref(false)
const toggleIsOverlayNavActive = useToggle(isOverlayNavActive)

// ℹ️ This is alternative to below two commented watcher
// We want to show overlay if overlay nav is visible and want to hide overlay if overlay is hidden and vice versa.
syncRef(isOverlayNavActive, isLayoutOverlayVisible)

// watch(isOverlayNavActive, value => {
//   // Sync layout overlay with overlay nav
//   isLayoutOverlayVisible.value = value
// })

// watch(isLayoutOverlayVisible, value => {
//   // If overlay is closed via click, close hide overlay nav
//   if (!value) isOverlayNavActive.value = false
// })

// ℹ️ Hide overlay if user open overlay nav in <md and increase the window width without closing overlay nav
watch(windowWidth, () => {
  if (!configStore.isLessThanOverlayNavBreakpoint && isLayoutOverlayVisible.value)
    isLayoutOverlayVisible.value = false
})

const verticalNavAttrs = computed(() => {
  const vNavAttrs = toRef(props, 'verticalNavAttrs')

  const { wrapper: verticalNavWrapper, wrapperProps: verticalNavWrapperProps, ...additionalVerticalNavAttrs } = vNavAttrs.value

  return {
    verticalNavWrapper,
    verticalNavWrapperProps,
    additionalVerticalNavAttrs,
  }
})
</script>

<template>
  <div
    class="layout-wrapper"
    :class="[layoutClasses, { 'layout-nav-sections': disableNavCollapse }]"
  >
    <component
      :is="verticalNavAttrs.verticalNavWrapper ? verticalNavAttrs.verticalNavWrapper : 'div'"
      v-bind="verticalNavAttrs.verticalNavWrapperProps"
      class="vertical-nav-wrapper"
    >
      <VerticalNav
        :is-overlay-nav-active="isOverlayNavActive"
        :toggle-is-overlay-nav-active="toggleIsOverlayNavActive"
        :nav-items="props.navItems"
        :bottom-nav-items="props.bottomNavItems"
        v-bind="{ ...verticalNavAttrs.additionalVerticalNavAttrs }"
      >
        <template #nav-header>
          <slot name="vertical-nav-header" />
        </template>
        <template #before-nav-items>
          <slot name="before-vertical-nav-items" />
        </template>
        <template #after-nav-items>
          <slot name="after-vertical-nav-items" />
        </template>
      </VerticalNav>
    </component>
    <div class="layout-content-wrapper">
      <header
        class="layout-navbar"
        :class="[{ 'navbar-blur': configStore.isNavbarBlurEnabled }]"
      >
        <div class="navbar-content-container">
          <slot
            name="navbar"
            :toggle-vertical-overlay-nav-active="toggleIsOverlayNavActive"
          />
        </div>
      </header>
      <main class="layout-page-content">
        <div class="page-content-container">
          <slot />
        </div>
      </main>
      <footer class="layout-footer">
        <div class="footer-content-container">
          <slot name="footer" />
        </div>
      </footer>
    </div>
    <div
      class="layout-overlay"
      :class="[{ visible: isLayoutOverlayVisible }]"
      @click="() => { isLayoutOverlayVisible = !isLayoutOverlayVisible }"
    />
  </div>
</template>

<style lang="scss">
@use "@configured-variables" as variables;
@use "@layouts/styles/placeholders";
@use "@layouts/styles/mixins";

.layout-wrapper.layout-nav-type-vertical {
  // TODO(v2): Check why we need height in vertical nav & min-height in horizontal nav
  block-size: 100%;

  .layout-content-wrapper {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    min-block-size: 100dvh;
    transition: padding-inline-start 0.2s ease-in-out;
    will-change: padding-inline-start;

    @media screen and (min-width: 1280px) {
      padding-inline-start: variables.$layout-vertical-nav-width;
    }
  }

  .layout-navbar {
    z-index: variables.$layout-vertical-nav-layout-navbar-z-index;
    border-bottom: thin solid rgba(var(--v-border-color), var(--v-border-opacity));

    .navbar-content-container {
      block-size: variables.$layout-vertical-nav-navbar-height;
    }

    @at-root {
      .layout-wrapper.layout-nav-type-vertical {
        .layout-navbar {
          @if variables.$layout-vertical-nav-navbar-is-contained {
            @include mixins.boxed-content;
          }

          // else
          @else {
            .navbar-content-container {
              @include mixins.boxed-content;
            }
          }
        }
      }
    }
  }

  &.layout-navbar-sticky .layout-navbar {
    @extend %layout-navbar-sticky;
  }

  &.layout-navbar-hidden .layout-navbar {
    @extend %layout-navbar-hidden;
  }

  // 👉 Footer
  .layout-footer {
    @include mixins.boxed-content;
  }

  // 👉 Layout overlay
  .layout-overlay {
    position: fixed;
    z-index: variables.$layout-overlay-z-index;
    background-color: rgb(0 0 0 / 60%);
    cursor: pointer;
    inset: 0;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.25s ease-in-out;
    will-change: opacity;

    &.visible {
      opacity: 1;
      pointer-events: auto;
    }
  }

  // Adjust right column pl when vertical nav is collapsed
  &.layout-vertical-nav-collapsed .layout-content-wrapper {
    @media screen and (min-width: 1280px) {
      padding-inline-start: variables.$layout-vertical-nav-collapsed-width;
    }
  }

  // 👉 Content height fixed
  &.layout-content-height-fixed {
    .layout-content-wrapper {
      max-block-size: 100dvh;
    }

    .layout-page-content {
      display: flex;
      overflow: hidden;

      .page-content-container {
        inline-size: 100%;

        > :first-child {
          max-block-size: 100%;
          overflow-y: auto;
        }
      }
    }
  }
}
</style>

<style lang="scss">
.layout-wrapper.layout-nav-sections {
  > .layout-content-wrapper,
  > .vertical-nav-wrapper .layout-vertical-nav,
  > .vertical-nav-wrapper .nav-link a {
    transition: none;
  }

  > .vertical-nav-wrapper .nav-section-title {
    color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
    text-transform: none;
  }

  > .vertical-nav-wrapper .nav-link a {
    font-size: 0.8125rem;
    line-height: 1.25rem;
  }

  > .vertical-nav-wrapper .nav-link a:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: -2px;
  }

  @media (prefers-reduced-motion: reduce) {
    > .layout-overlay,
    > .vertical-nav-wrapper .layout-vertical-nav * {
      transition: none !important;
    }
  }
}

.layout-wrapper.layout-vertical-nav-tree-submenus {
  > .vertical-nav-wrapper .layout-vertical-nav {
    .nav-link > a,
    .nav-group > .nav-group-label {
      margin-inline: 10px;
      padding-inline: 12px;
      border-radius: 8px !important;
    }

    .nav-link .nav-item-icon,
    .nav-group > .nav-group-label .nav-item-icon {
      font-size: 1.25rem;
      inline-size: 1.25rem;
    }

    .nav-group > .nav-group-children {
      margin-inline-start: 31px;
      margin-block: 4px 6px;
      padding-inline-start: 12px;
      border-inline-start: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));

      .nav-link > a {
        margin-inline: 0 10px;
        padding-inline: 10px;
        block-size: 2.125rem !important;
        border-radius: 8px !important;
      }

      .nav-link .nav-item-icon {
        display: none;
      }
    }

    .nav-group.open > .nav-group-label::before {
      opacity: 0;
    }
  }

  &.layout-vertical-nav-collapsed {
    > .vertical-nav-wrapper .layout-vertical-nav:not(.hovered) {
      .nav-link > a,
      .nav-group > .nav-group-label {
        margin-inline: 10px;
        padding-inline: 12px;
      }
    }
  }
}

.layout-wrapper.layout-vertical-nav-floating {
  > .vertical-nav-wrapper {
    padding: 12px;
  }

  > .vertical-nav-wrapper .layout-vertical-nav {
    border-radius: 12px;
    border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
    box-shadow: 0 4px 16px rgba(var(--v-shadow-key-umbra-color), 0.08);
  }
}
</style>
