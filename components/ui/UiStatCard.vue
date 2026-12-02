<script setup lang="ts">
type StatColor = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error'

withDefaults(defineProps<{
  label: string
  value: string | number
  variant?: 'status' | 'period' | 'summary'
  icon?: string
  color?: StatColor
  period?: string
  supportingText?: string
}>(), { variant: 'summary', color: 'primary' })
</script>

<template>
  <VCard class="ui-stat-card" :class="[`ui-stat-card--${variant}`, `ui-stat-card--${color}`]" variant="outlined">
    <VCardText class="pa-5">
      <template v-if="variant === 'status'">
        <div class="d-flex align-center flex-wrap gap-4 mb-2">
          <VAvatar v-if="icon" :color="color" variant="tonal" rounded="sm" size="40"><VIcon :icon="icon" size="24" /></VAvatar>
          <span class="text-h4 tabular-nums">{{ value }}</span>
        </div>
        <h3 class="text-body-1 font-weight-medium">{{ label }}</h3>
        <p v-if="supportingText" class="text-body-2 text-medium-emphasis mt-1 mb-0">{{ supportingText }}</p>
      </template>
      <template v-else-if="variant === 'period'">
        <div class="d-flex align-start justify-space-between flex-wrap gap-2 mb-4">
          <VIcon v-if="icon" :icon="icon" :color="color" size="24" />
          <span v-if="period" class="text-body-2 text-medium-emphasis">{{ period }}</span>
        </div>
        <p class="text-h4 tabular-nums mb-1">{{ value }}</p>
        <h3 class="text-body-1 font-weight-medium">{{ label }}</h3>
        <p v-if="supportingText" class="text-body-2 text-medium-emphasis mt-1 mb-0">{{ supportingText }}</p>
      </template>
      <template v-else>
        <h3 class="text-body-1 font-weight-medium">{{ label }}</h3>
        <p v-if="period" class="text-body-2 text-medium-emphasis mt-1 mb-0">{{ period }}</p>
        <p class="text-h4 tabular-nums mt-4 mb-0">{{ value }}</p>
        <p v-if="supportingText" class="text-body-2 text-medium-emphasis mt-1 mb-0">{{ supportingText }}</p>
      </template>
    </VCardText>
  </VCard>
</template>

<style scoped>
.ui-stat-card { position: relative; block-size: 100%; min-inline-size: 0; border-radius: 6px; border-color: rgba(var(--v-border-color), var(--v-border-opacity)); background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-on-surface)); box-shadow: none; }
.ui-stat-card--primary { --stat-tone: var(--v-theme-primary); }
.ui-stat-card--secondary { --stat-tone: var(--v-theme-secondary); }
.ui-stat-card--success { --stat-tone: var(--v-theme-success); }
.ui-stat-card--info { --stat-tone: var(--v-theme-info); }
.ui-stat-card--warning { --stat-tone: var(--v-theme-warning); }
.ui-stat-card--error { --stat-tone: var(--v-theme-error); }
.ui-stat-card--status { border-block-end: 2px solid rgb(var(--stat-tone)); }
.ui-stat-card--period::before { position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: 3px; background: rgb(var(--stat-tone)); content: ''; }
.ui-stat-card :deep(.v-card-text) { overflow-wrap: anywhere; }
</style>
