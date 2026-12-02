<script setup lang="ts">
import type { CalendarOptions, DateSelectArg, EventClickArg, EventInput } from '@fullcalendar/core'
import interactionPlugin, { type DateClickArg } from '@fullcalendar/interaction'
import timeGridPlugin from '@fullcalendar/timegrid'
import FullCalendar from '@fullcalendar/vue3'
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import {
  BOOKING_ARENAS,
  DEFAULT_BOOKING_DATE,
  createInitialBookings,
  type BookingItem,
} from '@/data/bookingCalendar'

definePageMeta({ sidebarRoute: 'page-template-booking-calendar' })
useHead({ title: 'Booking Calendar' })

// Fixed anchor date so FullCalendar's multi-day timeGrid renders Court 1..N columns reliably
const ANCHOR_DATE_STR = '2025-10-20'

const pad2 = (n: number) => String(n).padStart(2, '0')

const parseIsoDate = (iso: string): Date => {
  const [y, m, d] = iso.split('-').map(Number)

  return new Date(y, (m || 1) - 1, d || 1)
}

const formatIsoDate = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

const addDaysIso = (iso: string, days: number): string => {
  const d = parseIsoDate(iso)
  d.setDate(d.getDate() + days)

  return formatIsoDate(d)
}

const getAnchorColumnIndex = (date: Date): number => {
  const anchorUtc = Date.UTC(2025, 9, 20)
  const targetUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())

  return Math.round((targetUtc - anchorUtc) / 86_400_000)
}

const formatDisplayDate = (iso: string): string => {
  const d = parseIsoDate(iso)

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d)
}

const formatIndoDate = (iso: string): string => {
  const d = parseIsoDate(iso)

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d)
}

const formatShortIndoDate = (iso: string): string => {
  const d = parseIsoDate(iso)

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d)
}

const toMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number)

  return (h || 0) * 60 + (m || 0)
}

// ─────────────────────── State ───────────────────────
const selectedDate = ref<string>(DEFAULT_BOOKING_DATE)
const selectedArenaId = ref<string>(BOOKING_ARENAS[0].id)
const dateMenu = ref(false)
const bookings = ref<BookingItem[]>(createInitialBookings())

const activeArena = computed(() =>
  BOOKING_ARENAS.find(a => a.id === selectedArenaId.value) ?? BOOKING_ARENAS[0],
)

const arenaItems = computed(() =>
  BOOKING_ARENAS.map(a => ({ title: a.name, value: a.id })),
)

const courtItems = computed(() =>
  activeArena.value.courts.map(c => ({ title: `${c.name} — ${c.label}`, value: c.id })),
)

const getCourtById = (arenaId: string, courtId: string) => {
  const arena = BOOKING_ARENAS.find(a => a.id === arenaId)

  return arena?.courts.find(c => c.id === courtId)
}

const getArenaById = (arenaId: string) =>
  BOOKING_ARENAS.find(a => a.id === arenaId)

const dayBookings = computed(() =>
  bookings.value.filter(item =>
    item.arenaId === selectedArenaId.value && item.date === selectedDate.value,
  ),
)

// ─────────────────────── Date Navigation ───────────────────────
const goPrevDay = () => {
  selectedDate.value = addDaysIso(selectedDate.value, -1)
}

const goNextDay = () => {
  selectedDate.value = addDaysIso(selectedDate.value, 1)
}

const onPickDate = (value: string) => {
  if (value) {
    selectedDate.value = value
    dateMenu.value = false
  }
}

const jumpToSampleDate = () => {
  selectedDate.value = DEFAULT_BOOKING_DATE
}

// ─────────────────────── FullCalendar Events & Options ───────────────────────
const calendarEvents = computed<EventInput[]>(() => {
  const courts = activeArena.value.courts

  return dayBookings.value
    .map(item => {
      const colIdx = courts.findIndex(c => c.id === item.courtId)
      if (colIdx < 0)
        return null

      const colDate = addDaysIso(ANCHOR_DATE_STR, colIdx)

      return {
        id: item.id,
        title: item.type === 'maintenance'
          ? 'Maintenance'
          : (item.eventTitle || item.code || 'Booking'),
        start: `${colDate}T${item.startTime}:00`,
        end: `${colDate}T${item.endTime}:00`,
        classNames: ['booking-fc-event', `booking-fc-event--${item.type}`],
        extendedProps: {
          booking: item,
        },
      }
    })
    .filter(Boolean) as EventInput[]
})

