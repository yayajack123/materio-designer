<script lang="ts" setup>
import { appNavItems, bottomNavItems, kitSidebarItems, showcaseSidebarItems } from '@/navigation/vertical'
import { themeConfig } from '@themeConfig'

// Components
import DesignSystemThemeStage from '@/layouts/components/DesignSystemThemeStage.vue'
import NavBarNotifications from '@/layouts/components/NavBarNotifications.vue'
import NavbarDesignSystemSearch from '@/layouts/components/NavbarDesignSystemSearch.vue'
import NavbarDesignSystemThemeSwitcher from '@/layouts/components/NavbarDesignSystemThemeSwitcher.vue'
import NavbarKitSwitcher from '@/layouts/components/NavbarKitSwitcher.vue'
import NavbarThemeSwitcher from '@/layouts/components/NavbarThemeSwitcher.vue'
import UserProfile from '@/layouts/components/UserProfile.vue'
import NavBarI18n from '@core/components/I18n.vue'

// @layouts plugin
import { VerticalNavLayout } from '@layouts'

const { showKit, isKitRoute, kitSection } = useKitMode()
const isKitSidebar = computed(() => showKit && isKitRoute.value)
const activeNavItems = computed(() => {
  if (!isKitSidebar.value)
    return appNavItems

  return kitSection.value === 'showcase' ? showcaseSidebarItems : kitSidebarItems
})
</script>

<template>
  <VerticalNavLayout
    :nav-items="activeNavItems"
    :bottom-nav-items="bottomNavItems"
    :disable-nav-collapse="isKitSidebar"
  >
    <!-- 👉 navbar -->
    <template #navbar="{ toggleVerticalOverlayNavActive }">
      <div class="d-flex h-100 align-center">
        <IconBtn
          id="vertical-nav-toggle-btn"
          class="ms-n2 d-lg-none"
          @click="toggleVerticalOverlayNavActive(true)"
        >
          <VIcon icon="ri-menu-line" />
        </IconBtn>

        <VSpacer />

        <NavBarI18n
          v-if="themeConfig.app.i18n.enable && themeConfig.app.i18n.langConfig?.length"
          :languages="themeConfig.app.i18n.langConfig"
        />
        <NavbarDesignSystemSearch
          v-if="showKit && isKitRoute"
          compact
          class="me-2"
        />
        <NavbarKitSwitcher v-if="showKit" />
        <NavbarDesignSystemThemeSwitcher
          v-if="showKit && isKitRoute"
          class="me-1"
        />
        <NavbarThemeSwitcher class="me-2" />
        <NavBarNotifications class="me-2" />

        <UserProfile />
      </div>
    </template>

    <!-- 👉 Pages -->
    <DesignSystemThemeStage :enabled="showKit && isKitRoute">
      <slot />
    </DesignSystemThemeStage>

    <!-- 👉 Footer -->
    <template #footer>
      <!-- <Footer /> -->
    </template>

    <!-- 👉 Customizer -->
    <!-- <TheCustomizer /> -->
  </VerticalNavLayout>
</template>
