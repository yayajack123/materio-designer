<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'

export interface DocPageSection {
  id: string
  title: string
}

const props = defineProps<{
  title: string
  description?: string
  sections: DocPageSection[]
}>()

const reducedMotion = usePreferredReducedMotion()
const activeId = ref(props.sections[0]?.id ?? '')
let observer: IntersectionObserver | null = null

const observeSections = () => {
  observer?.disconnect()
  if (typeof IntersectionObserver === 'undefined') return

  // Active section = the topmost one crossing the band just below the navbar.
  observer = new IntersectionObserver(entries => {
    const visible = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

    if (visible[0])
      activeId.value = visible[0].target.id
  }, { rootMargin: '-88px 0px -65% 0px' })

  props.sections.forEach(section => {
    const element = document.getElementById(section.id)
    if (element) observer?.observe(element)
  })
}

onMounted(observeSections)
watch(() => props.sections.map(section => section.id).join('|'), () => nextTick(observeSections))
onBeforeUnmount(() => observer?.disconnect())

const goTo = (id: string) => {
  const element = document.getElementById(id)
  if (!element) return

  activeId.value = id
  element.scrollIntoView({ behavior: reducedMotion.value === 'reduce' ? 'auto' : 'smooth', block: 'start' })
  element.focus({ preventScroll: true })
  history.replaceState(history.state, '', `#${id}`)
}
</script>

<template>
  <article class="doc-layout bg-surface">
    <div class="doc-layout__main">
      <header class="doc-layout__header">
        <div class="d-flex flex-wrap align-start justify-space-between gap-4">
          <div class="doc-layout__heading">
            <h1 class="text-h4 text-high-emphasis mb-2">
              {{ title }}
            </h1>
            <p v-if="description" class="text-body-1 text-medium-emphasis mb-0">
              {{ description }}
            </p>
          </div>
          <div v-if="$slots.actions" class="d-flex flex-wrap align-center gap-2">
            <slot name="actions" />
          </div>
        </div>
        <div v-if="$slots.meta" class="mt-4">
          <slot name="meta" />
        </div>
      </header>

      <div class="doc-layout__body">
        <slot />
      </div>
    </div>

    <nav v-if="sections.length" class="doc-layout__toc" aria-labelledby="doc-toc-title">
      <div class="doc-layout__toc-inner">
        <p id="doc-toc-title" class="text-body-2 font-weight-medium text-high-emphasis mb-3">
          On this page
        </p>
        <ul class="doc-toc">
          <li v-for="section in sections" :key="section.id">
            <a
              :href="`#${section.id}`"
              class="doc-toc__link text-body-2"
              :class="{ 'doc-toc__link--active': activeId === section.id }"
              :aria-current="activeId === section.id ? 'location' : undefined"
              @click.prevent="goTo(section.id)"
            >
              {{ section.title }}
            </a>
          </li>
        </ul>
      </div>
    </nav>
  </article>
</template>

<style scoped>
:global(.layout-content-wrapper:has(.doc-layout)),
:global(.layout-content-wrapper:has(.doc-layout) .layout-navbar) {
  background-color: rgb(var(--v-theme-surface));
}

.doc-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  column-gap: 48px;
  inline-size: 100%;
  padding: 0;
}

.doc-layout__main {
  inline-size: 100%;
  max-inline-size: 780px;
  margin-inline: auto;
  min-inline-size: 0;
}

.doc-layout__header {
  padding-block-end: 8px;
}

.doc-layout__heading {
  max-inline-size: 720px;
}

.doc-layout__toc {
  display: none;
}

@media (min-width: 960px) {
  .doc-layout {
    padding-block: 16px;
    padding-inline: 16px;
  }
}

@media (min-width: 1280px) {
  .doc-layout {
    grid-template-columns: minmax(0, 1fr) 200px;
  }

  .doc-layout__toc {
    display: block;
  }
}

.doc-layout__toc-inner {
  position: sticky;
  inset-block-start: 88px;
}

.doc-toc {
  display: flex;
  flex-direction: column;
  padding: 0;
  margin: 0;
  list-style: none;
  border-inline-start: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.doc-toc__link {
  display: block;
  padding-block: 4px;
  padding-inline: 12px;
  margin-inline-start: -1px;
  border-inline-start: 2px solid transparent;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  text-decoration: none;
  transition: color 150ms ease;
}

.doc-toc__link:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
  border-radius: 2px;
}

.doc-toc__link--active {
  border-inline-start-color: rgb(var(--v-theme-primary));
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
  font-weight: 500;
}

@media (hover: hover) and (pointer: fine) {
  .doc-toc__link:hover {
    color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
  }
}

@media (prefers-reduced-motion: reduce) {
  .doc-toc__link {
    transition: none;
  }
}
</style>
