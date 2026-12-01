<script setup lang="ts">
import type { RouteLocationRaw } from '#vue-router'

interface Props {
  title?: string
  titleClass?: string
  description?: string
  back?: RouteLocationRaw
  customBack?: boolean
  backLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  titleClass: 'text-h4',
  backLabel: 'Back',
})

const emit = defineEmits<{
  (e: 'click:back'): void
}>()

const showBack = computed(() => Boolean(props.back || props.customBack))

const handleBackClick = (e: MouseEvent) => {
  if (props.customBack) {
    e.preventDefault()
    e.stopPropagation()
    emit('click:back')
  }
}
</script>

<template>
  <header class="ui-section-header d-flex flex-wrap align-center justify-space-between gap-4 mb-5">
    <div class="ui-section-header__main d-flex align-center gap-3 flex-grow-1">
      <IconBtn
        v-if="showBack"
        color="secondary"
        class="ui-section-header__back flex-shrink-0"
        :aria-label="props.backLabel"
        :to="props.customBack ? undefined : props.back"
        @click="handleBackClick"
      >
        <VIcon
          icon="ri-arrow-left-line"
          aria-hidden="true"
        />
        <VTooltip
          activator="parent"
          location="top"
        >
          {{ props.backLabel }}
        </VTooltip>
      </IconBtn>

      <div
        v-if="$slots.prepend"
        class="ui-section-header__prepend flex-shrink-0"
      >
        <slot name="prepend" />
      </div>

      <div class="ui-section-header__content flex-grow-1">
        <slot>
          <h1
            v-if="props.title"
            :class="[props.titleClass, 'font-weight-medium text-high-emphasis ui-section-header__title mb-0']"
          >
            {{ props.title }}
          </h1>
          <p
            v-if="props.description"
            class="mb-0 text-body-1 text-medium-emphasis ui-section-header__description"
          >
            {{ props.description }}
          </p>
        </slot>
      </div>
    </div>

    <div
      v-if="$slots.actions"
      class="ui-section-header__actions d-flex flex-row align-center flex-wrap gap-3"
    >
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.ui-section-header__main,
.ui-section-header__content {
  min-inline-size: 0;
}

.ui-section-header__title {
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.ui-section-header__description {
  overflow-wrap: anywhere;
  text-wrap: pretty;
}

.ui-section-header__actions {
  flex-direction: row;
}
</style>
