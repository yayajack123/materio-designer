<script setup lang="ts">
import UiSectionHeader from './UiSectionHeader.vue'

interface TabItem {
  label: string
  value: string
  count?: number
  icon?: string
  badgeColor?: string
}

const props = withDefaults(defineProps<{
  title: string
  description?: string
  tabs?: TabItem[]
  headers?: any[]
  items?: any[]
  loading?: boolean
  itemsPerPage?: number
  hideFilters?: boolean
  resetDisabled?: boolean
  hidePagination?: boolean
  tabsInsideCard?: boolean
  cardClass?: string
  tableClass?: string
  flat?: boolean
  showViewToggle?: boolean
  mobileCards?: boolean
  freezeColumn?: 'none' | 'first' | 'last' | 'both'
  back?: any
}>(), {
  tabs: () => [],
  headers: () => [],
  items: () => [],
  loading: false,
  itemsPerPage: 10,
  hideFilters: false,
  resetDisabled: false,
  hidePagination: false,
  tabsInsideCard: false,
  cardClass: undefined,
  tableClass: undefined,
  flat: false,
  showViewToggle: false,
  mobileCards: false,
  freezeColumn: 'none',
})

const emit = defineEmits<{
  (e: 'reset-filters'): void
}>()

const activeTab = defineModel<string>('activeTab')
const viewType = defineModel<string>('viewType', { default: 'list' })
</script>

<template>
  <section
    class="ui-table-view"
    :class="{ 'ui-table-view--mobile-cards': props.mobileCards }"
  >
    <!-- Page Header Title & Description -->
    <UiSectionHeader
      v-if="props.title"
      :title="props.title"
      :description="props.description"
      :back="props.back"
      class="mb-5"
    >
      <template #actions>
        <slot name="header-actions" />
      </template>
    </UiSectionHeader>

    <!-- Tab navigation -->
    <VTabs
      v-if="!props.tabsInsideCard && props.tabs && props.tabs.length"
      v-model="activeTab"
      class="v-tabs-bordered mb-6"
    >
      <VTab
        v-for="tab in props.tabs"
        :key="tab.value"
        :value="tab.value"
        class="text-body-2 font-weight-medium"
      >
        <VIcon
          v-if="tab.icon"
          start
          :icon="tab.icon"
          class="me-2"
        />
        {{ tab.label }}
        <span
          v-if="tab.count !== undefined"
          class="count-badge ms-2"
          :class="tab.badgeColor ? `bg-${tab.badgeColor} text-white` : (activeTab === tab.value ? 'bg-primary text-white' : 'bg-secondary text-white')"
        >
          {{ tab.count }}
        </span>
      </VTab>
    </VTabs>

    <!-- Main Card View -->
    <VCard
      :class="props.cardClass"
      :elevation="props.flat ? 0 : undefined"
    >
      <slot
        v-if="props.tabsInsideCard && props.tabs && props.tabs.length"
        name="card-header"
      />

      <VTabs
        v-if="props.tabsInsideCard && props.tabs && props.tabs.length"
        v-model="activeTab"
        class="v-tabs-bordered"
      >
        <VTab
          v-for="tab in props.tabs"
          :key="tab.value"
          :value="tab.value"
          class="text-body-2 font-weight-medium"
        >
          <VIcon
            v-if="tab.icon"
            start
            :icon="tab.icon"
            class="me-2"
          />
          {{ tab.label }}
          <span
            v-if="tab.count !== undefined"
            class="count-badge ms-2"
            :class="tab.badgeColor ? `bg-${tab.badgeColor} text-white` : (activeTab === tab.value ? 'bg-primary text-white' : 'bg-secondary text-white')"
          >
            {{ tab.count }}
          </span>
        </VTab>
      </VTabs>

      <!-- Filter Inputs section (up to 2 rows filter) -->
      <VCardText
        v-if="!props.hideFilters"
        class="ui-table-view__toolbar d-flex align-center justify-space-between flex-wrap gap-4 py-4"
      >
        <div class="ui-table-view__filters d-flex align-center flex-wrap gap-4 flex-grow-1">
          <slot name="filters" />

          <slot name="filter-actions">
            <VBtn
              variant="text"
              color="primary"
              :disabled="props.resetDisabled"
              @click="emit('reset-filters')"
            >
              Reset Filter
            </VBtn>
          </slot>
        </div>

        <!-- Toggle view inside filter section -->
        <div v-if="props.showViewToggle" class="d-flex align-center gap-2">
          <slot name="view-toggle">
            <VBtnToggle
              v-model="viewType"
              mandatory
              aria-label="View mode"
              class="custom-toggle-group"
            >
              <VBtn
                value="list"
                icon
                aria-label="List view"
              >
                <VIcon icon="ri-list-unordered" aria-hidden="true" />
                <VTooltip activator="parent" location="top">List view</VTooltip>
              </VBtn>
              <VBtn
                value="team"
                icon
                aria-label="Group view"
              >
                <VIcon icon="ri-team-line" aria-hidden="true" />
                <VTooltip activator="parent" location="top">Group view</VTooltip>
              </VBtn>
              <VBtn
                value="room"
                icon
                aria-label="Category view"
              >
                <VIcon icon="ri-door-closed-line" aria-hidden="true" />
                <VTooltip activator="parent" location="top">Category view</VTooltip>
              </VBtn>
            </VBtnToggle>
          </slot>
        </div>
      </VCardText>

      <VDivider v-if="!props.hideFilters" />

      <!-- Loading State -->
      <template v-if="props.loading">
        <div class="pa-6">
          <VSkeletonLoader
            v-for="n in 3"
            :key="n"
            type="table-row-divider@4"
            class="mb-2"
          />
        </div>
      </template>

      <!-- Data Table or Custom views -->
      <template v-else>
        <!-- Standard list view using VDataTable -->
        <template v-if="viewType === 'list'">
          <div class="ui-table-view__desktop-table">
            <slot name="table-content" :freeze-column="props.freezeColumn">
              <VDataTable
                :headers="props.headers"
                :items="props.items"
                :items-per-page="props.itemsPerPage"
                :hide-default-footer="props.hidePagination"
                :class="[props.tableClass, 'text-no-wrap', `ui-table-view__table--freeze-${props.freezeColumn}`]"
                :mobile="props.freezeColumn === 'none' ? undefined : false"
              >
                <!-- Forward all dynamic slots (like #item.status, #no-data, etc.) to parent -->
                <template
                  v-for="(_, slotName) in $slots"
                  #[slotName]="slotData"
                >
                  <slot
                    v-if="slotName.startsWith('item.') || slotName === 'no-data'"
                    :name="slotName"
                    v-bind="slotData"
                  />
                </template>
              </VDataTable>
            </slot>
          </div>

          <div
            v-if="props.mobileCards && $slots['mobile-cards']"
            class="ui-table-view__mobile-cards"
          >
            <slot
              name="mobile-cards"
              :items="props.items"
            />
          </div>
        </template>

        <!-- Slot for custom viewTypes (e.g. view-team, view-room, etc.) -->
        <div v-else>
          <slot :name="`view-${viewType}`" :items="props.items" />
        </div>
      </template>
    </VCard>
  </section>
</template>

<style lang="scss" scoped>
.ui-table-view {
  min-inline-size: 0;
}

.count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 500px;
  padding: 2px 8px;
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1;
  min-width: 24px;
  height: 18px;
}