// ─────────────────────── Preview / Detail Dialog State ───────────────────────
const selectedItem = ref<BookingItem | null>(null)
const detailMaintenanceDialog = ref(false)
const previewBookingDialog = ref(false)
const previewCoachDialog = ref(false)
const previewEventDialog = ref(false)
const deleteConfirmDialog = ref(false)

const openItemDialog = (item: BookingItem) => {
  selectedItem.value = item
  if (item.type === 'maintenance')
    detailMaintenanceDialog.value = true
  else if (item.type === 'court')
    previewBookingDialog.value = true
  else if (item.type === 'coach')
    previewCoachDialog.value = true
  else
    previewEventDialog.value = true
}

// ─────────────────────── Add / Edit Maintenance Dialog State ───────────────────────
const maintenanceFormDialog = ref(false)
const maintenanceFormMode = ref<'add' | 'edit'>('add')
const editingMaintenanceId = ref<string | null>(null)
const maintenanceFormRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
const maintenanceSubmitted = ref(false)
const maintenanceConflictError = ref('')

const maintenanceForm = reactive({
  courtId: '',
  date: DEFAULT_BOOKING_DATE,
  startTime: '08:00',
  endTime: '10:00',
  note: '',
})

const requiredRule = (value: unknown) => Boolean(String(value ?? '').trim()) || 'Wajib diisi.'
const endTimeRule = (value: unknown) => {
  const end = String(value ?? '').trim()
  if (!end)
    return 'Wajib diisi.'
  if (toMinutes(end) <= toMinutes(maintenanceForm.startTime))
    return 'Jam selesai harus lebih besar dari jam mulai.'

  return true
}

const openAddMaintenance = (prefill?: { courtId?: string; startTime?: string; endTime?: string }) => {
  maintenanceFormMode.value = 'add'
  editingMaintenanceId.value = null
  maintenanceSubmitted.value = false
  maintenanceConflictError.value = ''
  maintenanceForm.courtId = prefill?.courtId || activeArena.value.courts[0]?.id || ''
  maintenanceForm.date = selectedDate.value
  maintenanceForm.startTime = prefill?.startTime || '08:00'
  maintenanceForm.endTime = prefill?.endTime || '10:00'
  maintenanceForm.note = ''
  maintenanceFormDialog.value = true
}

const openEditMaintenance = (item: BookingItem) => {
  detailMaintenanceDialog.value = false
  maintenanceFormMode.value = 'edit'
  editingMaintenanceId.value = item.id
  maintenanceSubmitted.value = false
  maintenanceConflictError.value = ''
  maintenanceForm.courtId = item.courtId
  maintenanceForm.date = item.date
  maintenanceForm.startTime = item.startTime
  maintenanceForm.endTime = item.endTime
  maintenanceForm.note = item.note || ''
  maintenanceFormDialog.value = true
}

const saveMaintenance = async () => {
  maintenanceSubmitted.value = true
  maintenanceConflictError.value = ''

  const result = await maintenanceFormRef.value?.validate()
  if (!result?.valid)
    return

  const newStart = toMinutes(maintenanceForm.startTime)
  const newEnd = toMinutes(maintenanceForm.endTime)

  const conflict = bookings.value.find(item => {
    if (item.id === editingMaintenanceId.value)
      return false
    if (item.arenaId !== selectedArenaId.value || item.courtId !== maintenanceForm.courtId || item.date !== maintenanceForm.date)
      return false

    const itemStart = toMinutes(item.startTime)
    const itemEnd = toMinutes(item.endTime)

    return newStart < itemEnd && newEnd > itemStart
  })

  if (conflict) {
    maintenanceConflictError.value = `Jadwal bentrok dengan slot ${conflict.startTime} - ${conflict.endTime} di lapangan ini.`

    return
  }

  if (maintenanceFormMode.value === 'edit' && editingMaintenanceId.value) {
    const idx = bookings.value.findIndex(b => b.id === editingMaintenanceId.value)
    if (idx !== -1) {
      bookings.value[idx] = {
        ...bookings.value[idx],
        date: maintenanceForm.date,
        startTime: maintenanceForm.startTime,
        endTime: maintenanceForm.endTime,
        note: maintenanceForm.note.trim(),
      }
    }
    selectedDate.value = maintenanceForm.date
    maintenanceFormDialog.value = false
    showFeedback('Jadwal maintenance berhasil diperbarui.')
  }
  else {
    const newItem: BookingItem = {
      id: `mt-${Date.now()}`,
      type: 'maintenance',
      arenaId: selectedArenaId.value,
      courtId: maintenanceForm.courtId,
      date: maintenanceForm.date,
      startTime: maintenanceForm.startTime,
      endTime: maintenanceForm.endTime,
      note: maintenanceForm.note.trim(),
    }
    bookings.value.push(newItem)
    selectedDate.value = maintenanceForm.date
    maintenanceFormDialog.value = false
    showFeedback('Jadwal maintenance berhasil ditambahkan.')
  }
}

