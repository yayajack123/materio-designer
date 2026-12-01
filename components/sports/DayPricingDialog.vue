<script setup lang="ts">
import type { DaySchedule } from '@/data/sportsArena'
import type { DayPricingPatch } from '@/composables/useSportsArenaDemo'

const props = defineProps<{
  modelValue: boolean
  day: DaySchedule | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'save': [patch: DayPricingPatch]
}>()

const price1Hour = ref<number | string>(0)
const price2Hour = ref<number | string>(0)
const priceMember = ref<number | string>(0)
const errorMessage = ref('')

watch(
  () => [props.modelValue, props.day] as const,
  ([isOpen, day]) => {
    if (isOpen && day) {
      price1Hour.value = day.price1Hour
      price2Hour.value = day.price2Hour
      priceMember.value = day.priceMember
      errorMessage.value = ''
    }
  },
  { immediate: true },
)

const closeDialog = () => {
  emit('update:modelValue', false)
}

const handleSave = () => {
  if (!props.day)
    return

  const p1 = Number(price1Hour.value)
  const p2 = Number(price2Hour.value)
  const pm = Number(priceMember.value)

  if (!Number.isFinite(p1) || !Number.isFinite(p2) || !Number.isFinite(pm) || p1 < 0 || p2 < 0 || pm < 0) {
    errorMessage.value = 'Semua nominal harga harus berupa angka 0 atau lebih.'
    return
  }

  errorMessage.value = ''
  emit('save', {
    dayKey: props.day.dayKey,
    price1Hour: Math.round(p1),
    price2Hour: Math.round(p2),
    priceMember: Math.round(pm),
  })
  closeDialog()
}
</script>

<template>
  <VDialog
    :model-value="modelValue"
    max-width="480"
    aria-labelledby="day-pricing-dialog-title"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VCard v-if="day">
      <VCardTitle
        id="day-pricing-dialog-title"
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

        <div class="d-flex align-center gap-3 mb-5">
          <span class="text-body-2 text-medium-emphasis day-meta-label">Hari</span>
          <span class="text-body-2 text-medium-emphasis">:</span>
          <VChip
            color="primary"
            variant="tonal"
            size="small"
            class="font-weight-medium"
          >
            {{ day.dayLabel }}
          </VChip>
        </div>

        <VDivider class="mb-5" />

        <div class="d-flex flex-column gap-4">
          <VTextField
            v-model="price1Hour"
            label="Harga normal / 1 jam"
            type="number"
            min="0"
            step="1000"
            prefix="Rp"
            density="comfortable"
            hide-details="auto"
          />
          <VTextField
            v-model="price2Hour"
            label="Harga normal / 2 jam"
            type="number"
            min="0"
            step="1000"
            prefix="Rp"
            density="comfortable"
            hide-details="auto"
          />
          <VTextField
            v-model="priceMember"
            label="Harga member / jam"
            type="number"
            min="0"
            step="1000"
            prefix="Rp"
            density="comfortable"
            hide-details="auto"
          />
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

<style scoped>
.day-meta-label {
  min-inline-size: 96px;
}
</style>
