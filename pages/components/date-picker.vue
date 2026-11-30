<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-date-picker' })
useHead({ title: 'Date Picker' })

// Preview: Single date picker
const selectedDate = ref('')

// Examples: Range, Presets, Date & Time, Form
const dateRange = ref('')
const presetKey = ref<string | null>(null)
const presetDate = ref('')
const eventDateTime = ref('')
const formDate = ref('')
const formSubmitted = ref(false)
const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
const formStatus = ref('Select a date and submit the form to test validation.')

// Variants
const inlineDate = ref('')
const multipleDates = ref('')
const timeOnly = ref('')
const compactDate = ref('')

// States
const constrainedDate = ref('')

const presetOptions = [
  { title: 'Today', value: 'today' },
  { title: 'Tomorrow', value: 'tomorrow' },
  { title: 'In 3 days', value: 'in-3-days' },
  { title: 'In a week', value: 'in-a-week' },
]

const formatIsoDate = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const applyPreset = (value: string | null) => {
  if (!value)
    return

  const target = new Date()
  if (value === 'tomorrow')
    target.setDate(target.getDate() + 1)
  else if (value === 'in-3-days')
    target.setDate(target.getDate() + 3)
  else if (value === 'in-a-week')
    target.setDate(target.getDate() + 7)

  presetDate.value = formatIsoDate(target)
}

const handleFormSubmit = async () => {
  formSubmitted.value = true
  const result = await formRef.value?.validate()
  formStatus.value = result?.valid
    ? `Form submitted with date: ${formDate.value}`
    : 'Please pick a date before submitting.'
}

const usage = `<AppDateTimePicker
  v-model="selectedDate"
  label="Pick a date"
  placeholder="Select date"
  append-inner-icon="ri-calendar-line"
  clearable
  :config="{ dateFormat: 'F j, Y' }"
/>`

const api = [
  {
    name: 'v-model',
    type: 'string',
    description: 'Bound date or date-range string formatted according to config.dateFormat.',
  },
  {
    name: 'config',
    type: 'Record<string, unknown>',
    description: 'Flatpickr configuration object (mode: "single" | "range" | "multiple", dateFormat, enableTime, noCalendar, inline, minDate, maxDate).',
  },
  {
    name: 'label / placeholder',
    type: 'string',
    description: 'Visible field label and placeholder text.',
  },
  {
    name: 'variant / density / clearable',
    type: 'string / boolean',
    description: 'VField styling (defaults to outlined and comfortable) and clear button support.',
  },
  {
    name: 'append-inner-icon / prepend-inner-icon',
    type: 'string',
    description: 'Remixicon name inside the input, typically ri-calendar-line or ri-time-line.',
  },
  {
    name: 'disabled / readonly / error-messages / rules',
    type: 'boolean / string | array',
    description: 'Control availability, read-only display, and Vuetify form validation feedback.',
  },
  {
    name: '@click:clear',
    type: 'event',
    description: 'Emitted when the clear icon resets modelValue to an empty string.',
  },
]

const accessibility = [
  'Always provide a visible label or aria-label describing the expected date (e.g. Date of birth, Start date).',
  'Support keyboard navigation inside the calendar popover (Arrow keys to move days, Enter to select, Escape to close).',
  'Communicate expected formats, min/max constraints, and validation errors in plain text below the field.',
  'Ensure calendar day selection and active states remain legible in both light and dark themes.',
]
</script>

