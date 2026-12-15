<script setup lang="ts">
const route = useRoute()
const { isKitRoute, isDesignSystemRoute, isShowcaseRoute } = useKitMode()

interface KitSwitchOption {
  id: string
  label: string
  subtitle: string
  to: string
  icon: string
  isActive: boolean
}

const activeMode = computed(() => {
  if (isDesignSystemRoute.value) {
    return {
      label: 'Design System',
      icon: 'ri-palette-line',
    }
  }

  if (isShowcaseRoute.value) {
    return {
      label: 'UI Showcase',
      icon: 'ri-layout-grid-line',
    }
  }

  if (route.path === '/create') {
    return {
      label: 'Design Studio',
      icon: 'ri-equalizer-2-line',
    }
  }

  return {
    label: 'Real App',
    icon: 'ri-apps-line',
  }
})

const switchOptions = computed<KitSwitchOption[]>(() => [
  {
    id: 'design-system',
    label: 'Design System',
    subtitle: 'Getting started, foundations, and components',
    to: '/design-system',
    icon: 'ri-palette-line',
    isActive: isDesignSystemRoute.value,
  },
  {
    id: 'ui-showcase',
    label: 'UI Showcase',
    subtitle: 'E-commerce, Booking & Edutech',
    to: '/showcase',
    icon: 'ri-layout-grid-line',
    isActive: isShowcaseRoute.value,
  },
  {
    id: 'create',
    label: 'Design Studio',
    subtitle: 'Kustomisasi tema & export token',
    to: '/create',
    icon: 'ri-equalizer-2-line',
    isActive: route.path === '/create',
  },
  {
    id: 'app',
    label: 'Real App',
    subtitle: 'Workspace & fitur aplikasi',
    to: '/workspace',
    icon: 'ri-apps-line',
    isActive: !isKitRoute.value && route.path !== '/create' && route.path !== '/landing',
  },
])
</script>

<template>
  <VMenu
    location="bottom end"
    :offset="8"
    width="268"
  >
    <template #activator="{ props }">
      <VBtn
        v-bind="props"
        size="small"
        variant="tonal"
        color="primary"
        class="me-2"
        :aria-label="`Switch workspace mode (${activeMode.label})`"
      >
        <VIcon
          :icon="activeMode.icon"
          size="18"
          class="me-sm-1"
          aria-hidden="true"
        />
        <span class="d-none d-sm-inline">{{ activeMode.label }}</span>
        <VIcon
          icon="ri-arrow-down-s-line"
          size="16"
          class="ms-1 d-none d-sm-inline-flex"
          aria-hidden="true"
        />
      </VBtn>
    </template>

    <VList
      density="compact"
      nav
    >
      <VListItem
        v-for="option in switchOptions"
        :key="option.id"
        :to="option.to"
        :active="option.isActive"
        :aria-current="option.isActive ? 'page' : undefined"
        color="primary"
      >
        <template #prepend>
          <VIcon
            :icon="option.icon"
            size="18"
            aria-hidden="true"
          />
        </template>

        <VListItemTitle>{{ option.label }}</VListItemTitle>
        <VListItemSubtitle>{{ option.subtitle }}</VListItemSubtitle>

        <template
          v-if="option.isActive"
          #append
        >
          <VIcon
            icon="ri-check-line"
            size="16"
            aria-hidden="true"
          />
        </template>
      </VListItem>
    </VList>
  </VMenu>
</template>
