<script setup lang="ts">
import UiTableView from '@/components/ui/UiTableView.vue'
import { getMemberInitials, type MemberReferralItem } from '@/utils/membershipTemplate'

const props = defineProps<{
  items: MemberReferralItem[]
}>()

const search = ref('')

const headers = [
  { title: 'Name', key: 'name', minWidth: '280px' },
  { title: 'Used on', key: 'usedOn', width: '220px' },
]

const filteredItems = computed(() => {
  const query = (search.value || '').trim().toLowerCase()
  if (!query)
    return props.items

  return props.items.filter(item =>
    item.name.toLowerCase().includes(query)
    || item.customerId.toLowerCase().includes(query),
  )
})
</script>

<template>
  <UiTableView
    title=""
    :headers="headers"
    :items="filteredItems"
    :reset-disabled="!search"
    :items-per-page="10"
    @reset-filters="search = ''"
  >
    <template #filters>
      <VTextField
        v-model="search"
        label="Search referral history"
        placeholder="Search here"
        prepend-inner-icon="ri-search-line"
        density="compact"
        hide-details
        clearable
        class="ui-table-filter ui-table-filter--search"
      />
    </template>

    <template #item.name="{ item }">
      <div class="d-flex align-center gap-3">
        <VAvatar
          size="34"
          color="grey-50"
          class="avatar-subtle-border"
          aria-hidden="true"
        >
          <span class="text-caption font-weight-medium text-high-emphasis">
            {{ getMemberInitials(item.name) }}
          </span>
        </VAvatar>
        <div class="d-flex flex-column min-w-0">
          <span class="text-body-1 font-weight-medium text-high-emphasis text-truncate">
            {{ item.name }}
          </span>
          <span class="text-body-2 text-medium-emphasis">
            Customer ID : {{ item.customerId }}
          </span>
        </div>
      </div>
    </template>

    <template #item.usedOn="{ item }">
      <span class="text-body-1 text-medium-emphasis">
        {{ item.usedOn }}
      </span>
    </template>

    <template #no-data>
      <div class="d-flex flex-column align-center text-center py-10 px-4">
        <VAvatar
          color="secondary"
          variant="tonal"
          size="48"
          class="mb-3"
          aria-hidden="true"
        >
          <VIcon
            icon="ri-user-shared-line"
            size="24"
          />
        </VAvatar>
        <p class="text-h6 text-high-emphasis mb-1">
          No referral history found
        </p>
        <p class="text-body-2 text-medium-emphasis mb-4">
          {{ search ? 'No referrals match your search query.' : 'No one has used this member’s referral code yet.' }}
        </p>
        <VBtn
          v-if="search"
          variant="outlined"
          @click="search = ''"
        >
          Reset filter
        </VBtn>
      </div>
    </template>
  </UiTableView>
</template>

<style scoped>
.avatar-subtle-border {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
</style>
