<script setup lang="ts">
import type { ChatInvoice } from './chatTypes'

const props = defineProps<{
  modelValue: boolean
  invoices: ChatInvoice[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'send', invoice: ChatInvoice): void
}>()

const search = ref('')
const selectedId = ref<string | null>(null)

const headers = [
  { title: '', key: 'select', sortable: false, width: '52px' },
  { title: 'Invoice', key: 'id', sortable: false },
  { title: 'Items', key: 'itemsSummary', sortable: false },
  { title: 'Total Order', key: 'total', sortable: false, width: '160px' },
]

const filteredInvoices = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return props.invoices
  return props.invoices.filter(inv =>
    inv.id.toLowerCase().includes(q)
    || inv.itemsSummary.toLowerCase().includes(q)
    || inv.status.toLowerCase().includes(q),
  )
})

function statusColor(status: ChatInvoice['status']) {
  if (status === 'Finished') return 'success'
  if (status === 'Processing') return 'info'
  return 'warning'
}

function close() {
  emit('update:modelValue', false)
}

function confirmSend() {
  const picked = props.invoices.find(inv => inv.id === selectedId.value)
  if (!picked) return
  emit('send', picked)
  selectedId.value = null
  search.value = ''
  close()
}

watch(() => props.modelValue, open => {
  if (!open) {
    selectedId.value = null
    search.value = ''
  }
})
</script>

<template>
  <VDialog
    :model-value="modelValue"
    max-width="912"
    scrollable
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VCard>
      <VCardTitle class="d-flex align-center justify-space-between px-6 py-4">
        <span class="text-h6">Send invoice to user</span>
        <IconBtn
          aria-label="Close send invoice dialog"
          @click="close"
        >
          <VIcon icon="ri-close-line" />
        </IconBtn>
      </VCardTitle>

      <VDivider />

      <VCardText class="pa-4 pa-sm-6">
        <UiTableView
          title=""
          :headers="headers"
          :items="filteredInvoices"
          :items-per-page="50"
          :reset-disabled="!search"
          hide-pagination
          flat
          mobile-cards
          card-class="border"
          @reset-filters="search = ''"
        >
          <template #filters>
            <VTextField
              v-model="search"
              placeholder="Search invoice ID or item..."
              prepend-inner-icon="ri-search-line"
              density="compact"
              hide-details
              clearable
              style="min-inline-size: 240px; max-inline-size: 320px;"
            />
          </template>

          <template #item.select="{ item }">
            <VRadioGroup
              v-model="selectedId"
              hide-details
              density="compact"
              class="ma-0 pa-0"
            >
              <VRadio
                :value="item.id"
                :aria-label="`Select invoice ${item.id}`"
              />
            </VRadioGroup>
          </template>

          <template #item.id="{ item }">
            <div class="d-flex align-center ga-3 py-2">
              <VImg
                :src="item.image"
                :alt="item.id"
                width="48"
                height="48"
                cover
                class="rounded flex-grow-0 flex-shrink-0"
              />
              <div class="min-w-0">
                <div class="text-body-2 font-weight-medium tabular-nums">
                  {{ item.id }}
                </div>
                <VChip
                  :color="statusColor(item.status)"
                  variant="tonal"
                  size="x-small"
                  class="mt-1"
                >
                  {{ item.status }}
                </VChip>
              </div>
            </div>
          </template>

          <template #item.itemsSummary="{ item }">
            <div class="text-body-2 text-wrap py-2" style="max-inline-size: 300px;">
              {{ item.itemsSummary }}
            </div>
          </template>

          <template #item.total="{ item }">
            <span class="text-body-2 font-weight-medium tabular-nums">{{ item.total }}</span>
          </template>

          <template #no-data>
            <div class="text-center py-8 text-medium-emphasis">
              <VIcon
                icon="ri-file-list-line"
                size="32"
                class="mb-2"
                aria-hidden="true"
              />
              <div class="text-body-2">
                No invoices match your search.
              </div>
            </div>
          </template>

          <template #mobile-cards="{ items }">
            <div
              v-if="!items.length"
              class="text-center py-8 text-medium-emphasis"
            >
              No invoices match your search.
            </div>
            <VRadioGroup
              v-else
              v-model="selectedId"
              hide-details
              class="pa-3"
            >
              <div class="d-flex flex-column ga-3">
                <VCard
                  v-for="item in items"
                  :key="item.id"
                  variant="outlined"
                  class="pa-3"
                  :class="{ 'border-primary': selectedId === item.id }"
                  @click="selectedId = item.id"
                >
                  <div class="d-flex align-start ga-3">
                    <VRadio
                      :value="item.id"
                      :aria-label="`Select invoice ${item.id}`"
                      class="flex-grow-0"
                      @click.stop
                    />
                    <VImg
                      :src="item.image"
                      :alt="item.id"
                      width="48"
                      height="48"
                      cover
                      class="rounded flex-grow-0 flex-shrink-0"
                    />
                    <div class="min-w-0 flex-grow-1">
                      <div class="d-flex align-center justify-space-between ga-2">
                        <span class="text-body-2 font-weight-medium tabular-nums">{{ item.id }}</span>
                        <VChip
                          :color="statusColor(item.status)"
                          variant="tonal"
                          size="x-small"
                        >
                          {{ item.status }}
                        </VChip>
                      </div>
                      <div class="text-caption text-medium-emphasis mt-1">
                        {{ item.itemsSummary }}
                      </div>
                      <div class="text-body-2 font-weight-semibold text-primary tabular-nums mt-2">
                        {{ item.total }}
                      </div>
                    </div>
                  </div>
                </VCard>
              </div>
            </VRadioGroup>
          </template>
        </UiTableView>
      </VCardText>

      <VDivider />

      <VCardActions class="px-6 py-4 justify-end ga-2">
        <VBtn
          variant="outlined"
          color="secondary"
          @click="close"
        >
          Close
        </VBtn>
        <VBtn
          color="primary"
          variant="flat"
          :disabled="!selectedId"
          @click="confirmSend"
        >
          Send Invoice
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>
