<script setup lang="ts">
import type { CalendarOptions, DatesSetArg, EventClickArg, EventInput } from '@fullcalendar/core'
import interactionPlugin, { type DateClickArg } from '@fullcalendar/interaction'
import timeGridPlugin from '@fullcalendar/timegrid'
import FullCalendar from '@fullcalendar/vue3'
import { computed, ref, watch } from 'vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'

definePageMeta({
  sidebarRoute: 'schedule',
})

useHead({
  title: 'Availability / Calendar',
})

// ─────────────────────── Interfaces ───────────────────────
interface CalendarEvent {
  id: string
  title: string
  subtitle?: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  endTime: string // HH:mm
  type: 'class' | 'time_off'
  room?: string
}

const DEFAULT_DEMO_DATE = '2026-01-20'

const pad2 = (n: number) => String(n).padStart(2, '0')

const formatIsoDate = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

// ─────────────────────── View & Calendar State ───────────────────────
const calendarRef = ref<InstanceType<typeof FullCalendar> | null>(null)
const viewType = ref<'week' | 'day'>('week')
const visibleRange = ref<{ start: Date; end: Date }>({
  start: new Date(2026, 0, 19),
  end: new Date(2026, 0, 26),
})

// ─────────────────────── Mock Data ───────────────────────
const mockEvents = ref<CalendarEvent[]>([
  {
    id: '1',
    title: 'DPS-Adaptive-8C',
    date: '2026-01-20',
    startTime: '09:00',
    endTime: '10:00',
    type: 'class',
  },
  {
    id: '2',
    title: 'Room 2 - Website Design',
    date: '2026-01-21',
    startTime: '10:00',
    endTime: '12:00',
    type: 'class',
  },
  {
    id: '3',
    title: 'Time Off',
    date: '2026-01-22',
    startTime: '09:00',
    endTime: '11:00',
    type: 'time_off',
  },
  {
    id: '4',
    title: 'Time Off',
    date: '2026-01-23',
    startTime: '12:00',
    endTime: '13:00',
    type: 'time_off',
  },
  {
    id: '5',
    title: 'Rio - Website Design',
    date: '2026-01-20',
    startTime: '10:00',
    endTime: '12:00',
    type: 'class',
  },
  {
    id: '6',
    title: 'DPS-Adaptive-8A',
    date: '2026-01-22',
    startTime: '14:00',
    endTime: '15:30',
    type: 'class',
  },
  {
    id: '7',
    title: 'Room 1 - Python Coding',
    date: '2026-01-24',
    startTime: '16:00',
    endTime: '18:00',
    type: 'class',
  },
])

