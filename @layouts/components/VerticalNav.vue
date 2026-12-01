<script lang="ts" setup>
import type { Component } from 'vue'
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import { VNodeRenderer } from './VNodeRenderer'
import { layoutConfig } from '@layouts'
import { VerticalNavGroup, VerticalNavLink, VerticalNavSectionTitle } from '@layouts/components'
import { useLayoutConfigStore } from '@layouts/stores/config'
import {
  injectionKeyDisableNavCollapse,
  injectionKeyIsVerticalNavHovered,
  injectionKeyPreviewOverlayOverride,
  injectionKeyVerticalNavCollapsedOverride,
} from '@layouts/symbols'
import type { NavGroup, NavLink, NavSectionTitle, VerticalNavItems } from '@layouts/types'

import { useAuthStore } from '~/stores/auth'

const props = withDefaults(defineProps<Props>(), {
  tag: 'aside',
})

const { $api } = useNuxtApp()
const navbarPermission = ref({})

const { userPermission } = storeToRefs(useAuthStore())

interface Props {
  tag?: string | Component
  navItems: VerticalNavItems
  bottomNavItems?: VerticalNavItems
  isOverlayNavActive: boolean
  toggleIsOverlayNavActive: (value: boolean) => void
}

const refNav = ref()

const isHovered = useElementHover(refNav)

provide(injectionKeyIsVerticalNavHovered, isHovered)

const configStore = useLayoutConfigStore()
const disableNavCollapse = inject(injectionKeyDisableNavCollapse, ref(false))
const collapsedOverride = inject(injectionKeyVerticalNavCollapsedOverride, null)
const overlayOverride = inject(injectionKeyPreviewOverlayOverride, null)

const isNavCollapsed = computed({
  get: () => (collapsedOverride ? collapsedOverride.value : configStore.isVerticalNavCollapsed),
  set: val => {
    if (collapsedOverride)
      collapsedOverride.value = val
    else
      configStore.isVerticalNavCollapsed = val
  },
})

const isOverlayMode = computed(() => (overlayOverride ? overlayOverride.value : configStore.isLessThanOverlayNavBreakpoint))

const resolveNavItemComponent = (item: NavLink | NavSectionTitle | NavGroup): unknown => {
  if ('heading' in item)
    return VerticalNavSectionTitle
  if ('children' in item)
    return VerticalNavGroup

  return VerticalNavLink
}

/*
  ℹ️ Close overlay side when route is changed
  Close overlay vertical nav when link is clicked
*/
const route = useRoute()

watch(() => route.name, () => {
  props.toggleIsOverlayNavActive(false)
})

const isVerticalNavScrolled = ref(false)
const updateIsVerticalNavScrolled = (val: boolean) => isVerticalNavScrolled.value = val

const handleNavScroll = (evt: Event) => {
  isVerticalNavScrolled.value = (evt.target as HTMLElement).scrollTop > 0
}

const hideTitleAndIcon = configStore.isVerticalNavMini(isHovered)
</script>