<template>
  <BaseComponentDoc
    title="Date Picker"
    description="Select a single date, date range, or date and time using a calendar popover."
    component-name="AppDateTimePicker"
    source="@core/components/app-form-elements/AppDateTimePicker.vue"
    overview="AppDateTimePicker wraps vue-flatpickr-component inside Vuetify VInput and VField so date selection matches the project's outlined field styling and light/dark themes. Inspired by shadcn/ui Date Picker patterns, combine it with presets, range mode, or VForm validation."
    :usage="usage"
    :api="api"
    :accessibility="accessibility"
    examples-title="Examples"
    examples-description="Common shadcn-inspired compositions adapted to AppDateTimePicker and Vuetify."
  >
    <template #preview>
      <div class="date-picker-doc__stage">
        <AppDateTimePicker
          v-model="selectedDate"
          label="Pick a date"
          placeholder="Select date"
          append-inner-icon="ri-calendar-line"
          clearable
          :config="{ dateFormat: 'F j, Y' }"
        />
        <p role="status" class="text-body-2 text-medium-emphasis mt-4 mb-0">
          Selected: {{ selectedDate || 'None' }}
        </p>
      </div>
    </template>

    <template #examples>
      <VRow>
        <!-- Date Range Picker -->
        <VCol cols="12" md="6">
          <VCard variant="outlined" class="h-100">
            <VCardItem>
              <VCardTitle class="text-subtitle-1 font-weight-medium">
                Date range picker
              </VCardTitle>
              <VCardSubtitle>
                Select a start and end date for reports or bookings.
              </VCardSubtitle>
            </VCardItem>
            <VCardText>
              <AppDateTimePicker
                v-model="dateRange"
                label="Date range"
                placeholder="Pick a date range"
                append-inner-icon="ri-calendar-2-line"
                clearable
                :config="{ mode: 'range', dateFormat: 'M j, Y' }"
              />
              <p class="text-body-2 text-medium-emphasis mt-3 mb-0">
                Range: {{ dateRange || 'Not selected' }}
              </p>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Date Picker with Presets -->
        <VCol cols="12" md="6">
          <VCard variant="outlined" class="h-100">
            <VCardItem>
              <VCardTitle class="text-subtitle-1 font-weight-medium">
                With presets
              </VCardTitle>
              <VCardSubtitle>
                Pair a quick-select dropdown with the calendar input.
              </VCardSubtitle>
            </VCardItem>
            <VCardText class="d-flex flex-column gap-3">
              <VSelect
                v-model="presetKey"
                :items="presetOptions"
                label="Quick preset"
                placeholder="Choose a preset"
                clearable
                density="compact"
                hide-details
                @update:model-value="applyPreset"
              />
              <AppDateTimePicker
                v-model="presetDate"
                label="Scheduled date"
                placeholder="Select date"
                append-inner-icon="ri-calendar-line"
                clearable
                :config="{ dateFormat: 'Y-m-d' }"
              />
            </VCardText>
          </VCard>
        </VCol>

        <!-- Date & Time Picker -->
        <VCol cols="12" md="6">
          <VCard variant="outlined" class="h-100">
            <VCardItem>
              <VCardTitle class="text-subtitle-1 font-weight-medium">
                Date and time
              </VCardTitle>
              <VCardSubtitle>
                Enable time selection for scheduling meetings or deadlines.
              </VCardSubtitle>
            </VCardItem>
            <VCardText>
              <AppDateTimePicker
                v-model="eventDateTime"
                label="Meeting schedule"
                placeholder="Select date and time"
                append-inner-icon="ri-calendar-event-line"
                clearable
                :config="{ enableTime: true, dateFormat: 'Y-m-d H:i', time_24hr: true }"
              />
              <p class="text-body-2 text-medium-emphasis mt-3 mb-0">
                Scheduled: {{ eventDateTime || 'Not set' }}
              </p>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Form Integration -->
        <VCol cols="12" md="6">
          <VCard variant="outlined" class="h-100">
            <VCardItem>
              <VCardTitle class="text-subtitle-1 font-weight-medium">
                Form validation
              </VCardTitle>
              <VCardSubtitle>
                Validate required dates inside VForm before submission.
              </VCardSubtitle>
            </VCardItem>
            <VCardText>
              <VForm
                ref="formRef"
                :validate-on="formSubmitted ? 'input' : 'submit'"
                @submit.prevent="handleFormSubmit"
              >
                <AppDateTimePicker
                  v-model="formDate"
                  label="Date of birth"
                  placeholder="Select your date of birth"
                  append-inner-icon="ri-calendar-line"
                  clearable
                  :rules="[(v: string) => !!v || 'A date of birth is required.']"
                  :config="{ dateFormat: 'F j, Y', maxDate: 'today' }"
                />
                <div class="d-flex align-center justify-space-between gap-3 mt-4">
                  <p role="status" class="text-body-2 text-medium-emphasis mb-0">
                    {{ formStatus }}
                  </p>
                  <VBtn type="submit" color="primary" size="small">
                    Submit
                  </VBtn>
                </div>
              </VForm>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>
    </template>

    <template #variants>
      <VRow>
        <VCol cols="12" md="6">
          <p class="text-subtitle-2 mb-2">
            Inline calendar
          </p>
          <AppDateTimePicker
            v-model="inlineDate"
            placeholder="Select date"
            :config="{ inline: true, dateFormat: 'Y-m-d' }"
          />
          <p class="text-body-2 text-medium-emphasis mt-3 mb-0">
            Inline value: {{ inlineDate || 'None' }}
          </p>
        </VCol>

        <VCol cols="12" md="6" class="d-flex flex-column gap-4">
          <div>
            <p class="text-subtitle-2 mb-2">
              Multiple dates
            </p>
            <AppDateTimePicker
              v-model="multipleDates"
              label="Blackout dates"
              placeholder="Select multiple dates"
              append-inner-icon="ri-calendar-check-line"
              clearable
              :config="{ mode: 'multiple', dateFormat: 'Y-m-d' }"
            />
          </div>

          <div>
            <p class="text-subtitle-2 mb-2">
              Time picker only
            </p>
            <AppDateTimePicker
              v-model="timeOnly"
              label="Reminder time"
              placeholder="Select time"
              append-inner-icon="ri-time-line"
              clearable
              :config="{ enableTime: true, noCalendar: true, dateFormat: 'H:i', time_24hr: true }"
            />
          </div>

          <div>
            <p class="text-subtitle-2 mb-2">
              Compact density (filter bars)
            </p>
            <AppDateTimePicker
              v-model="compactDate"
              label="Filter by date"
              placeholder="Select date"
              append-inner-icon="ri-calendar-line"
              density="compact"
              hide-details
              clearable
              :config="{ dateFormat: 'F j, Y' }"
            />
          </div>
        </VCol>
      </VRow>
    </template>

    <template #states>
      <VRow>
        <VCol cols="12" md="6">
          <AppDateTimePicker
            model-value="2026-11-30"
            label="Disabled"
            append-inner-icon="ri-calendar-line"
            disabled
          />
        </VCol>
        <VCol cols="12" md="6">
          <AppDateTimePicker
            model-value="2026-11-30"
            label="Read-only"
            append-inner-icon="ri-calendar-line"
            readonly
          />
        </VCol>
        <VCol cols="12" md="6">
          <AppDateTimePicker
            label="Required date"
            placeholder="Select date"
            append-inner-icon="ri-calendar-line"
            error-messages="Please select a valid date."
          />
        </VCol>
        <VCol cols="12" md="6">
          <AppDateTimePicker
            v-model="constrainedDate"
            label="Future dates only"
            placeholder="From today onward"
            append-inner-icon="ri-calendar-line"
            clearable
            :config="{ minDate: 'today', dateFormat: 'F j, Y' }"
          />
        </VCol>
      </VRow>
    </template>
  </BaseComponentDoc>
</template>

<style scoped>
.date-picker-doc__stage {
  max-inline-size: 320px;
}
</style>
