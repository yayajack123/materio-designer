<script setup lang="ts">
import mainNavItems from '@/navigation/vertical'

withDefaults(defineProps<{
  compact?: boolean
}>(), {
  compact: false,
})

interface CatalogEntry {
  title: string
  group: string
  to: { name: string }
  icon: string
}

const searchOpen = ref(false)
const headerSearch = ref('')
let searchTrigger: HTMLElement | null = null

const openSearch = () => {
  searchTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null
  searchOpen.value = true
}

const restoreSearchFocus = () => {
  if (searchTrigger?.isConnected) searchTrigger.focus()
}

const searchGroups = computed(() => {
  const query = (headerSearch.value || '').trim().toLowerCase()

  return mainNavItems
    .filter(item => 'children' in item && Array.isArray(item.children))
    .map(group => {
      const children = (group as { title: string; icon?: { icon: string }; children: { title: string; to: { name: string } }[] }).children
      const groupIcon = (group as { icon?: { icon: string } }).icon?.icon || 'ri-circle-line'
      const entries: CatalogEntry[] = children
        .filter(child => !query || `${group.title} ${child.title}`.toLowerCase().includes(query))
        .map(child => ({
          title: child.title,
          group: group.title,
          to: child.to,
          icon: groupIcon,
        }))

      return {
        title: group.title,
        entries,
      }
    })
    .filter(group => group.entries.length > 0)
})
</script>

<template>
  <div class="d-inline-flex align-center">
    <VBtn
      variant="tonal"
      color="secondary"
      :size="compact ? 'small' : undefined"
      class="ds-navbar-search text-body-2 d-none d-lg-inline-flex"
      prepend-icon="ri-search-line"
      @click="openSearch"
    >
      Search documentation
    </VBtn>
    <IconBtn
      class="d-lg-none"
      aria-label="Search documentation"
      @click="openSearch"
    >
      <VIcon
        icon="ri-search-line"
        aria-hidden="true"
      />
    </IconBtn>

    <VDialog
      v-model="searchOpen"
      max-width="600"
      aria-labelledby="ds-search-dialog-title"
      @after-leave="restoreSearchFocus"
    >
      <VCard class="bg-surface">
        <VCardTitle
          id="ds-search-dialog-title"
          class="pa-6 pb-2"
        >
          Search documentation
        </VCardTitle>
        <VCardText class="pt-3">
          <VTextField
            v-model="headerSearch"
            label="Search documentation"
            aria-label="Search documentation"
            placeholder="Search components, foundations, or templates"
            prepend-inner-icon="ri-search-line"
            clearable
            autofocus
            hide-details
          />
          <div class="ds-navbar-search__results mt-4">
            <template v-if="searchGroups.length">
              <div
                v-for="group in searchGroups"
                :key="group.title"
                class="mb-4"
              >
                <h2 class="text-body-2 font-weight-medium text-medium-emphasis mb-2">
                  {{ group.title }}
                </h2>
                <VList
                  density="compact"
                  class="pa-0 bg-transparent"
                >
                  <VListItem
                    v-for="entry in group.entries"
                    :key="entry.to.name"
                    :to="entry.to"
                    :prepend-icon="entry.icon"
                    @click="searchOpen = false"
                  >
                    <VListItemTitle>{{ entry.title }}</VListItemTitle>
                  </VListItem>
                </VList>
              </div>
            </template>
            <p
              v-else
              class="text-body-2 text-medium-emphasis mb-0"
            >
              No results. Try another search.
            </p>
          </div>
        </VCardText>
        <VCardActions class="px-6 pb-4">
          <VSpacer />
          <VBtn
            variant="text"
            color="secondary"
            @click="searchOpen = false"
          >
            Close
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<style scoped>
.ds-navbar-search {
  text-transform: none;
}

.ds-navbar-search__results {
  max-block-size: min(50vh, 420px);
  overflow-y: auto;
}
</style>
