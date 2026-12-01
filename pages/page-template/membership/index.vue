<script setup lang="ts">
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import UiTableView from '@/components/ui/UiTableView.vue'
import {
  MEMBER_PLATFORM_OPTIONS,
  MEMBER_ROLE_OPTIONS,
  MEMBER_STATUS_OPTIONS,
  computeRoleKpis,
  getMemberInitials,
  type MemberPlatform,
  type MemberRole,
  type MemberStatus,
} from '@/utils/membershipTemplate'

definePageMeta({ sidebarRoute: 'page-template-membership' })
useHead({ title: 'Membership' })

const { members } = useMembershipTemplateDemo()

const loading = ref(false)
const search = ref('')
const selectedRole = ref<MemberRole | null>(null)
const selectedPlatform = ref<MemberPlatform | null>(null)
const selectedStatus = ref<MemberStatus | null>(null)

let loadingTimer: ReturnType<typeof setTimeout> | undefined

const simulateLoading = () => {
  clearTimeout(loadingTimer)
  loading.value = true
  loadingTimer = setTimeout(() => {
    loading.value = false
  }, 700)
}

onBeforeUnmount(() => {
  clearTimeout(loadingTimer)
})

const headers = [
  { title: 'Name', key: 'name', minWidth: '240px' },
  { title: 'Email', key: 'email', minWidth: '240px' },
  { title: 'Status', key: 'status', width: '130px' },
  { title: 'Platform', key: 'platform', width: '120px' },
  { title: 'Register date', key: 'registeredAt', width: '160px' },
  { title: 'Action', key: 'actions', sortable: false, align: 'center' as const, width: '100px' },
]

const roleKpis = computed(() => computeRoleKpis(members.value))

const hasActiveFilters = computed(() => Boolean(
  search.value?.trim()
  || selectedRole.value
  || selectedPlatform.value
  || selectedStatus.value,
))

const filteredMembers = computed(() => {
  const query = (search.value || '').trim().toLowerCase()

  return members.value.filter(item => {
    const matchesQuery = !query
      || item.name.toLowerCase().includes(query)
      || item.email.toLowerCase().includes(query)
      || item.customerId.toLowerCase().includes(query)
      || item.oddoMemberId.toLowerCase().includes(query)
    const matchesRole = !selectedRole.value || item.role === selectedRole.value
    const matchesPlatform = !selectedPlatform.value || item.platform === selectedPlatform.value
    const matchesStatus = !selectedStatus.value || item.status === selectedStatus.value

    return matchesQuery && matchesRole && matchesPlatform && matchesStatus
  })
})

const resetFilters = () => {
  search.value = ''
  selectedRole.value = null
  selectedPlatform.value = null
  selectedStatus.value = null
}
</script>