<template>
  <Component
    :is="props.tag"
    ref="refNav"
    class="layout-vertical-nav"
    :class="[
      {
        'overlay-nav': isOverlayMode,
        'hovered': isHovered,
        'visible': isOverlayNavActive,
        'scrolled': isVerticalNavScrolled,
      },
    ]"
  >
    <!-- 👉 Header -->
    <div class="nav-header">
      <slot name="nav-header">
        <NuxtLink
          to="/"
          class="app-logo app-title-wrapper"
        >
          <VNodeRenderer :nodes="layoutConfig.app.logo" />
        </NuxtLink>
        <!-- 👉 Vertical nav actions -->
        <!-- Show toggle collapsible in >md and close button in <md -->
        <div class="header-action">
          <Component
            v-if="!disableNavCollapse && !isOverlayMode"
            :is="layoutConfig.app.iconRenderer || 'div'"
            v-show="isNavCollapsed"
            class="d-none nav-unpin"
            :class="isNavCollapsed && 'd-lg-block'"
            v-bind="layoutConfig.icons.verticalNavUnPinned"
            @click="isNavCollapsed = !isNavCollapsed"
          />
          <Component
            v-if="!disableNavCollapse && !isOverlayMode"
            :is="layoutConfig.app.iconRenderer || 'div'"
            v-show="!isNavCollapsed"
            class="d-none nav-pin"
            :class="!isNavCollapsed && 'd-lg-block'"
            v-bind="layoutConfig.icons.verticalNavPinned"
            @click="isNavCollapsed = !isNavCollapsed"
          />
          <Component
            v-if="!overlayOverride || isOverlayMode"
            :is="layoutConfig.app.iconRenderer || 'div'"
            :class="overlayOverride ? 'd-block' : 'd-lg-none'"
            v-bind="layoutConfig.icons.close"
            @click="toggleIsOverlayNavActive(false)"
          />
        </div>
      </slot>
    </div>
    <slot name="before-nav-items">
      <div class="vertical-nav-items-shadow" />
    </slot>
    <slot
      name="nav-items"
      :update-is-vertical-nav-scrolled="updateIsVerticalNavScrolled"
    >
      <PerfectScrollbar
        :key="configStore.isAppRTL"
        tag="ul"
        class="nav-items"
        :options="{ wheelPropagation: false }"
        @ps-scroll-y="handleNavScroll"
      >
        <template
          v-for="(item, index) in navItems"
          :key="index"
        >
          <Component
            :is="resolveNavItemComponent(item)"
            v-if="userPermission.includes(item.permission) || !item.permission"
            :item="item"
          />
        </template>
      </PerfectScrollbar>
    </slot>

    <slot name="after-nav-items">
      <div
        v-if="props.bottomNavItems?.length"
        class="nav-bottom-items pt-2 pb-2"
      >
        <ul class="nav-items-bottom p-0 m-0">
          <template
            v-for="(item, index) in props.bottomNavItems"
            :key="index"
          >
            <Component
              :is="resolveNavItemComponent(item)"
              v-if="userPermission.includes(item.permission) || !item.permission"
              :item="item"
            />
          </template>
        </ul>
      </div>
    </slot>
  </Component>
</template>

<style lang="scss" scoped>
.app-logo {
  display: flex;
  align-items: center;
  column-gap: 0.75rem;

  .app-logo-title {
    font-size: 1.25rem;
    font-weight: 600;
    line-height: 1.75rem;
    text-transform: uppercase;
  }
}
</style>

<style lang="scss">
@use "@configured-variables" as variables;
@use "@layouts/styles/mixins";

// 👉 Vertical Nav
.layout-vertical-nav {
  position: fixed;
  z-index: variables.$layout-vertical-nav-z-index;
  display: flex;
  flex-direction: column;
  block-size: 100%;
  inline-size: variables.$layout-vertical-nav-width;
  inset-block-start: 0;
  inset-inline-start: 0;
  transition: inline-size 0.25s ease-in-out, box-shadow 0.25s ease-in-out;
  will-change: transform, inline-size;

  .nav-header {
    display: flex;
    align-items: center;

    .header-action {
      cursor: pointer;

      @at-root {
        #{variables.$selector-vertical-nav-mini} .nav-header .header-action {
          &.nav-pin,
          &.nav-unpin {
            display: none !important;
          }
        }
      }
    }
  }

  .app-title-wrapper {
    margin-inline-end: auto;
  }

  .nav-items {
    flex: 1 1 auto;
    min-height: 0;

    // ℹ️ We no loner needs this overflow styles as perfect scrollbar applies it
    // overflow-x: hidden;

    // // ℹ️ We used `overflow-y` instead of `overflow` to mitigate overflow x. Revert back if any issue found.
    // overflow-y: auto;
  }

  .nav-bottom-items {
    flex-shrink: 0;
    margin-top: auto;
    border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  }

  .nav-items-bottom {
    list-style: none;
  }

  .nav-item-title {
    overflow: hidden;
    margin-inline-end: auto;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  // 👉 Collapsed
  .layout-vertical-nav-collapsed & {
    &:not(.hovered) {
      inline-size: variables.$layout-vertical-nav-collapsed-width;
    }
  }
}

// Small screen vertical nav transition
@media (max-width: 1279px) {
  .layout-vertical-nav {
    &:not(.visible) {
      transform: translateX(-#{variables.$layout-vertical-nav-width});

      @include mixins.rtl {
        transform: translateX(variables.$layout-vertical-nav-width);
      }
    }

    transition: transform 0.25s ease-in-out;
  }
}
</style>
