<script setup lang="ts">
const props = defineProps<{
  enabled: boolean
}>()

const {
  activePresetId,
  stageCssVars,
  stageStyleMode,
  stageDensityMode,
} = useDesignSystemTheme()

const isStageActive = computed(() => props.enabled && activePresetId.value !== 'materio')
</script>

<template>
  <div
    class="ds-theme-stage"
    :class="{ 'ds-theme-stage--active': isStageActive }"
    :data-ds-style="isStageActive ? stageStyleMode : undefined"
    :data-ds-density="isStageActive ? stageDensityMode : undefined"
    :style="isStageActive ? stageCssVars : undefined"
  >
    <slot />
  </div>
</template>

<style scoped>
:global(html[data-ds-theme-active="true"] body),
:global(html[data-ds-theme-active="true"] .v-application),
:global(html[data-ds-theme-active="true"] .v-overlay-container),
:global(html[data-ds-theme-active="true"] .layout-vertical-nav),
:global(html[data-ds-theme-active="true"] .layout-horizontal-nav),
:global(html[data-ds-theme-active="true"] .layout-navbar),
:global(html[data-ds-theme-active="true"] .nav-item-title),
:global(html[data-ds-theme-active="true"] .nav-section-title),
:global(html[data-ds-theme-active="true"] .text-h1),
:global(html[data-ds-theme-active="true"] .text-h2),
:global(html[data-ds-theme-active="true"] .text-h3),
:global(html[data-ds-theme-active="true"] .text-h4),
:global(html[data-ds-theme-active="true"] .text-h5),
:global(html[data-ds-theme-active="true"] .text-h6),
:global(html[data-ds-theme-active="true"] .text-subtitle-1),
:global(html[data-ds-theme-active="true"] .text-subtitle-2),
:global(html[data-ds-theme-active="true"] .text-body-1),
:global(html[data-ds-theme-active="true"] .text-body-2),
:global(html[data-ds-theme-active="true"] .text-caption),
:global(html[data-ds-theme-active="true"] .text-overline),
:global(html[data-ds-theme-active="true"] .text-button),
:global(html[data-ds-theme-active="true"] .v-list-item-title),
:global(html[data-ds-theme-active="true"] .v-list-item-subtitle),
:global(html[data-ds-theme-active="true"] .v-btn) {
  font-family: var(--ds-font) !important;
}

.ds-theme-stage--active {
  font-family: var(--ds-font) !important;

  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4),
  :deep(h5),
  :deep(h6),
  :deep(p),
  :deep(th),
  :deep(td),
  :deep(label),
  :deep(input),
  :deep(textarea),
  :deep(button),
  :deep(.text-h1),
  :deep(.text-h2),
  :deep(.text-h3),
  :deep(.text-h4),
  :deep(.text-h5),
  :deep(.text-h6),
  :deep(.text-subtitle-1),
  :deep(.text-subtitle-2),
  :deep(.text-body-1),
  :deep(.text-body-2),
  :deep(.text-caption),
  :deep(.text-overline),
  :deep(.text-button),
  :deep(.v-card),
  :deep(.v-card-title),
  :deep(.v-card-subtitle),
  :deep(.v-card-text),
  :deep(.v-alert),
  :deep(.v-expansion-panel),
  :deep(.v-table),
  :deep(.v-data-table),
  :deep(.v-field),
  :deep(.v-field__input),
  :deep(.v-label),
  :deep(.v-btn),
  :deep(.v-tab),
  :deep(.v-chip),
  :deep(.v-list-item-title),
  :deep(.v-list-item-subtitle),
  :deep(.v-breadcrumbs),
  :deep(.apexcharts-text),
  :deep(.apexcharts-legend-text) {
    font-family: var(--ds-font) !important;
  }

  :deep(.v-card),
  :deep(.v-alert),
  :deep(.v-expansion-panel),
  :deep(.doc-example),
  :deep(.v-table),
  :deep(.v-data-table) {
    border-radius: var(--ds-radius) !important;
  }

  :deep(.v-field) {
    border-radius: var(--ds-field-radius) !important;
  }

  :deep(.v-btn:not(.v-btn--icon):not(.custom-toggle-group .v-btn)) {
    border-radius: var(--ds-btn-radius) !important;
  }

  &[data-ds-style="elevated"] :deep(.v-card:not(.brand-tint-card)) {
    border-color: transparent !important;
    box-shadow: 0 4px 16px rgba(var(--v-shadow-key-umbra-color), var(--v-shadow-sm-opacity)) !important;
  }

  &[data-ds-style="bordered"] :deep(.v-card) {
    box-shadow: none !important;
  }

  &[data-ds-density="compact"] {
    :deep(.v-card-text.pa-6) {
      padding: 16px !important;
    }

    :deep(.v-field__input) {
      min-block-size: 38px !important;
      padding-block: 6px !important;
    }

    :deep(.v-btn--size-default:not(.v-btn--icon)) {
      height: 34px !important;
    }
  }
}
</style>