.ui-table-view__toolbar {
  container: table-filters / inline-size;
}

.ui-table-view__filters {
  min-inline-size: 0;
}

// Keep sticky cells inside their own table's stacking context.
@each $edge, $side in (first: start, last: end) {
  :deep(.ui-table-view__table--freeze-#{$edge} > .v-table__wrapper),
  :deep(.ui-table-view__table--freeze-both > .v-table__wrapper) {
    isolation: isolate;

    > table > thead > tr > th:#{$edge}-child:is(:not([colspan]), [colspan="1"]),
    > table > tbody > .v-data-table__tr > td:#{$edge}-child:not([colspan]) {
      position: sticky;
      inset-inline-#{$side}: 0;
      z-index: 1;
      background-color: rgb(var(--v-theme-surface));
      border-inline-#{if($side == start, end, start)}: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
    }

    > table > thead > tr > th:#{$edge}-child:is(:not([colspan]), [colspan="1"]) {
      z-index: 2;
      background-color: rgb(var(--v-table-header-color));
    }
  }
}

:deep(.ui-table-filter) {
  flex: 0 1 200px;
  min-inline-size: 180px;
  max-inline-size: 100%;
}

:deep(.ui-table-filter--search) {
  flex-basis: 240px;
  min-inline-size: 200px;
}

@container table-filters (inline-size < 36rem) {
  :deep(.ui-table-filter),
  :deep(.ui-table-filter--search) {
    flex: 1 1 100%;
    min-inline-size: 0;
  }
}

:deep(.action-btn) {
  position: relative;
  border-color: rgba(var(--v-theme-on-surface), 0.08) !important;

  @media (hover: hover) {
    &:hover {
      background-color: rgba(var(--v-theme-on-surface), var(--v-hover-opacity));
    }
  }

  @media (pointer: coarse) {
    &::after {
      content: "";
      position: absolute;
      inset: -3px;
    }
  }
}

.ui-table-view__mobile-cards {
  display: none;
}

@media (max-width: 760px) {
  .ui-table-view--mobile-cards {
    .ui-table-view__desktop-table {
      display: none;
    }

    .ui-table-view__mobile-cards {
      display: block;
    }
  }
}

// Custom styles for the toggle button group matching assessment page
:deep(.custom-toggle-group) {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.12) !important;
  border-radius: 8px !important;
  padding: 7px !important;
  background-color: rgb(var(--v-theme-surface)) !important;
  height: 50px !important;
  align-items: center;
  display: inline-flex;
  box-shadow: none !important;

  .v-btn {
    border-radius: 4px !important;
    height: 36px !important;
    min-width: 36px !important;
    width: 36px !important;
    margin: 0 !important;
    border: none !important;
    background-color: transparent !important;
    color: rgba(var(--v-theme-on-surface), 0.7) !important;
    box-shadow: none !important;

    // Active state styles
    &.v-btn--active {
      background-color: rgba(var(--v-theme-on-surface), 0.08) !important;
      color: rgba(var(--v-theme-on-surface), 0.9) !important;

      .v-btn__overlay {
        opacity: 0 !important;
      }
    }

    // Inactive state styles (non-active hover)
    @media (hover: hover) {
      &:not(.v-btn--active):hover {
        background-color: rgba(var(--v-theme-on-surface), 0.04) !important;
      }
    }
  }

  // Remove default divided borders if any
  &.v-btn-group--divided .v-btn:not(:last-child) {
    border-inline-end-color: transparent !important;
  }
}
</style>