const confirmDeleteMaintenance = () => {
  detailMaintenanceDialog.value = false
  deleteConfirmDialog.value = true
}

const executeDeleteMaintenance = () => {
  if (!selectedItem.value)
    return
  bookings.value = bookings.value.filter(b => b.id !== selectedItem.value?.id)
  deleteConfirmDialog.value = false
  selectedItem.value = null
  showFeedback('Jadwal maintenance berhasil dihapus.', 'info')
}

// ─────────────────────── Snackbar Feedback ───────────────────────
const snackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref<'success' | 'info' | 'error'>('success')

const showFeedback = (message: string, color: 'success' | 'info' | 'error' = 'success') => {
  snackbarMessage.value = message
  snackbarColor.value = color
  snackbar.value = true
}

const handleViewFullDetail = (label: string) => {
  previewBookingDialog.value = false
  previewCoachDialog.value = false
  previewEventDialog.value = false
  showFeedback(`Halaman detail ${label} tidak terhubung pada demo lokal ini.`, 'info')
}

// ─────────────────────── FullCalendar Options ───────────────────────
const handleEventClick = (info: EventClickArg) => {
  const booking = info.event.extendedProps.booking as BookingItem | undefined
  if (booking)
    openItemDialog(booking)
}

const handleDateClick = (info: DateClickArg) => {
  if (info.allDay)
    return
  const colIdx = getAnchorColumnIndex(info.date)
  const court = activeArena.value.courts[colIdx]
  if (!court)
    return

  const startHour = Math.max(8, Math.min(18, info.date.getHours()))
  const endHour = Math.min(19, startHour + 2)

  openAddMaintenance({
    courtId: court.id,
    startTime: `${pad2(startHour)}:00`,
    endTime: `${pad2(endHour)}:00`,
  })
}

const calendarOptions = computed<CalendarOptions>(() => ({
  plugins: [timeGridPlugin, interactionPlugin],
  initialView: 'courtDay',
  initialDate: ANCHOR_DATE_STR,
  headerToolbar: false,
  views: {
    courtDay: {
      type: 'timeGrid',
      duration: { days: activeArena.value.courts.length },
    },
  },
  dayHeaderContent: arg => {
    const colIdx = getAnchorColumnIndex(arg.date)
    const court = activeArena.value.courts[colIdx]

    return court ? court.name : ''
  },
  allDaySlot: true,
  allDayText: 'All-Day',
  slotMinTime: '08:00:00',
  slotMaxTime: '19:00:00',
  slotDuration: '01:00:00',
  slotLabelInterval: '01:00:00',
  slotLabelFormat: {
    hour: 'numeric',
    meridiem: 'short',
  },
  slotEventOverlap: false,
  nowIndicator: false,
  editable: false,
  selectable: false,
  height: 'auto',
  expandRows: true,
  events: calendarEvents.value,
  eventClick: handleEventClick,
  dateClick: handleDateClick,
  select: (_arg: DateSelectArg) => {},
}))

const selectedItemArena = computed(() =>
  selectedItem.value ? getArenaById(selectedItem.value.arenaId) : undefined,
)

const selectedItemCourt = computed(() =>
  selectedItem.value ? getCourtById(selectedItem.value.arenaId, selectedItem.value.courtId) : undefined,
)

const editingCourtLabel = computed(() => {
  const court = getCourtById(selectedArenaId.value, maintenanceForm.courtId)

  return court ? court.label : 'Lapangan'
})
</script>

