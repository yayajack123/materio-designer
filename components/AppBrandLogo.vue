<script setup lang="ts">
import logo from '@images/timedoor-ads-logo.svg?raw'
</script>

<template>
  <span class="brand-logo d-inline-flex align-center gap-2 gap-sm-3">
    <span
      class="brand-logo__mark d-flex flex-shrink-0 text-primary"
      aria-hidden="true"
      v-html="logo"
    />
    <span class="brand-logo__copy d-flex flex-column">
      <span class="text-h6 text-sm-h5 font-weight-medium text-no-wrap">Timedoor <strong class="font-weight-bold">ADS</strong></span>
      <span class="text-caption text-medium-emphasis">Build with Materio</span>
    </span>
  </span>
</template>

<style scoped>
.brand-logo {
  flex-shrink: 0;
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
  font-family: var(--ds-font, inherit);
}

.brand-logo__copy {
  gap: 0;
  max-inline-size: 10rem;
}

.brand-logo__copy > span {
  font-family: inherit !important;
  line-height: 1.1 !important;
}

@media (max-width: 599px) {
  .brand-logo__mark :deep(svg) {
    inline-size: 24px;
    block-size: 24px;
  }
}
</style>
