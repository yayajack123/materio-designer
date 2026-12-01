<script setup lang="ts">
import DayPricingDialog from '@/components/sports/DayPricingDialog.vue'
import OperatingHoursDialog from '@/components/sports/OperatingHoursDialog.vue'
import SessionIntervalDialog from '@/components/sports/SessionIntervalDialog.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import type {
  DayPricingPatch,
  OperatingHourPatch,
  SessionConfigPatch,
} from '@/composables/useSportsArenaDemo'
import {
  BOOKING_TYPE_OPTIONS,
  formatRupiah,
  generateTimeSlots,
  type DaySchedule,
  type SessionIntervalMinutes,
  type SportDayKey,
} from '@/data/sportsArena'

definePageMeta({
  sidebarRoute: 'page-template-sports',
  public: true,
})

const route = useRoute()
const router = useRouter()

const sportId = computed(() => String(route.params.id || ''))
const {
  getSportById,
  updateOperatingHours,
  updateDayPricing,
  updateSessionConfig,
} = useSportsArenaDemo()

const sport = getSportById(sportId.value)

useHead(() => ({
  title: sport.value ? `${sport.value.name} — Olahraga` : 'Detail Olahraga',
}))

type DetailTab = 'informasi' | 'sesi'

const validTab = (value: unknown): DetailTab =>
  value === 'sesi' ? 'sesi' : 'informasi'

const activeTab = ref<DetailTab>(validTab(route.query.tab))

watch(
  () => route.query.tab,
  (value) => {
    activeTab.value = validTab(value)
  },
)

const selectTab = (tab: DetailTab) => {
  activeTab.value = tab
  router.replace({ query: { ...route.query, tab } })
}

const activeBookingTypes = computed(() => {
  if (!sport.value)
    return []

  return BOOKING_TYPE_OPTIONS.filter(opt => sport.value?.bookingTypes[opt.key])
})

const formattedPhone = computed(() => {
  if (!sport.value?.phoneNumber)
    return 'Not available'

  const raw = sport.value.phoneNumber.trim()
  if (raw.startsWith('0') || raw.startsWith('+'))
    return raw

  return `0${raw}`
})

const activeIntervalSummary = computed(() => {
  if (!sport.value?.activeIntervals.length)
    return 'Not available'

  return sport.value.activeIntervals.map(val => `${val} Menit`).join(', ')
})

// Per-day selected interval tab in Pengaturan Sesi
const selectedDayIntervals = ref<Record<string, SessionIntervalMinutes>>({})

const getDaySelectedInterval = (dayKey: SportDayKey): SessionIntervalMinutes => {
  const available = sport.value?.activeIntervals ?? [60]
  const current = selectedDayIntervals.value[dayKey]
  if (current && available.includes(current))
    return current

  return available[0] ?? 60
}

const setDaySelectedInterval = (dayKey: SportDayKey, value: unknown) => {
  const minutes: SessionIntervalMinutes = Number(value) === 120 ? 120 : 60
  selectedDayIntervals.value[dayKey] = minutes
}

// Dialog states
const operatingHoursDialog = ref(false)
const pricingDialog = ref(false)
const selectedPricingDay = ref<DaySchedule | null>(null)
const sessionIntervalDialog = ref(false)

// Feedback snackbar
const snackbarOpen = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

const notify = (text: string, color: 'success' | 'error' = 'success') => {
  snackbarText.value = text
  snackbarColor.value = color
  snackbarOpen.value = true
}

const openPricingDialog = (day: DaySchedule) => {
  selectedPricingDay.value = day
  pricingDialog.value = true
}

const handleSaveOperatingHours = (hours: OperatingHourPatch[]) => {
  if (!sport.value)
    return

  updateOperatingHours(sport.value.id, hours)
  notify('Jam operasional berhasil diperbarui.')
}

