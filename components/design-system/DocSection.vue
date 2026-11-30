<script setup lang="ts">
defineProps<{
  id: string
  title: string
  description?: string
}>()
</script>

<template>
  <section :id="id" class="doc-section" tabindex="-1" :aria-labelledby="`${id}-title`">
    <h2 :id="`${id}-title`" class="text-h5 text-high-emphasis mb-2">
      {{ title }}
    </h2>
    <p v-if="description || $slots.description" class="doc-section__description text-body-2 text-medium-emphasis mb-0">
      <slot name="description">{{ description }}</slot>
    </p>
    <div class="doc-section__content">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.doc-section {
  padding-block-start: 48px;
  scroll-margin-block-start: 88px;
  outline: none;
}

.doc-section__description {
  max-inline-size: 720px;
}

.doc-section__content {
  margin-block-start: 24px;
}
</style>
