<script setup lang="ts">
import type { AddressStatus, AddressType, MemberAddressItem } from '@/utils/membershipTemplate'

const props = defineProps<{
  addresses: MemberAddressItem[]
}>()

const emit = defineEmits<{
  (e: 'approve', address: MemberAddressItem): void
  (e: 'decline', address: MemberAddressItem): void
  (e: 'edit', address: MemberAddressItem): void
}>()

const search = ref('')
const page = ref(1)
const itemsPerPage = ref(5)
const previewPhoto = ref<MemberAddressItem | null>(null)
const previewOpen = computed({
  get: () => Boolean(previewPhoto.value),
  set: value => {
    if (!value)
      previewPhoto.value = null
  },
})

const filteredAddresses = computed(() => {
  const query = (search.value || '').trim().toLowerCase()
  if (!query)
    return props.addresses

  return props.addresses.filter(item =>
    item.contactName.toLowerCase().includes(query)
    || item.addressDetail.toLowerCase().includes(query)
    || item.contactNumber.toLowerCase().includes(query)
    || item.note.toLowerCase().includes(query)
    || item.type.toLowerCase().includes(query)
    || item.status.toLowerCase().includes(query),
  )
})

watch([search, itemsPerPage], () => {
  page.value = 1
})

const paginatedAddresses = computed(() => {
  const start = (page.value - 1) * itemsPerPage.value

  return filteredAddresses.value.slice(start, start + itemsPerPage.value)
})

const addressTypeIcon = (type: AddressType): string => {
  if (type === 'Minimarket')
    return 'ri-store-2-line'
  if (type === 'Office')
    return 'ri-building-line'

  return 'ri-home-line'
}

const statusMeta = (status: AddressStatus): { color: string; icon: string } => {
  if (status === 'Verified')
    return { color: 'success', icon: 'ri-check-line' }
  if (status === 'Declined')
    return { color: 'error', icon: 'ri-close-line' }

  return { color: 'warning', icon: 'ri-time-line' }
}
</script>