const handleSaveDayPricing = (patch: DayPricingPatch) => {
  if (!sport.value)
    return

  updateDayPricing(sport.value.id, patch)
  const dayLabel = sport.value.schedule.find(d => d.dayKey === patch.dayKey)?.dayLabel ?? patch.dayKey
  notify(`Harga sesi hari ${dayLabel} berhasil diperbarui.`)
}

const handleSaveSessionConfig = (patch: SessionConfigPatch) => {
  if (!sport.value)
    return

  updateSessionConfig(sport.value.id, patch)
  notify('Pengaturan interval sesi berhasil diperbarui.')
}
</script>

<template>
  <section class="sport-detail-page">
    <template v-if="sport">
      <UiSectionHeader
        :title="sport.name"
        back-to="/page-template/sports"
        back-label="Kembali ke daftar olahraga"
        class="mb-4"
      />

      <!-- URL-Synced Tabs -->
      <div class="border-b mb-6">
        <VTabs
          :model-value="activeTab"
          class="sport-detail-tabs"
          aria-label="Detail olahraga tabs"
          @update:model-value="value => selectTab(validTab(value))"
        >
          <VTab
            value="informasi"
            class="text-body-2 font-weight-medium"
          >
            Informasi Dasar
          </VTab>
          <VTab
            value="sesi"
            class="text-body-2 font-weight-medium"
          >
            Pengaturan Sesi
          </VTab>
        </VTabs>
      </div>

      <!-- TAB 1: Informasi Dasar -->
      <VRow v-if="activeTab === 'informasi'">
        <VCol
          cols="12"
          lg="8"
          class="d-flex flex-column gap-6"
        >
          <!-- Card: Informasi Dasar & Lokasi -->
          <VCard
            variant="outlined"
            class="bg-surface"
            :elevation="0"
          >
            <VCardText class="pa-6">
              <div class="d-flex align-center gap-3 mb-6">
                <VAvatar
                  color="secondary"
                  variant="tonal"
                  rounded
                  size="32"
                  aria-hidden="true"
                >
                  <VIcon
                    icon="ri-layout-line"
                    size="18"
                  />
                </VAvatar>
                <h2 class="text-h6 font-weight-medium mb-0">
                  Informasi Dasar &amp; Lokasi
                </h2>
              </div>

              <div class="detail-kv-list">
                <div class="detail-kv-row py-3">
                  <span class="detail-kv-label text-body-2 text-medium-emphasis">Olahraga</span>
                  <span class="text-body-2 font-weight-medium text-high-emphasis">{{ sport.name }}</span>
                </div>
                <VDivider />

                <div class="detail-kv-row py-3">
                  <span class="detail-kv-label text-body-2 text-medium-emphasis">Nomor Telepon</span>
                  <span class="text-body-2 font-weight-medium text-high-emphasis tabular-nums">{{ formattedPhone }}</span>
                </div>
                <VDivider />

                <div class="detail-kv-row py-3">
                  <span class="detail-kv-label text-body-2 text-medium-emphasis">Email</span>
                  <span class="text-body-2 font-weight-medium text-high-emphasis text-break">{{ sport.email || 'Not available' }}</span>
                </div>
                <VDivider />

                <div class="detail-kv-row py-3">
                  <span class="detail-kv-label text-body-2 text-medium-emphasis">Tipe Booking</span>
                  <div class="d-flex flex-wrap gap-2">
                    <VChip
                      v-for="item in activeBookingTypes"
                      :key="item.key"
                      :color="item.color"
                      variant="tonal"
                      size="small"
                    >
                      {{ item.label }}
                    </VChip>
                    <span
                      v-if="activeBookingTypes.length === 0"
                      class="text-body-2 text-medium-emphasis"
                    >
                      Not available
                    </span>
                  </div>
                </div>
                <VDivider />

                <div class="detail-kv-row py-3">
                  <span class="detail-kv-label text-body-2 text-medium-emphasis">Alamat</span>
                  <span class="text-body-2 text-high-emphasis">{{ sport.address || 'Not available' }}</span>
                </div>
              </div>
            </VCardText>
          </VCard>

          <!-- Card: Jam Operasional -->
          <VCard
            variant="outlined"
            class="bg-surface"
            :elevation="0"
          >
            <VCardText class="pa-6">
              <div class="d-flex align-center gap-3 mb-6">
                <VAvatar
                  color="secondary"
                  variant="tonal"
                  rounded
                  size="32"
                  aria-hidden="true"
                >
                  <VIcon
                    icon="ri-timer-2-line"
                    size="18"
                  />
                </VAvatar>
                <h2 class="text-h6 font-weight-medium mb-0">
                  Jam Operasional
                </h2>
              </div>

              <div class="detail-kv-list">
                <template
                  v-for="(day, index) in sport.schedule"
                  :key="day.dayKey"
                >
                  <div class="detail-kv-row py-3">
                    <span class="detail-kv-label text-body-2 text-medium-emphasis">{{ day.dayLabel }}</span>
                    <span class="text-body-2 font-weight-medium text-high-emphasis tabular-nums">
                      {{ day.startTime }} - {{ day.endTime }}
                    </span>
                  </div>
                  <VDivider v-if="index < sport.schedule.length - 1" />
                </template>
              </div>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Right Summary & Actions Sidebar -->
        <VCol
          cols="12"
          lg="4"
        >
          <VCard
            variant="outlined"
            class="bg-surface"
            :elevation="0"
          >
            <VCardText class="pa-6 d-flex flex-column gap-5">
              <div>
                <p class="text-caption text-medium-emphasis mb-1">
                  Nama Arena
                </p>
                <p class="text-body-2 font-weight-medium text-high-emphasis mb-0">
                  {{ sport.arenaName }}
                </p>
              </div>

              <VCheckbox
                :model-value="sport.hideArenaInfoInApp"
                label="Sembunyikan nama & jumlah lapangan di aplikasi"
                density="compact"
                hide-details
                disabled
              />

              <div>
                <p class="text-caption text-medium-emphasis mb-2">
                  Banner di aplikasi
                </p>
                <div class="sport-preview-banner rounded overflow-hidden border">
                  <img
                    :src="sport.bannerImage"
                    :alt="`Banner ${sport.arenaName}`"
                    class="sport-preview-img"
                  >
                </div>
              </div>

              <div>
                <p class="text-caption text-medium-emphasis mb-2">
                  Denah
                </p>
                <div class="sport-preview-floorplan rounded overflow-hidden border">
                  <img
                    :src="sport.floorPlanImage"
                    :alt="`Denah ${sport.arenaName}`"
                    class="sport-preview-img"
                  >
                </div>
              </div>

              <div>
                <p class="text-caption text-medium-emphasis mb-1">
                  Terakhir diperbarui
                </p>
                <p class="text-body-2 font-weight-medium text-high-emphasis tabular-nums mb-0">
                  {{ sport.updatedAt }}
                </p>
              </div>

              <VDivider />

              <div class="d-flex flex-column gap-3">
                <VBtn
                  variant="outlined"
                  color="primary"
                  prepend-icon="ri-pencil-line"
                  block
                  :to="{ name: 'page-template-sports-id-edit', params: { id: sport.id } }"
                >
                  Ubah Informasi Dasar
                </VBtn>
                <VBtn
                  variant="outlined"
                  color="primary"
                  prepend-icon="ri-timer-2-line"
                  block
                  @click="operatingHoursDialog = true"
                >
                  Ubah Jam Operasional
                </VBtn>
              </div>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>

      <!-- TAB 2: Pengaturan Sesi -->
      <VRow v-else>
        <VCol
          cols="12"
          lg="8"
        >
          <h2 class="text-h6 font-weight-medium text-high-emphasis mb-4">
            Daftar Hari
          </h2>

          <div class="d-flex flex-column gap-4">
            <VCard
              v-for="day in sport.schedule"
              :key="day.dayKey"
              variant="outlined"
              class="bg-surface"
              :elevation="0"
            >
              <!-- Day Card Header -->
              <div class="d-flex align-center justify-space-between flex-wrap gap-2 px-5 py-4 border-b">
                <h3 class="text-h6 font-weight-medium mb-0">
                  {{ day.dayLabel }}
                </h3>
                <span class="text-body-2 text-medium-emphasis tabular-nums">
                  Jam operasional :
                  <strong class="font-weight-medium text-high-emphasis">{{ day.startTime }} - {{ day.endTime }}</strong>
                </span>
              </div>

              <!-- Day Interval Tabs + Computed Time Slots -->
              <VCardText class="pa-5">
                <div class="border-b mb-4">
                  <VTabs
                    :model-value="getDaySelectedInterval(day.dayKey)"
                    density="compact"
                    class="sport-interval-tabs"
                    :aria-label="`Interval sesi ${day.dayLabel}`"
                    @update:model-value="value => setDaySelectedInterval(day.dayKey, value)"
                  >
                    <VTab
                      v-for="interval in sport.activeIntervals"
                      :key="interval"
                      :value="interval"
                      class="text-body-2 font-weight-medium"
                    >
                      {{ interval }} Menit
                    </VTab>
                  </VTabs>
                </div>

                <div
                  v-if="generateTimeSlots(day.startTime, day.endTime, getDaySelectedInterval(day.dayKey)).length > 0"
                  class="slot-grid"
                >
                  <div
                    v-for="slot in generateTimeSlots(day.startTime, day.endTime, getDaySelectedInterval(day.dayKey))"
                    :key="`${day.dayKey}-${slot.index}`"
                    class="slot-pill border rounded d-flex align-center gap-2 px-3 py-2"
                  >
                    <span class="slot-pill__index text-caption font-weight-medium tabular-nums">
                      {{ slot.index }}
                    </span>
                    <span class="text-body-2 font-weight-medium text-high-emphasis tabular-nums">
                      {{ slot.startTime }}
                    </span>
                  </div>
                </div>

                <p
                  v-else
                  class="text-body-2 text-medium-emphasis mb-0"
                >
                  Tidak ada slot tersedia untuk interval dan jam operasional ini.
                </p>
              </VCardText>

              <VDivider />

              <!-- Day Pricing Footer -->
              <div class="d-flex align-center justify-space-between flex-wrap gap-4 px-5 py-4">
                <div class="d-flex align-center flex-wrap gap-4">
                  <div>
                    <div class="text-caption text-medium-emphasis">
                      Harga normal / 1 jam
                    </div>
                    <div class="text-body-2 font-weight-semibold text-high-emphasis tabular-nums">
                      {{ formatRupiah(day.price1Hour) }}
                    </div>
                  </div>

                  <VDivider
                    vertical
                    class="d-none d-sm-block price-divider"
                  />

                  <div>
                    <div class="text-caption text-medium-emphasis">
                      Harga normal / 2 jam
                    </div>
                    <div class="text-body-2 font-weight-semibold text-high-emphasis tabular-nums">
                      {{ formatRupiah(day.price2Hour) }}
                    </div>
                  </div>

                  <VDivider
                    vertical
                    class="d-none d-sm-block price-divider"
                  />

                  <div>
                    <div class="text-caption text-medium-emphasis">
                      Harga member
                    </div>
                    <div class="text-body-2 font-weight-semibold text-high-emphasis tabular-nums">
                      {{ formatRupiah(day.priceMember) }}
                    </div>
                  </div>
                </div>

                <VBtn
                  variant="outlined"
                  color="primary"
                  size="small"
                  prepend-icon="ri-price-tag-3-line"
                  @click="openPricingDialog(day)"
                >
                  Atur Harga
                </VBtn>
              </div>
            </VCard>
          </div>
        </VCol>

        <!-- Right Session Settings Card -->
        <VCol
          cols="12"
          lg="4"
        >
          <VCard
            variant="outlined"
            class="bg-surface session-settings-sticky"
            :elevation="0"
          >
            <VCardText class="pa-6 d-flex flex-column gap-5">
              <div class="d-flex align-center gap-3">
                <VAvatar
                  color="secondary"
                  variant="tonal"
                  rounded
                  size="32"
                  aria-hidden="true"
                >
                  <VIcon
                    icon="ri-settings-3-line"
                    size="18"
                  />
                </VAvatar>
                <h2 class="text-h6 font-weight-medium mb-0">
                  Pengaturan Sesi
                </h2>
              </div>

              <div>
                <p class="text-caption text-medium-emphasis mb-1">
                  Interval Aktif
                </p>
                <p class="text-body-2 font-weight-medium text-high-emphasis mb-0">
                  {{ activeIntervalSummary }}
                </p>
              </div>

              <div>
                <p class="text-caption text-medium-emphasis mb-1">
                  Batas Pemesanan
                </p>
                <p class="text-body-2 font-weight-medium text-high-emphasis tabular-nums mb-0">
                  {{ sport.bookingAdvanceDays }} hari kedepan
                </p>
              </div>

              <VDivider />

              <VBtn
                color="primary"
                prepend-icon="ri-sliders-horizontal"
                block
                @click="sessionIntervalDialog = true"
              >
                Atur Interval Sesi
              </VBtn>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>

      <!-- Modals -->
      <OperatingHoursDialog
        v-model="operatingHoursDialog"
        :schedule="sport.schedule"
        @save="handleSaveOperatingHours"
      />

      <DayPricingDialog
        v-model="pricingDialog"
        :day="selectedPricingDay"
        @save="handleSaveDayPricing"
      />

      <SessionIntervalDialog
        v-model="sessionIntervalDialog"
        :booking-advance-days="sport.bookingAdvanceDays"
        :active-intervals="sport.activeIntervals"
        @save="handleSaveSessionConfig"
      />
    </template>

    <!-- Not Found State -->
    <VCard
      v-else
      variant="outlined"
      class="bg-surface text-center pa-10"
      :elevation="0"
    >
      <VAvatar
        color="secondary"
        variant="tonal"
        size="48"
        class="mb-4"
        aria-hidden="true"
      >
        <VIcon
          icon="ri-error-warning-line"
          size="24"
        />
      </VAvatar>
      <h2 class="text-h6 font-weight-medium mb-1">
        Arena olahraga tidak ditemukan
      </h2>
      <p class="text-body-2 text-medium-emphasis mb-5">
        Data olahraga yang dicari tidak tersedia atau sudah dihapus.
      </p>
      <VBtn
        color="primary"
        prepend-icon="ri-arrow-left-line"
        to="/page-template/sports"
      >
        Kembali ke daftar olahraga
      </VBtn>
    </VCard>

    <VSnackbar
      v-model="snackbarOpen"
      :color="snackbarColor"
      timeout="2800"
    >
      {{ snackbarText }}
    </VSnackbar>
  </section>
</template>

<style scoped lang="scss">
.sport-detail-tabs,
.sport-interval-tabs {
  border-block-end: 0 !important;
}

.detail-kv-row {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: 16px;
  align-items: start;

  @media (max-width: 599px) {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}

.sport-preview-banner {
  aspect-ratio: 2 / 1;
  background-color: rgba(var(--v-theme-on-surface), 0.04);
}

.sport-preview-floorplan {
  aspect-ratio: 1 / 1;
  background-color: rgba(var(--v-theme-on-surface), 0.04);
}

.sport-preview-img {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}

.slot-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 959px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 599px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.slot-pill {
  background-color: rgb(var(--v-theme-surface));
}

.slot-pill__index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 24px;
  block-size: 24px;
  border-radius: 6px;
  background-color: rgba(var(--v-theme-on-surface), 0.06);
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  flex-shrink: 0;
}

.price-divider {
  block-size: 28px;
  align-self: center;
}

.session-settings-sticky {
  @media (min-width: 1280px) {
    position: sticky;
    inset-block-start: 88px;
  }
}
</style>