<template>
  <section class="booking-calendar-page">
    <UiSectionHeader
      title="Kalendar"
      description="Lihat data booking lebih mudah lewat kalender"
      class="mb-6"
    >
      <template #actions>
        <TemplatePrompt template="bookingCalendar" />
        <VBtn
          color="primary"
          prepend-icon="ri-add-line"
          @click="openAddMaintenance()"
        >
          Tambah Maintenance
        </VBtn>
      </template>
    </UiSectionHeader>

    <VCard
      variant="outlined"
      :elevation="0"
      class="booking-calendar-card bg-surface overflow-hidden"
    >
      <!-- Calendar Toolbar -->
      <div class="booking-toolbar d-flex flex-wrap align-center justify-space-between gap-4 pa-5">
        <div class="d-flex flex-wrap align-center gap-3">
          <VMenu
            v-model="dateMenu"
            :close-on-content-click="false"
            location="bottom start"
          >
            <template #activator="{ props: menuProps }">
              <VBtn
                v-bind="menuProps"
                icon
                variant="outlined"
                color="secondary"
                size="small"
                rounded="lg"
                aria-label="Pilih tanggal di kalender"
              >
                <VIcon
                  icon="ri-calendar-line"
                  size="18"
                />
              </VBtn>
            </template>

            <VCard
              variant="outlined"
              class="pa-2 bg-surface"
            >
              <AppDateTimePicker
                :model-value="selectedDate"
                :config="{ inline: true, dateFormat: 'Y-m-d' }"
                @update:model-value="onPickDate"
              />
            </VCard>
          </VMenu>

          <VDivider
            vertical
            class="toolbar-divider my-1"
          />

          <div class="d-flex align-center gap-2">
            <VBtn
              icon
              variant="outlined"
              color="secondary"
              size="small"
              rounded="lg"
              aria-label="Hari sebelumnya"
              @click="goPrevDay"
            >
              <VIcon
                icon="ri-arrow-left-s-line"
                size="18"
              />
            </VBtn>
            <VBtn
              icon
              variant="outlined"
              color="secondary"
              size="small"
              rounded="lg"
              aria-label="Hari berikutnya"
              @click="goNextDay"
            >
              <VIcon
                icon="ri-arrow-right-s-line"
                size="18"
              />
            </VBtn>
          </div>

          <h2 class="text-h5 font-weight-medium text-high-emphasis ms-1 mb-0">
            {{ formatDisplayDate(selectedDate) }}
          </h2>
        </div>

        <div class="d-flex flex-wrap align-center gap-3">
          <span class="text-body-2 text-medium-emphasis">Filter berdasarkan :</span>
          <VSelect
            v-model="selectedArenaId"
            :items="arenaItems"
            item-title="title"
            item-value="value"
            density="compact"
            variant="outlined"
            hide-details
            aria-label="Filter berdasarkan arena"
            class="arena-filter-select"
          />
        </div>
      </div>

      <VDivider />

      <!-- Empty day notice -->
      <div
        v-if="dayBookings.length === 0"
        class="d-flex flex-wrap align-center justify-space-between gap-3 px-5 py-3 bg-background border-b"
      >
        <div class="d-flex align-center gap-2 text-body-2 text-medium-emphasis">
          <VIcon
            icon="ri-calendar-event-line"
            size="18"
            aria-hidden="true"
          />
          <span>Belum ada booking atau maintenance pada {{ formatDisplayDate(selectedDate) }}. Klik slot kosong untuk menambah maintenance.</span>
        </div>
        <VBtn
          v-if="selectedDate !== DEFAULT_BOOKING_DATE"
          variant="text"
          size="small"
          color="primary"
          @click="jumpToSampleDate"
        >
          Lihat jadwal contoh (28 Oct 2025)
        </VBtn>
      </div>

      <!-- FullCalendar Court Grid -->
      <div class="booking-fc-scroll">
        <div class="booking-fc-inner">
          <ClientOnly>
            <FullCalendar
              :key="selectedArenaId"
              :options="calendarOptions"
            >
              <template #eventContent="{ event }">
                <div
                  v-if="event.extendedProps.booking"
                  class="booking-slot-content"
                >
                  <!-- Maintenance Slot -->
                  <template v-if="event.extendedProps.booking.type === 'maintenance'">
                    <div class="text-body-2 font-weight-semibold text-high-emphasis text-truncate">
                      Maintenance
                    </div>
                    <div class="text-caption text-medium-emphasis slot-clamp mt-1">
                      {{ event.extendedProps.booking.note || 'Perawatan lapangan' }}
                    </div>
                    <div class="text-caption text-medium-emphasis tabular-nums mt-1">
                      {{ event.extendedProps.booking.startTime }} - {{ event.extendedProps.booking.endTime }}
                    </div>
                  </template>

                  <!-- Event / Group Class Slot -->
                  <template v-else-if="event.extendedProps.booking.type === 'event'">
                    <div class="text-caption font-weight-medium text-primary text-truncate">
                      Event / Grup Kelas
                    </div>
                    <div class="text-body-2 font-weight-semibold text-primary slot-clamp mt-1">
                      {{ event.extendedProps.booking.eventTitle }}
                    </div>
                    <div class="text-caption text-primary tabular-nums mt-1">
                      {{ event.extendedProps.booking.startTime }} - {{ event.extendedProps.booking.endTime }}
                    </div>
                  </template>

                  <!-- Court or Court + Coach Booking Slot -->
                  <template v-else>
                    <div
                      v-if="event.extendedProps.booking.source === 'ayo'"
                      class="mb-1"
                    >
                      <VChip
                        color="error"
                        variant="tonal"
                        size="x-small"
                        label
                        class="font-weight-bold partner-chip"
                      >
                        AYO
                      </VChip>
                    </div>
                    <div class="text-caption font-weight-semibold text-primary text-truncate tabular-nums">
                      {{ event.extendedProps.booking.code }}
                    </div>
                    <div class="text-body-2 font-weight-medium text-primary text-truncate mt-1">
                      {{ event.extendedProps.booking.customerName }}
                    </div>
                    <div class="text-caption text-primary tabular-nums mt-1">
                      {{ event.extendedProps.booking.startTime }} - {{ event.extendedProps.booking.endTime }}
                    </div>
                    <div
                      v-if="event.extendedProps.booking.type === 'coach'"
                      class="mt-2"
                    >
                      <VChip
                        color="secondary"
                        variant="tonal"
                        size="x-small"
                        class="coach-chip"
                      >
                        Coach
                      </VChip>
                    </div>
                  </template>
                </div>
              </template>
            </FullCalendar>

            <template #fallback>
              <div class="pa-6">
                <VSkeletonLoader type="table-heading, table-row@6" />
              </div>
            </template>
          </ClientOnly>
        </div>
      </div>
    </VCard>

    <!-- 1. Detail Maintenance Dialog -->
    <VDialog
      v-model="detailMaintenanceDialog"
      max-width="480"
      aria-labelledby="detail-maintenance-title"
    >
      <VCard v-if="selectedItem">
        <DialogCloseBtn @click="detailMaintenanceDialog = false" />
        <VCardTitle id="detail-maintenance-title">
          Detail Maintenance
        </VCardTitle>
        <VDivider />
        <VCardText class="py-5">
          <dl class="detail-list">
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Arena
              </dt>
              <dd class="detail-value">
                <div class="text-body-2 font-weight-medium text-high-emphasis">
                  {{ selectedItemArena?.name || 'Not available' }}
                </div>
                <div class="text-body-2 text-medium-emphasis">
                  {{ selectedItemCourt?.label || 'Not available' }}
                </div>
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Tanggal
              </dt>
              <dd class="detail-value text-body-2 font-weight-medium text-high-emphasis">
                {{ formatIndoDate(selectedItem.date) }}
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Waktu
              </dt>
              <dd class="detail-value text-body-2 font-weight-medium text-high-emphasis tabular-nums">
                {{ selectedItem.startTime }} - {{ selectedItem.endTime }}
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Catatan
              </dt>
              <dd class="detail-value text-body-2 text-high-emphasis">
                {{ selectedItem.note || 'Tidak ada catatan' }}
              </dd>
            </div>
          </dl>
        </VCardText>
        <VDivider />
        <VCardActions class="pa-4 gap-2">
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            @click="detailMaintenanceDialog = false"
          >
            Kembali
          </VBtn>
          <VBtn
            variant="outlined"
            color="error"
            @click="confirmDeleteMaintenance"
          >
            Hapus
          </VBtn>
          <VBtn
            color="primary"
            @click="openEditMaintenance(selectedItem)"
          >
            Ubah
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- 2. Tambah / Ubah Maintenance Dialog -->
    <VDialog
      v-model="maintenanceFormDialog"
      max-width="480"
      aria-labelledby="maintenance-form-title"
    >
      <VForm
        ref="maintenanceFormRef"
        :validate-on="maintenanceSubmitted ? 'input' : 'submit'"
        @submit.prevent="saveMaintenance"
      >
        <VCard class="maintenance-form-card">
          <DialogCloseBtn @click="maintenanceFormDialog = false" />
          <VCardTitle id="maintenance-form-title" class="px-6 py-5">
            {{ maintenanceFormMode === 'add' ? 'Tambah Maintenance' : 'Ubah Maintenance' }}
          </VCardTitle>
          <VDivider />
          <VCardText class="pa-6">
            <VAlert
              v-if="maintenanceConflictError"
              type="error"
              variant="tonal"
              density="comfortable"
              class="mb-4"
            >
              {{ maintenanceConflictError }}
            </VAlert>

            <div class="d-flex flex-column gap-3 mb-4">
              <div class="d-flex align-center gap-3">
                <span class="meta-key text-body-2 text-medium-emphasis">Arena Olahraga</span>
                <span class="text-body-2 text-medium-emphasis">:</span>
                <VChip
                  color="secondary"
                  variant="tonal"
                  size="small"
                >
                  {{ activeArena.name }}
                </VChip>
              </div>

              <div
                v-if="maintenanceFormMode === 'edit'"
                class="d-flex align-center gap-3"
              >
                <span class="meta-key text-body-2 text-medium-emphasis">Lapangan</span>
                <span class="text-body-2 text-medium-emphasis">:</span>
                <VChip
                  color="secondary"
                  variant="tonal"
                  size="small"
                >
                  {{ editingCourtLabel }}
                </VChip>
              </div>
            </div>

            <VDivider class="mb-5" />

            <div class="d-flex flex-column gap-4">
              <VSelect
                v-if="maintenanceFormMode === 'add'"
                v-model="maintenanceForm.courtId"
                label="Lapangan"
                :items="courtItems"
                item-title="title"
                item-value="value"
                :rules="[requiredRule]"
              />

              <AppDateTimePicker
                v-model="maintenanceForm.date"
                label="Tanggal"
                placeholder="Pilih tanggal"
                :config="{ dateFormat: 'Y-m-d' }"
                :rules="[requiredRule]"
              />

              <div class="time-grid">
                <AppDateTimePicker
                  v-model="maintenanceForm.startTime"
                  label="Jam Mulai"
                  placeholder="08:00"
                  :config="{ enableTime: true, noCalendar: true, dateFormat: 'H:i', time_24hr: true }"
                  :rules="[requiredRule]"
                />
                <AppDateTimePicker
                  v-model="maintenanceForm.endTime"
                  label="Jam Selesai"
                  placeholder="10:00"
                  :config="{ enableTime: true, noCalendar: true, dateFormat: 'H:i', time_24hr: true }"
                  :rules="[requiredRule, endTimeRule]"
                />
              </div>

              <VTextField
                v-model="maintenanceForm.note"
                label="Catatan"
                placeholder="Contoh: Ganti net lapangan"
                :rules="[requiredRule]"
              />
            </div>
          </VCardText>
          <VDivider />
          <VCardActions class="px-6 py-4 gap-3">
            <VSpacer />
            <VBtn
              variant="outlined"
              color="secondary"
              @click="maintenanceFormDialog = false"
            >
              Kembali
            </VBtn>
            <VBtn
              color="primary"
              type="submit"
            >
              Simpan
            </VBtn>
          </VCardActions>
        </VCard>
      </VForm>
    </VDialog>

    <!-- 3. Delete Maintenance Confirmation Dialog -->
    <VDialog
      v-model="deleteConfirmDialog"
      max-width="420"
      aria-labelledby="delete-maintenance-title"
    >
      <VCard>
        <DialogCloseBtn @click="deleteConfirmDialog = false" />
        <VCardTitle id="delete-maintenance-title">
          Hapus Jadwal Maintenance?
        </VCardTitle>
        <VCardText>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Jadwal maintenance di <strong class="text-high-emphasis">{{ selectedItemCourt?.label || 'lapangan ini' }}</strong>
            ({{ selectedItem?.startTime }} - {{ selectedItem?.endTime }}) akan dihapus dari kalender.
          </p>
        </VCardText>
        <VCardActions class="pa-4 gap-2">
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            @click="deleteConfirmDialog = false"
          >
            Batal
          </VBtn>
          <VBtn
            color="error"
            @click="executeDeleteMaintenance"
          >
            Hapus
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- 4. Preview Booking (Court only) Dialog -->
    <VDialog
      v-model="previewBookingDialog"
      max-width="480"
      aria-labelledby="preview-booking-title"
    >
      <VCard v-if="selectedItem">
        <DialogCloseBtn @click="previewBookingDialog = false" />
        <VCardTitle id="preview-booking-title">
          Preview Booking
        </VCardTitle>
        <VDivider />
        <VCardText class="py-5">
          <dl class="detail-list">
            <div class="detail-row align-center">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                ID Booking
              </dt>
              <dd class="detail-value d-flex align-center justify-space-between gap-2">
                <span class="text-body-2 font-weight-medium text-high-emphasis tabular-nums">#{{ selectedItem.code || selectedItem.id }}</span>
                <VChip
                  v-if="selectedItem.source === 'ayo'"
                  color="error"
                  variant="tonal"
                  size="small"
                  label
                  class="font-weight-bold"
                >
                  AYO
                </VChip>
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Tipe Booking
              </dt>
              <dd class="detail-value text-body-2 font-weight-medium text-high-emphasis">
                Court only
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Olahraga
              </dt>
              <dd class="detail-value">
                <div class="text-body-2 font-weight-medium text-high-emphasis">
                  {{ selectedItemArena?.sport || 'Not available' }}
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ selectedItemArena?.venue || 'Not available' }}
                </div>
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Jadwal
              </dt>
              <dd class="detail-value">
                <div class="text-body-2 font-weight-medium text-high-emphasis tabular-nums">
                  {{ formatShortIndoDate(selectedItem.date) }}, {{ selectedItem.startTime }} - {{ selectedItem.endTime }}
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ selectedItemCourt?.label || 'Not available' }}
                </div>
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Pelanggan
              </dt>
              <dd class="detail-value">
                <div class="text-body-2 font-weight-medium text-high-emphasis">
                  {{ selectedItem.customerName || 'Not available' }}
                </div>
                <div class="text-caption text-medium-emphasis tabular-nums">
                  {{ selectedItem.customerPhone || 'Not available' }}
                </div>
              </dd>
            </div>
          </dl>
        </VCardText>
        <VDivider />
        <VCardActions class="pa-4 gap-2">
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            @click="previewBookingDialog = false"
          >
            Kembali
          </VBtn>
          <VBtn
            color="primary"
            @click="handleViewFullDetail('booking')"
          >
            Lihat Detail
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- 5. Preview Coaching Session (Court & Coach) Dialog -->
    <VDialog
      v-model="previewCoachDialog"
      max-width="480"
      aria-labelledby="preview-coach-title"
    >
      <VCard v-if="selectedItem">
        <DialogCloseBtn @click="previewCoachDialog = false" />
        <VCardTitle id="preview-coach-title">
          Preview Coaching Session
        </VCardTitle>
        <VDivider />
        <VCardText class="py-5">
          <dl class="detail-list">
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                ID Booking
              </dt>
              <dd class="detail-value text-body-2 font-weight-medium text-high-emphasis tabular-nums">
                #{{ selectedItem.code || selectedItem.id }}
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Tipe Booking
              </dt>
              <dd class="detail-value text-body-2 font-weight-medium text-high-emphasis">
                Court &amp; Coach
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Olahraga
              </dt>
              <dd class="detail-value">
                <div class="text-body-2 font-weight-medium text-high-emphasis">
                  {{ selectedItemArena?.sport || 'Not available' }}
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ selectedItemArena?.venue || 'Not available' }}
                </div>
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Pelatih
              </dt>
              <dd class="detail-value">
                <div class="text-body-2 font-weight-medium text-high-emphasis">
                  {{ selectedItem.coachName || 'Not available' }}
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ selectedItem.coachLevel || 'Coach' }}
                </div>
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Jadwal
              </dt>
              <dd class="detail-value">
                <div class="text-body-2 font-weight-medium text-high-emphasis tabular-nums">
                  {{ formatShortIndoDate(selectedItem.date) }}, {{ selectedItem.startTime }} - {{ selectedItem.endTime }}
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ selectedItemCourt?.label || 'Not available' }}
                </div>
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Pelanggan
              </dt>
              <dd class="detail-value">
                <div class="text-body-2 font-weight-medium text-high-emphasis">
                  {{ selectedItem.customerName || 'Not available' }}
                </div>
                <div class="text-caption text-medium-emphasis tabular-nums">
                  {{ selectedItem.customerPhone || 'Not available' }}
                </div>
              </dd>
            </div>
          </dl>
        </VCardText>
        <VDivider />
        <VCardActions class="pa-4 gap-2">
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            @click="previewCoachDialog = false"
          >
            Kembali
          </VBtn>
          <VBtn
            color="primary"
            @click="handleViewFullDetail('coaching session')"
          >
            Lihat Detail
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- 6. Preview Event Dialog -->
    <VDialog
      v-model="previewEventDialog"
      max-width="480"
      aria-labelledby="preview-event-title"
    >
      <VCard v-if="selectedItem">
        <DialogCloseBtn @click="previewEventDialog = false" />
        <VCardTitle id="preview-event-title">
          Preview Event
        </VCardTitle>
        <VDivider />
        <VCardText class="py-5">
          <dl class="detail-list">
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Olahraga
              </dt>
              <dd class="detail-value">
                <div class="text-body-2 font-weight-medium text-high-emphasis">
                  {{ selectedItemArena?.sport || 'Not available' }}
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ selectedItemArena?.venue || 'Not available' }}
                </div>
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Event / Grup Kelas
              </dt>
              <dd class="detail-value">
                <div class="text-body-2 font-weight-medium text-high-emphasis">
                  {{ selectedItem.eventTitle || 'Not available' }}
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ selectedItem.eventSubtitle || 'Single event' }}
                </div>
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Jadwal
              </dt>
              <dd class="detail-value">
                <div class="text-body-2 font-weight-medium text-high-emphasis tabular-nums">
                  {{ formatShortIndoDate(selectedItem.date) }}, {{ selectedItem.startTime }} - {{ selectedItem.endTime }}
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ selectedItemCourt?.label || 'Not available' }}
                </div>
              </dd>
            </div>
            <VDivider class="my-4" />
            <div class="detail-row">
              <dt class="detail-label text-body-2 text-medium-emphasis">
                Kuota
              </dt>
              <dd class="detail-value text-body-2 font-weight-medium text-high-emphasis tabular-nums">
                {{ selectedItem.quotaJoined ?? 0 }} / {{ selectedItem.quotaTotal ?? 0 }} sudah bergabung
              </dd>
            </div>
          </dl>
        </VCardText>
        <VDivider />
        <VCardActions class="pa-4 gap-2">
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            @click="previewEventDialog = false"
          >
            Kembali
          </VBtn>
          <VBtn
            color="primary"
            @click="handleViewFullDetail('event')"
          >
            Lihat Detail
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <VSnackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="3500"
    >
      {{ snackbarMessage }}
      <template #actions>
        <VBtn
          variant="text"
          color="white"
          @click="snackbar = false"
        >
          Tutup
        </VBtn>
      </template>
    </VSnackbar>
  </section>
