<script setup lang="ts">
import { timeToMinutes, type DaySchedule } from '@/data/sportsArena'
import type { OperatingHourPatch } from '@/composables/useSportsArenaDemo'

const props = defineProps<{
  modelValue: boolean
  schedule: DaySchedule[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'save': [hours: OperatingHourPatch[]]
}>()

interface DraftHourRow {
  dayKey: DaySchedule['dayKey']
  dayLabel: string
  startTime: string
  endTime: string
}

const draftRows = ref<DraftHourRow[]>([])
const errorMessage = ref('')

const syncDraft = () => {
  draftRows.value = props.schedule.map(day => ({
    dayKey: day.dayKey,
    dayLabel: day.dayLabel,
    startTime: day.startTime,
    endTime: day.endTime,
  }))
  errorMessage.value = ''
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen)
      syncDraft()
  },
  { immediate: true },
)

const closeDialog = () => {
  emit('update:modelValue', false)
}

const handleSave = () => {
  for (const row of draftRows.value) {
    if (!row.startTime || !row.endTime) {
      errorMessage.value = `Jam mulai dan jam selesai untuk hari ${row.dayLabel} wajib diisi.`
      return
    }
    if (timeToMinutes(row.endTime) <= timeToMinutes(row.startTime)) {
      errorMessage.value = `Jam selesai hari ${row.dayLabel} harus lebih besar dari jam mulai.`
      return
    }
  }

  errorMessage.value = ''
  emit(
    'save',
    draftRows.value.map(row => ({
      dayKey: row.dayKey,
      startTime: row.startTime,
      endTime: row.endTime,
    })),
  )
  closeDialog()
}
</script>

<template>
  <VDialog
    :model-value="modelValue"
    max-width="480"
    aria-labelledby="operating-hours-dialog-title"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VCard>
      <VCardTitle
        id="operating-hours-dialog-title"
        class="d-flex align-center justify-space-between py-4 px-6"
      >
        <span class="text-h6 font-weight-medium">Jam Operasional</span>
        <IconBtn
          variant="text"
          density="comfortable"
          aria-label="Tutup dialog"
          @click="closeDialog"
        >
          <VIcon
            icon="ri-close-line"
            aria-hidden="true"
          />
        </IconBtn>
      </VCardTitle>

      <VDivider />

      <VCardText class="pa-6">
        <VAlert
          v-if="errorMessage"
          type="error"
          variant="tonal"
          density="compact"
          class="mb-4"
        >
          {{ errorMessage }}
        </VAlert>

        <div class="operating-hours-grid operating-hours-grid--head text-caption text-medium-emphasis font-weight-medium mb-3">
          <span>Hari</span>
          <span>Jam Mulai</span>
          <span>Jam Selesai</span>
        </div>

        <div class="d-flex flex-column">
          <template
            v-for="(row, index) in draftRows"
            :key="row.dayKey"
          >
            <div class="operating-hours-grid align-center py-2">
              <span class="text-body-2 font-weight-medium text-high-emphasis">
                {{ row.dayLabel }}
              </span>
              <VTextField
                v-model="row.startTime"
                type="time"
                density="compact"
                hide-details
                :aria-label="`Jam mulai ${row.dayLabel}`"
              />
              <VTextField
                v-model="row.endTime"
                type="time"
                density="compact"
                hide-details
                :aria-label="`Jam selesai ${row.dayLabel}`"
              />
            </div>
            <VDivider v-if="index < draftRows.length - 1" />
          </template>
        </div>
      </VCardText>

      <VDivider />

      <VCardActions class="pa-4 px-6 d-flex justify-end gap-3">
        <VBtn
          variant="outlined"
          color="secondary"
          @click="closeDialog"
        >
          Kembali
        </VBtn>
        <VBtn
          color="primary"
          @click="handleSave"
        >
          Simpan Perubahan
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style scoped lang="scss">
.operating-hours-grid {
  display: grid;
  grid-template-columns: 88px minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
}

@media (max-width: 479px) {
  .operating-hours-grid {
    grid-template-columns: 72px minmax(0, 1fr) minmax(0, 1fr);
    gap: 8px;
  }
}
</style>
