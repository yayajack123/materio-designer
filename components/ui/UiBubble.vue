<script setup lang="ts">
export type BubbleVariant = 'default' | 'secondary' | 'muted' | 'tinted' | 'outline' | 'ghost' | 'destructive'

withDefaults(defineProps<{
  align?: 'start' | 'end'
  variant?: BubbleVariant
}>(), {
  align: 'start',
  variant: 'secondary',
})
</script>

<template>
  <div class="ui-bubble" :data-align="align" :data-variant="variant">
    <div class="ui-bubble__content">
      <slot />
    </div>
    <div v-if="$slots.reactions" class="ui-bubble__reactions">
      <slot name="reactions" />
    </div>
  </div>
</template>

<style scoped>
.ui-bubble {
  inline-size: fit-content;
  max-inline-size: 82%;
  min-inline-size: 0;
  margin-inline-end: auto;
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
}

.ui-bubble[data-align='end'] {
  margin-inline: auto 0;
}

.ui-bubble__content {
  padding: 10px 16px;
  border-radius: 6px;
  border-start-start-radius: 2px;
  background: rgb(var(--v-theme-surface));
  box-shadow: 0 2px 4px rgba(var(--v-shadow-key-umbra-color), 0.1);
  font-size: 0.9375rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

[data-align='end'] > .ui-bubble__content {
  border-start-start-radius: 6px;
  border-start-end-radius: 2px;
}

[data-variant='default'] > .ui-bubble__content {
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

[data-variant='muted'] > .ui-bubble__content {
  background: rgba(var(--v-theme-on-surface), 0.08);
}

[data-variant='tinted'] > .ui-bubble__content {
  background: rgba(var(--v-theme-primary), 0.12);
}

[data-variant='outline'] > .ui-bubble__content {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: transparent;
  box-shadow: none;
}

[data-variant='destructive'] > .ui-bubble__content {
  background: rgba(var(--v-theme-error), 0.12);
  box-shadow: none;
}

.ui-bubble[data-variant='ghost'] {
  max-inline-size: 100%;
}

[data-variant='ghost'] > .ui-bubble__content {
  padding: 0;
  background: transparent;
  box-shadow: none;
}

.ui-bubble__reactions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-block-start: 4px;
}

[data-align='end'] > .ui-bubble__reactions {
  justify-content: flex-end;
}
</style>
