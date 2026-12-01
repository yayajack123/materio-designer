<script setup lang="ts">
import AppDateTimePicker from '@core/components/app-form-elements/AppDateTimePicker.vue'
import UiTableView from '@/components/ui/UiTableView.vue'
import type { MemberPointHistoryItem } from '@/utils/membershipTemplate'

const props = defineProps<{
  items: MemberPointHistoryItem[]
}>()

const emit = defineEmits<{
  (e: 'open-add-point'): void
}>()

const selectedDate = ref('')

const headers = [
  { title: 'Transaction name', key: 'title', minWidth: '280px' },
  { title: 'Points', key: 'points', width: '140px' },
  { title: 'Transaction date', key: 'date', width: '200px' },
]

const hasActiveFilter = computed(() => Boolean(selectedDate.value))

const filteredItems = computed(() => {
  if (!selectedDate.value)
    return props.items

  return props.items.filter(item => item.isoDate === selectedDate.value)
})

const resetFilter = () => {
  selectedDate.value = ''
}
</script>

<template>
  <UiTableView
    title=""
    :headers="headers"
    :items="filteredItems"
    :reset-disabled="!hasActiveFilter"
    :items-per-page="10"
    @reset-filters="resetFilter"
  >
    <template #filters>
      <VBtn
        color="primary"
        prepend-icon="ri-add-line"
        @click="emit('open-add-point')"
      >
        Add Point
      </VBtn>

      <div class="point-date-filter ms-sm-auto">
        <AppDateTimePicker
          v-model="selectedDate"
          placeholder="Date"
          density="compact"
          clearable
          hide-details
          append-inner-icon="ri-calendar-line"
          :config="{ dateFormat: 'Y-m-d' }"
        />
      </div>
    </template>

    <template #item.title="{ item }">
      <div class="d-flex flex-column">
        <span class="text-body-1 font-weight-medium text-high-emphasis">
          {{ item.title }}
        </span>
        <span class="text-body-2 text-primary">
          {{ item.reference }}
        </span>
      </div>
    </template>

    <template #item.points="{ item }">
      <VChip
        size="small"
        variant="tonal"
        class="font-weight-medium tabular-nums"
        :color="item.points >= 0 ? 'success' : 'error'"
      >
        {{ item.points >= 0 ? `+${item.points}` : item.points }}
      </VChip>
    </template>

    <template #item.date="{ item }">
      <span class="text-body-1 text-medium-emphasis">
        {{ item.date }}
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
            icon="ri-coin-line"
            size="24"
          />
        </VAvatar>
        <p class="text-h6 text-high-emphasis mb-1">
          No point history found
        </p>
        <p class="text-body-2 text-medium-emphasis mb-4">
          {{ hasActiveFilter ? 'No point transactions match the selected date.' : 'This member does not have any point transactions yet.' }}
        </p>
        <VBtn
          v-if="hasActiveFilter"
          variant="outlined"
          @click="resetFilter"
        >
          Reset filter
        </VBtn>
        <VBtn
          v-else
          color="primary"
          prepend-icon="ri-add-line"
          @click="emit('open-add-point')"
        >
          Add Point
        </VBtn>
      </div>
    </template>
  </UiTableView>
</template>

<style scoped>
.point-date-filter {
  inline-size: 100%;
  max-inline-size: 220px;
}
</style>
