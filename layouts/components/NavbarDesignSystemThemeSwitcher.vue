<script setup lang="ts">
import { useTheme } from 'vuetify'

const vuetifyTheme = useTheme()
const {
  presets,
  activePresetId,
  activePreset,
  activeFont,
  applyPreset,
  syncPresetColors,
  restoreDefaultColors,
  getPresetSwatchDots,
  getPresetSurfaceColor,
} = useDesignSystemTheme()

const isDark = computed(() => Boolean(vuetifyTheme.global.current.value.dark))

useHead(() => ({
  link: activeFont.value.googleFontHref
    ? [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { key: `ds-font-${activeFont.value.id}`, rel: 'stylesheet', href: activeFont.value.googleFontHref },
      ]
    : [],
}))

onMounted(() => {
  syncPresetColors(activePresetId.value)
})

onBeforeUnmount(() => {
  restoreDefaultColors()
})
</script>

<template>
  <VMenu
    location="bottom end"
    :offset="8"
    width="272"
  >
    <template #activator="{ props: menuProps }">
      <VBtn
        v-bind="menuProps"
        variant="text"
        color="default"
        size="small"
        class="ds-theme-switcher-btn px-2"
        :aria-label="`Theme preset: ${activePreset.label}`"
      >
        <span
          class="ds-theme-swatch"
          :style="{ backgroundColor: getPresetSurfaceColor(activePreset, isDark) }"
          aria-hidden="true"
        >
          <span
            v-for="(dotColor, index) in getPresetSwatchDots(activePreset, isDark)"
            :key="index"
            class="ds-theme-swatch__dot"
            :style="{ backgroundColor: dotColor }"
          />
        </span>

        <VIcon
          icon="ri-arrow-down-s-line"
          size="16"
          class="ms-1 text-medium-emphasis"
          aria-hidden="true"
        />

        <VTooltip
          activator="parent"
          open-delay="800"
          scroll-strategy="close"
        >
          <span>Theme: {{ activePreset.label }}</span>
        </VTooltip>
      </VBtn>
    </template>

    <VList
      density="compact"
      nav
    >
      <VListSubheader class="text-caption font-weight-medium">
        Theme
      </VListSubheader>

      <VListItem
        v-for="preset in presets"
        :key="preset.id"
        :active="preset.id === activePresetId"
        color="primary"
        @click="applyPreset(preset.id)"
      >
        <template #prepend>
          <span
            class="ds-theme-swatch me-3"
            :style="{ backgroundColor: getPresetSurfaceColor(preset, isDark) }"
            aria-hidden="true"
          >
            <span
              v-for="(dotColor, index) in getPresetSwatchDots(preset, isDark)"
              :key="index"
              class="ds-theme-swatch__dot"
              :style="{ backgroundColor: dotColor }"
            />
          </span>
        </template>

        <VListItemTitle class="text-body-2 font-weight-medium">
          {{ preset.label }}
        </VListItemTitle>
        <VListItemSubtitle class="text-caption">
          {{ preset.summary }}
        </VListItemSubtitle>

        <template
          v-if="preset.id === activePresetId"
          #append
        >
          <VIcon
            icon="ri-check-line"
            size="16"
            color="primary"
            aria-hidden="true"
          />
        </template>
      </VListItem>
    </VList>
  </VMenu>
</template>

<style scoped>
.ds-theme-switcher-btn {
  min-inline-size: 0;
}

.ds-theme-swatch {
  display: inline-grid;
  flex-shrink: 0;
  padding: 3px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 6px;
  gap: 2px;
  grid-template-columns: repeat(2, 5px);
  grid-template-rows: repeat(2, 5px);
}

.ds-theme-swatch__dot {
  display: block;
  border-radius: 999px;
  block-size: 5px;
  inline-size: 5px;
}
</style>
