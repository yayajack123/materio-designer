<script setup lang="ts">
import type { SessionIntervalMinutes } from '@/data/sportsArena'
import type { SessionConfigPatch } from '@/composables/useSportsArenaDemo'

const props = defineProps<{
  modelValue: boolean
  bookingAdvanceDays: number
  activeIntervals: SessionIntervalMinutes[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'save': [patch: SessionConfigPatch]
}>()

const advanceDays = ref<number | string>(30)
const enable60 = ref(true)
const enable120 = ref(true)
const errorMessage = ref('')

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      advanceDays.value = props.bookingAdvanceDays
      enable60.value = props.activeIntervals.includes(60)
      enable120.value = props.activeIntervals.includes(120)
      errorMessage.value = ''
    }
  },
  { immediate: true },
)

const closeDialog = () => {
  emit('update:modelValue', false)
}

const handleSave = () => {
  const days = Number(advanceDays.value)
  if (!Number.isFinite(days) || days < 1 || days > 365) {
    errorMessage.value = 'Batas pemesanan harus antara 1 sampai 365 hari.'
    return
  }

  const intervals: SessionIntervalMinutes[] = []
  if (enable60.value)
    intervals.push(60)
  if (enable120.value)
    intervals.push(120)

  if (intervals.length === 0) {
    errorMessage.value = 'Minimal satu interval sesi (60 Menit atau 120 Menit) harus aktif.'
    return
  }

  errorMessage.value = ''
  emit('save', {
    bookingAdvanceDays: Math.round(days),
    activeIntervals: intervals,
  })
  closeDialog()
}
</script>

<template>
  <VDialog
    :model-value="modelValue"
    max-width="480"
    aria-labelledby="session-interval-dialog-title"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VCard>
      <VCardTitle
        id="session-interval-dialog-title"
        class="d-flex align-center justify-space-between py-4 px-6"
      >
        <span class="text-h6 font-weight-medium">Pengaturan Sesi</span>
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

        <VTextField
          v-model="advanceDays"
          label="Batas Pemesanan"
          type="number"
          min="1"
          max="365"
          suffix="Hari kedepan"
          density="comfortable"
          hide-details="auto"
          class="mb-5"
        />

        <div>
          <p class="text-caption text-medium-emphasis font-weight-medium mb-2">
            Interval Aktif
          </p>
          <div class="d-flex flex-column gap-1">
            <VSwitch
              v-model="enable60"
              label="60 Menit"
              color="primary"
              density="compact"
              hide-details
            />
            <VSwitch
              v-model="enable120"
              label="120 Menit"
              color="primary"
              density="compact"
              hide-details
            />
          </div>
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