</template>

<style lang="scss">
@use "@core/scss/template/libs/full-calendar.scss";

.booking-calendar-page {
  .booking-calendar-card {
    border-radius: 12px;
  }

  .toolbar-divider {
    block-size: 28px;
  }

  .arena-filter-select {
    inline-size: 200px;
  }

  .booking-fc-scroll {
    overflow-x: auto;
  }

  .booking-fc-inner {
    min-inline-size: 920px;
  }

  .fc {
    --fc-border-color: rgba(var(--v-border-color), var(--v-border-opacity));

    .fc-scrollgrid {
      border: none;
    }

    .fc-col-header-cell {
      background-color: rgb(var(--v-theme-surface));
      border-inline-end: 1px solid var(--fc-border-color) !important;
      padding-block: 4px;
    }

    .fc-col-header-cell:last-child {
      border-inline-end: none !important;
    }

    .fc-col-header-cell-cushion {
      font-size: 0.875rem;
      font-weight: 500;
      color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
    }

    .fc-timegrid-axis-cushion {
      font-size: 0.75rem;
      color: rgba(var(--v-theme-on-surface), var(--v-disabled-opacity));
    }

    .fc-timegrid-slot {
      block-size: 6rem;
    }

    .fc-timegrid-slot-label-cushion {
      font-size: 0.75rem;
      color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
    }

    .fc-timegrid-event-harness {
      inset-inline: 0 !important;
    }

    .fc-timegrid-event {
      margin: 0 !important;
      border: none !important;
      border-radius: 0 !important;
      box-shadow: none !important;
      padding: 8px 10px !important;
      transition: opacity 150ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .booking-fc-event--court,
    .booking-fc-event--coach,
    .booking-fc-event--event {
      background-color: rgba(var(--v-theme-primary), 0.12) !important;
      color: rgb(var(--v-theme-primary)) !important;
    }

    .booking-fc-event--maintenance {
      background-color: rgba(var(--v-theme-on-surface), 0.06) !important;
      color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity)) !important;
    }

    @media (hover: hover) and (pointer: fine) {
      .fc-timegrid-event:hover {
        opacity: 0.88;
      }
    }

    .fc-timegrid-col-events {
      margin: 0 !important;
    }

    .fc-daygrid-body {
      min-block-size: 48px;
    }

    .fc-timegrid-slots td.fc-timegrid-slot-lane {
      cursor: pointer;
    }
  }

  .booking-slot-content {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    block-size: 100%;
  }

  .slot-clamp {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .partner-chip {
    block-size: 18px;
    font-size: 0.625rem;
    padding-inline: 6px;
  }

  .coach-chip {
    block-size: 20px;
    font-size: 0.6875rem;
  }

  .detail-list {
    margin: 0;
  }

  .detail-row {
    display: grid;
    grid-template-columns: 140px minmax(0, 1fr);
    gap: 12px;
  }

  .detail-value {
    margin: 0;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }

  .meta-key {
    min-inline-size: 120px;
  }

  @media (max-width: 599.98px) {
    .detail-row {
      grid-template-columns: minmax(0, 1fr);
      gap: 4px;
    }

    .arena-filter-select {
      inline-size: 100%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fc .fc-timegrid-event {
      transition: none;
    }
  }
}

.maintenance-form-card .time-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 599.98px) {
  .maintenance-form-card .time-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