<template>
  <VCard
    variant="outlined"
    class="bg-surface address-panel-card"
  >
    <div class="pa-5 pb-4 d-flex flex-wrap align-center justify-space-between gap-3">
      <VTextField
        v-model="search"
        label="Search address"
        placeholder="Search address..."
        prepend-inner-icon="ri-search-line"
        density="compact"
        hide-details
        clearable
        class="address-search-field"
      />
    </div>

    <div class="px-5 pb-5">
      <div
        v-if="paginatedAddresses.length"
        class="d-flex flex-column gap-4"
      >
        <VCard
          v-for="address in paginatedAddresses"
          :key="address.id"
          variant="outlined"
          class="bg-surface address-item-card"
        >
          <div class="pa-5">
            <VRow align="start">
              <VCol
                cols="12"
                md="4"
              >
                <div class="d-flex align-center flex-wrap gap-2 mb-1">
                  <VIcon
                    :icon="addressTypeIcon(address.type)"
                    size="18"
                    class="text-high-emphasis"
                    aria-hidden="true"
                  />
                  <span class="text-body-1 font-weight-medium text-high-emphasis">
                    {{ address.contactName }}
                  </span>
                  <VChip
                    size="small"
                    variant="tonal"
                    :color="statusMeta(address.status).color"
                    :prepend-icon="statusMeta(address.status).icon"
                    class="font-weight-medium"
                  >
                    {{ address.status }}
                  </VChip>
                  <VChip
                    v-if="address.isDefault"
                    size="small"
                    variant="tonal"
                    color="info"
                    class="font-weight-medium"
                  >
                    Default Address
                  </VChip>
                </div>
                <p class="text-body-2 text-high-emphasis mb-1">
                  {{ address.contactNumber }}
                </p>
                <p class="text-caption text-medium-emphasis mb-0">
                  {{ address.type }}
                </p>
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <p class="text-caption text-medium-emphasis mb-1">
                  Address
                </p>
                <p class="text-body-2 text-high-emphasis mb-1">
                  {{ address.addressDetail }}
                </p>
                <p
                  v-if="address.note"
                  class="text-caption text-medium-emphasis mb-0"
                >
                  Note : {{ address.note }}
                </p>
              </VCol>

              <VCol
                cols="12"
                md="2"
                class="d-flex flex-column align-md-end"
              >
                <p class="text-caption text-medium-emphasis mb-2">
                  Address photo
                </p>
                <button
                  type="button"
                  class="address-photo-btn"
                  :aria-label="`Preview address photo for ${address.contactName}`"
                  @click="previewPhoto = address"
                >
                  <VImg
                    :src="address.photoUrl"
                    :alt="`Address photo for ${address.contactName}`"
                    width="64"
                    height="64"
                    cover
                    class="rounded-lg"
                  />
                </button>
              </VCol>
            </VRow>
          </div>

          <VDivider />

          <div class="px-5 py-3 d-flex align-center flex-wrap justify-space-between gap-3">
            <div class="d-flex align-center flex-wrap gap-2">
              <template v-if="address.status === 'Waiting Verified'">
                <VBtn
                  variant="text"
                  color="success"
                  size="small"
                  prepend-icon="ri-check-line"
                  @click="emit('approve', address)"
                >
                  Approve
                </VBtn>
                <VBtn
                  variant="text"
                  color="error"
                  size="small"
                  prepend-icon="ri-close-line"
                  @click="emit('decline', address)"
                >
                  Decline
                </VBtn>
              </template>
              <VBtn
                variant="text"
                color="primary"
                size="small"
                prepend-icon="ri-pencil-line"
                @click="emit('edit', address)"
              >
                Edit Address
              </VBtn>
            </div>

            <span class="text-caption text-medium-emphasis">
              Created at {{ address.createdAt }}
            </span>
          </div>
        </VCard>
      </div>

      <div
        v-else
        class="d-flex flex-column align-center text-center py-10 px-4"
      >
        <VAvatar
          color="secondary"
          variant="tonal"
          size="48"
          class="mb-3"
          aria-hidden="true"
        >
          <VIcon
            icon="ri-map-pin-line"
            size="24"
          />
        </VAvatar>
        <p class="text-h6 text-high-emphasis mb-1">
          No saved addresses found
        </p>
        <p class="text-body-2 text-medium-emphasis mb-4">
          {{ search ? 'No addresses match your search query.' : 'This member has not saved any delivery address yet.' }}
        </p>
        <VBtn
          v-if="search"
          variant="outlined"
          @click="search = ''"
        >
          Clear search
        </VBtn>
      </div>
    </div>

    <template v-if="filteredAddresses.length">
      <VDivider />
      <TablePagination
        v-model:page="page"
        :items-per-page="itemsPerPage"
        :total-items="filteredAddresses.length"
      />
    </template>
  </VCard>

  <VDialog
    v-model="previewOpen"
    max-width="560"
    aria-labelledby="address-photo-preview-title"
  >
    <VCard v-if="previewPhoto">
      <DialogCloseBtn @click="previewOpen = false" />
      <VCardTitle id="address-photo-preview-title">
        Address photo — {{ previewPhoto.contactName }}
      </VCardTitle>
      <VCardText>
        <VImg
          :src="previewPhoto.photoUrl"
          :alt="`Full address photo for ${previewPhoto.contactName}`"
          max-height="420"
          class="rounded-lg bg-background"
        />
        <p class="text-body-2 text-medium-emphasis mt-3 mb-0">
          {{ previewPhoto.addressDetail }}
        </p>
      </VCardText>
      <VCardActions>
        <VBtn
          color="secondary"
          variant="outlined"
          @click="previewOpen = false"
        >
          Close
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style scoped>
.address-panel-card {
  border-radius: 12px;
}

.address-item-card {
  border-radius: 10px;
}

.address-search-field {
  inline-size: 100%;
  max-inline-size: 280px;
}

.address-photo-btn {
  padding: 0;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  line-height: 0;
  overflow: hidden;
}

.address-photo-btn:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
</style>
