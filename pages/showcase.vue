<script setup lang="ts">
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import {
  SHOWCASE_DOMAINS,
  SHOWCASE_ITEMS,
  type ShowcaseDomainId,
  type ShowcaseDomainMeta,
  type ShowcaseItem,
} from '@/data/uiShowcase'

definePageMeta({
  public: true,
})

useHead({
  title: 'UI Showcase — Materio Designer',
})

type DomainFilter = 'all' | ShowcaseDomainId

const route = useRoute()
const router = useRouter()

const validDomain = (value: unknown): DomainFilter => {
  if (value === 'ecommerce' || value === 'booking' || value === 'edutech')
    return value
  return 'all'
}

const activeDomain = ref<DomainFilter>(validDomain(route.query.domain))

watch(
  () => route.query.domain,
  (value) => {
    activeDomain.value = validDomain(value)
  },
)

const selectDomain = (domain: DomainFilter) => {
  activeDomain.value = domain
  const nextQuery = { ...route.query }
  if (domain === 'all')
    delete nextQuery.domain
  else
    nextQuery.domain = domain

  router.replace({ query: nextQuery })
}

const domainCounts = computed<Record<DomainFilter, number>>(() => {
  const counts: Record<DomainFilter, number> = {
    all: SHOWCASE_ITEMS.length,
    ecommerce: 0,
    booking: 0,
    edutech: 0,
  }

  for (const item of SHOWCASE_ITEMS)
    counts[item.domain] += 1

  return counts
})

interface FilteredDomainGroup {
  domain: ShowcaseDomainMeta
  items: ShowcaseItem[]
}

const filteredGroups = computed<FilteredDomainGroup[]>(() => {
  const visibleDomains = activeDomain.value === 'all'
    ? SHOWCASE_DOMAINS
    : SHOWCASE_DOMAINS.filter(domain => domain.id === activeDomain.value)

  return visibleDomains
    .map(domain => ({
      domain,
      items: SHOWCASE_ITEMS.filter(item => item.domain === domain.id),
    }))
    .filter(group => group.items.length > 0)
})
</script>