<template>
  <section>
    <UiSectionHeader
      title="Member"
      title-class="text-h4"
      description="Check all members registered on apps."
      class="mb-6"
    >
      <template #actions>
        <TemplatePrompt template="membership" />
        <VBtn
          icon
          variant="outlined"
          color="primary"
          aria-label="Simulate loading"
          :disabled="loading"
          @click="simulateLoading"
        >
          <VIcon
            icon="ri-refresh-line"
            aria-hidden="true"
          />
          <VTooltip activator="parent">
            Simulate loading
          </VTooltip>
        </VBtn>
      </template>
    </UiSectionHeader>

    <VRow class="mb-6">
      <VCol
        v-for="kpi in roleKpis"
        :key="kpi.role"
        cols="12"
        md="4"
      >
        <VCard
          variant="outlined"
          class="bg-surface membership-kpi-card"
          height="100%"
        >
          <div class="pa-5 pb-4 d-flex align-center gap-3">
            <VAvatar
              :color="kpi.color"
              size="40"
              aria-hidden="true"
            >
              <VIcon
                :icon="kpi.icon"
                size="22"
              />
            </VAvatar>
            <h2 class="text-h5 font-weight-medium text-high-emphasis flex-grow-1 mb-0">
              {{ kpi.role }}
            </h2>
            <VChip
              size="small"
              variant="tonal"
              color="primary"
              class="font-weight-medium tabular-nums"
            >
              {{ kpi.total }}
            </VChip>
          </div>

          <VDivider />

          <div class="pa-5 d-flex align-center">
            <div class="flex-grow-1 text-center">
              <p class="text-h4 font-weight-medium text-primary tabular-nums mb-1">
                {{ kpi.ios }}
              </p>
              <p class="text-body-2 text-medium-emphasis mb-0">
                iOS
              </p>
            </div>

            <VDivider
              vertical
              class="mx-4"
            />

            <div class="flex-grow-1 text-center">
              <p class="text-h4 font-weight-medium text-success tabular-nums mb-1">
                {{ kpi.android }}
              </p>
              <p class="text-body-2 text-medium-emphasis mb-0">
                Android
              </p>
            </div>
          </div>
        </VCard>
      </VCol>
    </VRow>

    <UiTableView
      title=""
      :headers="headers"
      :items="filteredMembers"
      :loading="loading"
      :reset-disabled="!hasActiveFilters"
      :items-per-page="10"
      @reset-filters="resetFilters"
    >
      <template #filters>
        <VTextField
          v-model="search"
          label="Search members"
          placeholder="Search here"
          prepend-inner-icon="ri-search-line"
          density="compact"
          hide-details
          clearable
          class="ui-table-filter ui-table-filter--search"
        />
        <VSelect
          v-model="selectedRole"
          label="Type"
          :items="MEMBER_ROLE_OPTIONS"
          density="compact"
          hide-details
          clearable
          class="ui-table-filter"
        />
        <VSelect
          v-model="selectedPlatform"
          label="Platform"
          :items="MEMBER_PLATFORM_OPTIONS"
          density="compact"
          hide-details
          clearable
          class="ui-table-filter"
        />
        <VSelect
          v-model="selectedStatus"
          label="Status"
          :items="MEMBER_STATUS_OPTIONS"
          density="compact"
          hide-details
          clearable
          class="ui-table-filter"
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
            <NuxtLink
              :to="{ name: 'page-template-membership-id', params: { id: item.id }, query: { tab: 'details' } }"
              class="text-body-1 font-weight-medium text-high-emphasis member-name-link text-truncate"
            >
              {{ item.name }}
            </NuxtLink>
            <span class="text-body-2 text-medium-emphasis">
              {{ item.role }}
            </span>
          </div>
        </div>
      </template>

      <template #item.email="{ item }">
        <span
          class="text-body-1"
          :class="item.email ? 'text-high-emphasis' : 'text-medium-emphasis'"
        >
          {{ item.email || 'Not available' }}
        </span>
      </template>

      <template #item.status="{ item }">
        <VChip
          size="small"
          variant="tonal"
          class="font-weight-medium"
          :color="item.status === 'Active' ? 'success' : 'secondary'"
        >
          {{ item.status }}
        </VChip>
      </template>

      <template #item.platform="{ item }">
        <VChip
          size="small"
          variant="tonal"
          class="font-weight-medium"
          :color="item.platform === 'iOS' ? 'success' : 'info'"
        >
          {{ item.platform }}
        </VChip>
      </template>

      <template #item.registeredAt="{ item }">
        <span class="text-body-1 text-medium-emphasis">
          {{ item.registeredAt }}
        </span>
      </template>

      <template #item.actions="{ item }">
        <div class="d-flex justify-center">
          <VBtn
            icon
            variant="outlined"
            size="small"
            color="secondary"
            class="action-btn"
            :to="{ name: 'page-template-membership-id', params: { id: item.id }, query: { tab: 'details' } }"
            :aria-label="`View ${item.name}`"
          >
            <VIcon
              icon="ri-eye-line"
              size="18"
              aria-hidden="true"
            />
            <VTooltip
              activator="parent"
              location="top"
            >
              View detail
            </VTooltip>
          </VBtn>
        </div>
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
              icon="ri-group-line"
              size="24"
            />
          </VAvatar>
          <p class="text-h6 text-high-emphasis mb-1">
            No members found
          </p>
          <p class="text-body-2 text-medium-emphasis mb-4">
            {{ hasActiveFilters ? 'No members match your current filters.' : 'No members are available in this demo.' }}
          </p>
          <VBtn
            v-if="hasActiveFilters"
            variant="outlined"
            @click="resetFilters"
          >
            Reset filter
          </VBtn>
        </div>
      </template>
    </UiTableView>
  </section>
</template>

<style scoped>
.membership-kpi-card {
  border-radius: 12px;
}

.avatar-subtle-border {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}

.member-name-link {
  text-decoration: none;
}

@media (hover: hover) {
  .member-name-link:hover {
    color: rgb(var(--v-theme-primary)) !important;
    text-decoration: underline;
  }
}

.action-btn {
  block-size: 34px !important;
  border-color: rgba(var(--v-theme-on-surface), 0.16) !important;
  inline-size: 34px !important;
}
</style>
