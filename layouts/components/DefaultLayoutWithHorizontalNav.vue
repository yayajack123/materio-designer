<script lang="ts" setup>
import { appNavItems, kitNavItems, showcaseNavItems } from '@/navigation/horizontal'

import { themeConfig } from '@themeConfig'

// Components
import DesignSystemThemeStage from '@/layouts/components/DesignSystemThemeStage.vue'
import NavbarDesignSystemSearch from '@/layouts/components/NavbarDesignSystemSearch.vue'
import NavbarDesignSystemThemeSwitcher from '@/layouts/components/NavbarDesignSystemThemeSwitcher.vue'
import NavbarKitSwitcher from '@/layouts/components/NavbarKitSwitcher.vue'
import NavbarThemeSwitcher from '@/layouts/components/NavbarThemeSwitcher.vue'
import UserProfile from '@/layouts/components/UserProfile.vue'
import NavBarI18n from '@core/components/I18n.vue'
import { HorizontalNavLayout } from '@layouts'
import { VNodeRenderer } from '@layouts/components/VNodeRenderer'

const { showKit, isKitRoute, kitSection } = useKitMode()
const activeNavItems = computed(() => {
  if (!showKit || !isKitRoute.value)
    return appNavItems

  return kitSection.value === 'showcase' ? showcaseNavItems : kitNavItems
})
</script>

<template>
  <HorizontalNavLayout :nav-items="activeNavItems">
    <!-- 👉 navbar -->
    <template #navbar>
      <NuxtLink
        to="/"
        class="d-flex align-start gap-x-4"
      >
        <VNodeRenderer :nodes="themeConfig.app.logo" />

        <h1 class="leading-normal text-xl text-uppercase">
          {{ themeConfig.app.title }}
        </h1>
      </NuxtLink>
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
      <UserProfile />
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
  </HorizontalNavLayout>
</template>