<template>
  <div class="showcase-page">
    <UiSectionHeader
      title="UI Showcase"
      subtitle="Domain-grouped application screens across E-commerce, Booking Management, and Edutech."
      class="mb-6"
    >
      <template #actions>
        <VBtn
          variant="outlined"
          color="primary"
          prepend-icon="ri-palette-line"
          :to="{ name: 'design-system-typography' }"
        >
          Design System
        </VBtn>
        <VBtn
          color="primary"
          prepend-icon="ri-equalizer-2-line"
          to="/create"
        >
          Design Studio
        </VBtn>
      </template>
    </UiSectionHeader>

    <!-- Domain Tabs -->
    <VCard
      variant="outlined"
      class="bg-surface mb-6"
      :elevation="0"
    >
      <div class="px-4">
        <VTabs
          :model-value="activeDomain"
          show-arrows
          height="56"
          class="showcase-domain-tabs"
          aria-label="Filter showcase by domain"
          @update:model-value="value => selectDomain(validDomain(value))"
        >
          <VTab
            value="all"
            class="text-body-2 font-weight-medium"
          >
            All
            <VChip
              size="x-small"
              variant="tonal"
              color="secondary"
              class="ms-2 tabular-nums"
            >
              {{ domainCounts.all }}
            </VChip>
          </VTab>

          <VTab
            v-for="domain in SHOWCASE_DOMAINS"
            :key="domain.id"
            :value="domain.id"
            class="text-body-2 font-weight-medium"
          >
            <VIcon
              start
              :icon="domain.icon"
              size="18"
              aria-hidden="true"
            />
            {{ domain.label }}
            <VChip
              size="x-small"
              variant="tonal"
              :color="activeDomain === domain.id ? domain.color : 'secondary'"
              class="ms-2 tabular-nums"
            >
              {{ domainCounts[domain.id] }}
            </VChip>
          </VTab>
        </VTabs>
      </div>
    </VCard>

    <!-- Domain Sections -->
    <div class="d-flex flex-column gap-8">
      <section
        v-for="group in filteredGroups"
        :key="group.domain.id"
        :aria-labelledby="`showcase-domain-${group.domain.id}`"
      >
        <div class="d-flex align-start gap-3 mb-4">
          <VAvatar
            :color="group.domain.color"
            variant="tonal"
            rounded
            size="40"
            aria-hidden="true"
          >
            <VIcon
              :icon="group.domain.icon"
              size="20"
            />
          </VAvatar>

          <div class="min-w-0">
            <div class="d-flex align-center flex-wrap gap-2">
              <h2
                :id="`showcase-domain-${group.domain.id}`"
                class="text-h5 font-weight-medium mb-0"
              >
                {{ group.domain.label }}
              </h2>
              <VChip
                size="x-small"
                variant="tonal"
                :color="group.domain.color"
                class="tabular-nums"
              >
                {{ group.items.length }} {{ group.items.length === 1 ? 'page' : 'pages' }}
              </VChip>
            </div>
            <p class="text-body-2 text-medium-emphasis mt-1 mb-0">
              {{ group.domain.description }}
            </p>
          </div>
        </div>

        <VRow>
          <VCol
            v-for="item in group.items"
            :key="item.id"
            cols="12"
            sm="6"
            lg="4"
          >
            <VCard
              :to="item.to"
              variant="outlined"
              class="showcase-card bg-surface h-100 d-flex flex-column"
              :elevation="0"
            >
              <VCardText class="pa-5 d-flex flex-column flex-grow-1">
                <div class="d-flex align-center justify-space-between gap-2 mb-3">
                  <VAvatar
                    :color="group.domain.color"
                    variant="tonal"
                    rounded
                    size="36"
                    aria-hidden="true"
                  >
                    <VIcon
                      :icon="item.icon"
                      size="18"
                    />
                  </VAvatar>

                  <VIcon
                    icon="ri-arrow-right-up-line"
                    size="18"
                    class="showcase-card__arrow text-medium-emphasis"
                    aria-hidden="true"
                  />
                </div>

                <h3 class="text-h6 font-weight-medium mb-1">
                  {{ item.title }}
                </h3>
                <p class="showcase-card__desc text-body-2 text-medium-emphasis mb-4 flex-grow-1">
                  {{ item.description }}
                </p>

                <div class="d-flex flex-wrap gap-1 mb-3">
                  <VChip
                    v-for="tag in item.tags"
                    :key="tag"
                    size="x-small"
                    variant="tonal"
                    color="secondary"
                  >
                    {{ tag }}
                  </VChip>
                </div>

                <div class="text-caption text-medium-emphasis text-truncate">
                  <code>{{ item.routeLabel }}</code>
                </div>
              </VCardText>
            </VCard>
          </VCol>
        </VRow>
      </section>
    </div>
  </div>
</template>

<style scoped lang="scss">
.showcase-domain-tabs {
  min-inline-size: 0;
  max-inline-size: 100%;
  border-block-end: 0 !important;

  :deep(.v-tab__slider) {
    inset-block-end: 0 !important;
  }
}

.showcase-card {
  transition:
    border-color 160ms cubic-bezier(0.23, 1, 0.32, 1),
    transform 160ms cubic-bezier(0.23, 1, 0.32, 1);

  &:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 2px;
  }

  &:active {
    transform: scale(0.985);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      border-color: rgba(var(--v-theme-primary), 0.56) !important;
      transform: translateY(-2px);

      .showcase-card__arrow {
        color: rgb(var(--v-theme-primary)) !important;
        transform: translate(2px, -2px);
      }
    }
  }
}

.showcase-card__arrow {
  transition:
    transform 160ms cubic-bezier(0.23, 1, 0.32, 1),
    color 160ms cubic-bezier(0.23, 1, 0.32, 1);
}

.showcase-card__desc {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.min-w-0 {
  min-inline-size: 0;
}

@media (prefers-reduced-motion: reduce) {
  .showcase-card,
  .showcase-card__arrow {
    transition: none !important;
    transform: none !important;
  }
}
</style>