// ─────────────────────── Date Navigation ───────────────────────
const dateRangeText = computed(() => {
  const start = visibleRange.value.start
  const inclusiveEnd = new Date(visibleRange.value.end)
  inclusiveEnd.setDate(inclusiveEnd.getDate() - 1)

  if (viewType.value === 'day') {
    return start.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const startMonth = start.toLocaleDateString('en-US', { month: 'short' })
  const endMonth = inclusiveEnd.toLocaleDateString('en-US', { month: 'short' })
  const startDay = start.getDate()
  const endDay = inclusiveEnd.getDate()
  const startYear = inclusiveEnd.getFullYear()

  if (startMonth === endMonth)
    return `${startMonth} ${startDay} - ${endDay}, ${startYear}`

  return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${startYear}`
})

const getCalendarApi = () => calendarRef.value?.getApi()

const navigateCalendar = (direction: -1 | 1) => {
  const api = getCalendarApi()
  if (!api)
    return

  if (direction < 0)
    api.prev()
  else
    api.next()
}

const navigateToday = () => {
  getCalendarApi()?.gotoDate(DEFAULT_DEMO_DATE)
}

watch(viewType, (mode) => {
  getCalendarApi()?.changeView(mode === 'week' ? 'timeGridWeek' : 'timeGridDay')
})

// ─────────────────────── Dialog States ───────────────────────
const detailsDialog = ref(false)
const selectedEvent = ref<CalendarEvent | null>(null)

const createDialog = ref(false)
const newEventDate = ref(DEFAULT_DEMO_DATE)
const newEventTitle = ref('')
const newEventStartTime = ref('09:00')
const newEventEndTime = ref('10:00')
const newEventType = ref<'class' | 'time_off'>('class')

// Score History States
const showScoreHistory = ref(false)
const selectedHistoryStudent = ref<any>(null)

// Toast Snackbar States
const showSnackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

const openEventDetails = (evt: CalendarEvent) => {
  selectedEvent.value = evt
  detailsDialog.value = true
}

const openCreateDialog = (dateStr: string, hour: number) => {
  const clampedStart = Math.max(8, Math.min(21, hour))
  const clampedEnd = Math.min(22, clampedStart + 1)

  newEventDate.value = dateStr
  newEventStartTime.value = `${pad2(clampedStart)}:00`
  newEventEndTime.value = `${pad2(clampedEnd)}:00`
  newEventTitle.value = ''
  newEventType.value = 'class'
  createDialog.value = true
}

const saveNewEvent = () => {
  if (!newEventTitle.value.trim())
    return

  mockEvents.value.push({
    id: String(Date.now()),
    title: newEventTitle.value.trim(),
    date: newEventDate.value,
    startTime: newEventStartTime.value,
    endTime: newEventEndTime.value,
    type: newEventType.value,
  })

  createDialog.value = false
}

const deleteEvent = (id: string) => {
  mockEvents.value = mockEvents.value.filter(e => e.id !== id)
  detailsDialog.value = false
}

const startClass = (eventId: string) => {
  const evt = mockEvents.value.find(e => e.id === eventId)
  if (evt) {
    snackbarText.value = `Class "${evt.title}" started successfully!`
    snackbarColor.value = 'success'
    showSnackbar.value = true
  }
  detailsDialog.value = false
}

const seeStudentHistory = (student: any) => {
  selectedHistoryStudent.value = student
  showScoreHistory.value = true
}

const buildStudentScoreHistory = (_student: any) => {
  const questionTypes = ['Short Answer', 'Multiple Choice', 'Free Text'] as const
  const buildQuestions = (correctCount: number) =>
    Array.from({ length: 5 }, (_, i) => ({
      number: i + 1,
      type: questionTypes[i % questionTypes.length],
      correct: i < correctCount ? 1 : 0,
      total: 1,
      timeSpent: `${1 + (i % 3)}m ${10 + i * 5}s`,
    }))

  return [
    {
      label: 'First Score' as const,
      icon: 'ri-time-line',
      date: '2026-01-15',
      timeSpent: '8m 20s',
      score: 60,
      maxScore: 100,
      points: 60,
      questions: buildQuestions(3),
    },
    {
      label: 'Last Score' as const,
      icon: 'ri-time-line',
      date: '2026-01-18',
      timeSpent: '6m 45s',
      score: 80,
      maxScore: 100,
      points: 80,
      questions: buildQuestions(4),
    },
    {
      label: 'Best Score' as const,
      icon: 'ri-trophy-line',
      date: '2026-01-18',
      timeSpent: '5m 30s',
      score: 90,
      maxScore: 100,
      points: 90,
      questions: buildQuestions(5),
    },
  ]
}

const scoreHistoryAttempts = computed(() => {
  return selectedHistoryStudent.value ? buildStudentScoreHistory(selectedHistoryStudent.value) : []
})

// ─────────────────────── FullCalendar Events & Options ───────────────────────
const calendarEvents = computed<EventInput[]>(() =>
  mockEvents.value.map(evt => ({
    id: evt.id,
    title: evt.title,
    start: `${evt.date}T${evt.startTime}:00`,
    end: `${evt.date}T${evt.endTime}:00`,
    classNames: [
      evt.type === 'class' ? 'schedule-fc-event--class' : 'schedule-fc-event--time-off',
    ],
    extendedProps: {
      scheduleEvent: evt,
    },
  })),
)

const handleEventClick = (info: EventClickArg) => {
  const evt = info.event.extendedProps.scheduleEvent as CalendarEvent | undefined
  if (evt)
    openEventDetails(evt)
}

const handleDateClick = (info: DateClickArg) => {
  if (info.allDay)
    return

  openCreateDialog(formatIsoDate(info.date), info.date.getHours())
}

const handleDatesSet = (info: DatesSetArg) => {
  visibleRange.value = {
    start: info.start,
    end: info.end,
  }
}

const calendarOptions = computed<CalendarOptions>(() => ({
  plugins: [timeGridPlugin, interactionPlugin],
  initialView: viewType.value === 'week' ? 'timeGridWeek' : 'timeGridDay',
  initialDate: DEFAULT_DEMO_DATE,
  firstDay: 1,
  headerToolbar: false,
  allDaySlot: false,
  slotMinTime: '08:00:00',
  slotMaxTime: '22:00:00',
  slotDuration: '01:00:00',
  slotLabelInterval: '01:00:00',
  slotLabelFormat: {
    hour: 'numeric',
    meridiem: 'short',
  },
  dayHeaderFormat: {
    weekday: 'short',
    day: 'numeric',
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
  datesSet: handleDatesSet,
}))
</script>

<template>
  <section class="schedule-calendar-page">
    <UiSectionHeader
      title="Availability / Calendar"
      subtitle="Manage schedule class sessions and time-off slots."
      class="mb-6"
    >
      <template #actions>
        <VBtn
          color="primary"
          prepend-icon="ri-add-line"
          @click="openCreateDialog(DEFAULT_DEMO_DATE, 9)"
        >
          Add schedule
        </VBtn>
      </template>
    </UiSectionHeader>

    <VCard
      variant="outlined"
      class="bg-surface schedule-calendar-card"
      :elevation="0"
    >
      <!-- Calendar Header Navigation -->
      <VCardText class="d-flex align-center justify-space-between flex-wrap gap-4 py-4 px-6">
        <div class="d-flex align-center flex-wrap gap-3">
          <div class="d-flex align-center gap-2">
            <IconBtn
              variant="outlined"
              density="comfortable"
              aria-label="Previous period"
              @click="navigateCalendar(-1)"
            >
              <VIcon
                icon="ri-arrow-left-s-line"
                aria-hidden="true"
              />
            </IconBtn>
            <IconBtn
              variant="outlined"
              density="comfortable"
              aria-label="Next period"
              @click="navigateCalendar(1)"
            >
              <VIcon
                icon="ri-arrow-right-s-line"
                aria-hidden="true"
              />
            </IconBtn>
          </div>

          <VBtn
            variant="outlined"
            density="comfortable"
            @click="navigateToday"
          >
            Today
          </VBtn>

          <h2 class="text-h5 font-weight-medium ms-2 mb-0 tabular-nums">
            {{ dateRangeText }}
          </h2>
        </div>

        <!-- View Toggle Group -->
        <VBtnToggle
          v-model="viewType"
          mandatory
          class="custom-toggle-group"
          aria-label="Calendar view mode"
        >
          <VBtn
            value="week"
            class="px-4"
          >
            Week
          </VBtn>
          <VBtn
            value="day"
            class="px-4"
          >
            Day
          </VBtn>
        </VBtnToggle>
      </VCardText>

      <VDivider />

      <!-- FullCalendar Grid -->
      <div class="schedule-fc-scroll">
        <div :class="{ 'schedule-fc-inner': viewType === 'week' }">
          <ClientOnly>
            <FullCalendar
              ref="calendarRef"
              :options="calendarOptions"
            >
              <template #eventContent="{ event }">
                <div
                  v-if="event.extendedProps.scheduleEvent"
                  class="schedule-slot-content"
                >
                  <span class="text-caption font-weight-regular tabular-nums line-clamp-1">
                    {{ event.extendedProps.scheduleEvent.startTime }} - {{ event.extendedProps.scheduleEvent.endTime }}
                  </span>
                  <span class="text-body-2 font-weight-medium line-clamp-2 mt-1">
                    {{ event.extendedProps.scheduleEvent.title }}
                  </span>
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

    <!-- ─────────────────────── Detail Dialog ─────────────────────── -->
    <ScheduleDetailsDialog
      v-model:is-dialog-visible="detailsDialog"
      :event="selectedEvent"
      @delete-event="deleteEvent"
      @start-class="startClass"
      @see-history="seeStudentHistory"
    />

    <!-- Score History Dialog -->
    <ScoreHistoryDialog
      v-model:is-dialog-visible="showScoreHistory"
      :student="selectedHistoryStudent"
      :attempts="scoreHistoryAttempts"
    />

    <!-- Toast Snackbar -->
    <VSnackbar
      v-model="showSnackbar"
      :color="snackbarColor"
      location="top end"
    >
      {{ snackbarText }}
    </VSnackbar>

    <!-- ─────────────────────── Create Dialog ─────────────────────── -->
    <VDialog
      v-model="createDialog"
      max-width="450"
      aria-labelledby="create-schedule-title"
    >
      <VCard>
        <VCardTitle
          id="create-schedule-title"
          class="d-flex align-center justify-space-between py-4"
        >
          <span class="text-h6 font-weight-medium">New availability / event</span>
          <IconBtn
            variant="text"
            density="comfortable"
            aria-label="Close dialog"
            @click="createDialog = false"
          >
            <VIcon
              icon="ri-close-line"
              aria-hidden="true"
            />
          </IconBtn>
        </VCardTitle>
        <VDivider />
        <VCardText class="py-6">
          <VRow class="gap-y-4">
            <VCol
              cols="12"
              class="py-0"
            >
              <VTextField
                v-model="newEventTitle"
                label="Event title"
                placeholder="e.g. DPS-Adaptive-8C or Time Off"
                density="comfortable"
                hide-details
              />
            </VCol>

            <VCol
              cols="12"
              class="py-0"
            >
              <VTextField
                v-model="newEventDate"
                label="Date"
                type="date"
                density="comfortable"
                hide-details
              />
            </VCol>

            <VCol
              cols="6"
              class="py-0"
            >
              <VTextField
                v-model="newEventStartTime"
                label="Start time"
                type="time"
                density="comfortable"
                hide-details
              />
            </VCol>

            <VCol
              cols="6"
              class="py-0"
            >
              <VTextField
                v-model="newEventEndTime"
                label="End time"
                type="time"
                density="comfortable"
                hide-details
              />
            </VCol>

            <VCol
              cols="12"
              class="py-0"
            >
              <VRadioGroup
                v-model="newEventType"
                inline
                label="Event type"
              >
                <VRadio
                  label="Class session"
                  value="class"
                  color="primary"
                />
                <VRadio
                  label="Time off"
                  value="time_off"
                  color="secondary"
                />
              </VRadioGroup>
            </VCol>
          </VRow>
        </VCardText>
        <VDivider />
        <VCardActions class="pa-4 d-flex justify-end gap-2">
          <VBtn
            variant="outlined"
            color="secondary"
            @click="createDialog = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="primary"
            :disabled="!newEventTitle.trim()"
            @click="saveNewEvent"
          >
            Add schedule
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </section>
</template>

<style lang="scss">
@use "@core/scss/template/libs/full-calendar.scss";

.schedule-calendar-page {
  .schedule-calendar-card {
    border-radius: 12px;
  }

  .schedule-fc-scroll {
    overflow-x: auto;
  }

  .schedule-fc-inner {
    min-inline-size: 900px;
  }

  .fc {
    --fc-border-color: rgba(var(--v-border-color), var(--v-border-opacity));

    .fc-scrollgrid {
      border: none;
    }

    .fc-col-header-cell {
      background-color: rgb(var(--v-theme-surface));
      border-inline-end: 1px solid var(--fc-border-color) !important;
      padding-block: 6px;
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
      block-size: 5rem;
    }

    .fc-timegrid-slot-label-cushion {
      font-size: 0.75rem;
      color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
    }

    .fc-timegrid-event-harness {
      inset-inline: 2px !important;
    }

    .fc-timegrid-event {
      margin: 0 !important;
      border: none !important;
      border-radius: 6px !important;
      box-shadow: none !important;
      padding: 8px 10px !important;
      cursor: pointer;
      transition: opacity 150ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .schedule-fc-event--class {
      background-color: rgba(var(--v-theme-primary), 0.1) !important;
      border-inline-start: 3px solid rgb(var(--v-theme-primary)) !important;
      color: rgb(var(--v-theme-primary)) !important;
    }

    .schedule-fc-event--time-off {
      background-color: rgba(var(--v-theme-secondary), 0.1) !important;
      border-inline-start: 3px solid rgb(var(--v-theme-secondary)) !important;
      color: rgb(var(--v-theme-secondary)) !important;
    }

    @media (hover: hover) and (pointer: fine) {
      .fc-timegrid-event:hover {
        opacity: 0.88;
      }
    }

    .fc-timegrid-col-events {
      margin: 0 !important;
    }

    .fc-timegrid-slots td.fc-timegrid-slot-lane {
      cursor: pointer;
    }
  }

  .schedule-slot-content {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    block-size: 100%;
  }

  .line-clamp-1 {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
  }

  .line-clamp-2 {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .custom-toggle-group {
    border: 1px solid rgba(var(--v-theme-on-surface), 0.12) !important;
    border-radius: 8px !important;
    padding: 4px !important;
    background-color: rgb(var(--v-theme-surface)) !important;
    block-size: 44px !important;
    align-items: center;
    display: inline-flex;
    box-shadow: none !important;

    .v-btn {
      border-radius: 6px !important;
      block-size: 36px !important;
      min-inline-size: 70px !important;
      margin: 0 !important;
      border: none !important;
      background-color: transparent !important;
      color: rgba(var(--v-theme-on-surface), 0.7) !important;
      box-shadow: none !important;
      text-transform: capitalize !important;

      &.v-btn--active {
        background-color: rgba(var(--v-theme-primary), 0.08) !important;
        color: rgb(var(--v-theme-primary)) !important;
        font-weight: 500 !important;

        .v-btn__overlay {
          opacity: 0 !important;
        }
      }

      @media (hover: hover) and (pointer: fine) {
        &:not(.v-btn--active):hover {
          background-color: rgba(var(--v-theme-on-surface), 0.04) !important;
        }
      }
    }

    &.v-btn-group--divided .v-btn:not(:last-child) {
      border-inline-end-color: transparent !important;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .schedule-calendar-page .fc .fc-timegrid-event {
    transition: none !important;
  }
}
</style>
