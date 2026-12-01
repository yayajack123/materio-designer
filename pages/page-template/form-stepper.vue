<script setup lang="ts">
import AppDateTimePicker from '@core/components/app-form-elements/AppDateTimePicker.vue'
import AppStepper from '@core/components/AppStepper.vue'
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import UiAttachment from '@/components/ui/UiAttachment.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import {
  couponStoreOptions,
  couponTypeOptions,
  customerAgeRangeOptions,
  customerGenderOptions,
  customerProfessionOptions,
  customerRankOptions,
  customerRegionOptions,
  formStepperCustomers,
} from '@/data/formStepperCustomers'
import type { Attachment } from '@/types/attachment'

definePageMeta({ sidebarRoute: 'page-template-form-stepper' })
useHead({ title: 'Form Stepper template' })

const steps = [
  { title: 'Coupon Details', subtitle: 'Enter your coupon details' },
  { title: 'Customer Details', subtitle: 'Find and select customer to get this coupon' },
  { title: 'Summary', subtitle: 'See summary data of coupon' },
]

const currentStep = ref(0)
const step1Submitted = ref(false)
const step1FormRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
const attachmentRef = ref<{ resetValidation: () => void } | null>(null)

const createInitialForm = () => ({
  couponId: 'PH20240618001',
  name: 'Weekday Daypack 3 Hours',
  type: 'General',
  stores: ['Yaesu Store', 'Yoyogi Store', 'Machida Store'],
  startDate: '2024-06-18',
  startTime: '20:30',
  endDate: '2024-07-18',
  endTime: '20:30',
  description: 'Save up to 30% off everything at the weekday reading lounge section.',
  notes: [
    'Please be sure to present it at the reception desk.',
    'One use per person is allowed.',
  ],
  notificationActive: true,
  notificationTitle: 'New Coupon Available',
  notificationDescription: 'Enjoy your weekday daypack coupon across participating stores.',
  active: true,
  selectAllUsers: false,
})

const form = ref(createInitialForm())
const attachments = ref<Attachment[]>([])
const imageErrors = ref<string[]>([])

const createEmptyFilters = () => ({
  search: '',
  gender: null as string | null,
  ageRange: null as string | null,
  profession: null as string | null,
  region: null as string | null,
  memberRank: null as string | null,
  lastUsage: '',
  favoriteStoreOnly: false,
})

const draftFilters = ref(createEmptyFilters())
const appliedFilters = ref(createEmptyFilters())
const isFiltering = ref(false)
const customerPage = ref(1)
const customerPerPage = ref(5)

const discardDialog = ref(false)
const usersModalOpen = ref(false)
const snackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

const showFeedback = (message: string, color: 'success' | 'error' = 'success') => {
  snackbarMessage.value = message
  snackbarColor.value = color
  snackbar.value = true
}

const selectAllStores = computed({
  get: () => form.value.stores.length === couponStoreOptions.length,
  set: (checked: boolean) => {
    form.value.stores = checked ? [...couponStoreOptions] : []
  },
})

const requiredRule = (value: unknown) => Boolean(String(value ?? '').trim()) || 'This field is required.'
const storesRule = (value: unknown) => (Array.isArray(value) && value.length > 0) || 'Select at least one store.'
const endDateRule = () => !form.value.startDate || !form.value.endDate || form.value.endDate >= form.value.startDate || 'End date must be on or after start date.'

const addNote = () => {
  form.value.notes.push('')
}

const removeNote = (index: number) => {
  if (form.value.notes.length <= 1) {
    form.value.notes[0] = ''

    return
  }
  form.value.notes.splice(index, 1)
}

const matchesAgeRange = (age: number, range: string | null) => {
  if (!range) return true
  if (range === '18 - 25') return age >= 18 && age <= 25
  if (range === '26 - 35') return age >= 26 && age <= 35
  if (range === '36 - 45') return age >= 36 && age <= 45

  return age >= 46
}

const matchedCustomers = computed(() => {
  if (form.value.selectAllUsers)
    return formStepperCustomers

  const f = appliedFilters.value
  const q = f.search.trim().toLowerCase()

  return formStepperCustomers.filter(customer => {
    const matchQuery = !q
      || customer.name.toLowerCase().includes(q)
      || customer.memberCode.toLowerCase().includes(q)
      || customer.memberNumber.includes(q)
    const matchGender = !f.gender || customer.gender === f.gender
    const matchAge = matchesAgeRange(customer.age, f.ageRange)
    const matchProfession = !f.profession || customer.profession === f.profession
    const matchRegion = !f.region || customer.region === f.region
    const matchRank = !f.memberRank || customer.memberRank === f.memberRank
    const matchLastUsage = !f.lastUsage || customer.lastUsage >= f.lastUsage
    const matchFavorite = !f.favoriteStoreOnly || customer.favoriteStore

    return matchQuery && matchGender && matchAge && matchProfession && matchRegion && matchRank && matchLastUsage && matchFavorite
  })
})

const hasActiveFilters = computed(() => {
  const f = draftFilters.value

  return Boolean(
    f.search.trim()
    || f.gender
    || f.ageRange
    || f.profession
    || f.region
    || f.memberRank
    || f.lastUsage
    || f.favoriteStoreOnly,
  )
})

const applyFilters = () => {
  isFiltering.value = true
  customerPage.value = 1
  window.setTimeout(() => {
    appliedFilters.value = { ...draftFilters.value }
    isFiltering.value = false
  }, 180)
}

const resetFilters = () => {
  draftFilters.value = createEmptyFilters()
  appliedFilters.value = createEmptyFilters()
  customerPage.value = 1
  showFeedback('Customer filters reset.')
}

const customerHeaders = [
  { title: 'Name', key: 'name', sortable: false },
  { title: 'Gender & age', key: 'gender', sortable: false },
  { title: 'Member ID', key: 'memberCode', sortable: false },
  { title: 'Profession', key: 'profession', sortable: false },
  { title: 'Region', key: 'region', sortable: false },
]

const isStep1Valid = computed(() => {
  const f = form.value
  const baseValid = Boolean(
    f.name.trim()
    && f.type
    && f.stores.length > 0
    && f.startDate
    && f.endDate
    && f.endDate >= f.startDate
    && imageErrors.value.length === 0,
  )
  if (!f.notificationActive)
    return baseValid

  return baseValid && Boolean(f.notificationTitle.trim() && f.notificationDescription.trim())
})

const isActiveStepValid = computed(() => {
  if (currentStep.value === 0)
    return !step1Submitted.value || isStep1Valid.value

  return true
})

const goNext = async () => {
  if (currentStep.value === 0) {
    step1Submitted.value = true
    const result = await step1FormRef.value?.validate()
    if (!result?.valid || imageErrors.value.length) {
      showFeedback('Check the highlighted fields before continuing to Step 2.', 'error')

      return
    }
  }
  if (currentStep.value < steps.length - 1)
    currentStep.value += 1
}

const goPrevious = () => {
  if (currentStep.value > 0)
    currentStep.value -= 1
}

const confirmDiscard = () => {
  form.value = createInitialForm()
  attachments.value = []
  imageErrors.value = []
  attachmentRef.value?.resetValidation()
  draftFilters.value = createEmptyFilters()
  appliedFilters.value = createEmptyFilters()
  currentStep.value = 0
  step1Submitted.value = false
  discardDialog.value = false
  showFeedback('Form reset to demo defaults.')
}

const finishCoupon = () => {
  showFeedback(`Demo coupon "${form.value.name.trim()}" created for ${matchedCustomers.value.length} customer(s).`)
}

const formatDisplayDate = (date: string, time: string) => {
  if (!date) return 'Not available'

  return time ? `${date}, ${time}` : date
}

const summaryBasicFields = computed(() => [
  { label: 'Coupon ID', value: form.value.couponId },
  { label: 'Coupon name', value: form.value.name.trim() },
  { label: 'Coupon type', value: form.value.type },
  {
    label: 'Available in store',
    value: selectAllStores.value ? 'All stores' : form.value.stores.join(', '),
  },
  { label: 'Start date', value: formatDisplayDate(form.value.startDate, form.value.startTime) },
  { label: 'End date', value: formatDisplayDate(form.value.endDate, form.value.endTime) },
  { label: 'Description', value: form.value.description.trim() },
])

const activeNotes = computed(() => form.value.notes.map(note => note.trim()).filter(Boolean))
const coverPreviewUrl = computed(() => attachments.value[0]?.url || '')
const createdAtDisplay = 'Jun 18, 2024'
</script>

<template>
  <section class="form-stepper-page">
    <UiSectionHeader
      title="Add Coupon"
      description="Complete the form below to save this coupon data."
      :back="{ name: 'page-template-form' }"
      back-label="Back to form template"
      class="mb-6"
    >
      <template #actions>
        <TemplatePrompt template="formStepper" />
        <VBtn
          v-if="currentStep === 0"
          variant="outlined"
          @click="discardDialog = true"
        >
          Discard
        </VBtn>
        <VBtn
          v-else
          variant="outlined"
          @click="goPrevious"
        >
          Previous
        </VBtn>
        <VBtn
          v-if="currentStep < steps.length - 1"
          color="primary"
          @click="goNext"
        >
          Next
        </VBtn>
        <VBtn
          v-else
          color="primary"
          prepend-icon="ri-check-line"
          @click="finishCoupon"
        >
          Finish &amp; Create Coupon
        </VBtn>
      </template>
    </UiSectionHeader>

    <VCard
      variant="outlined"
      :elevation="0"
      class="stepper-card bg-surface pa-6 mb-6"
    >
      <AppStepper
        v-model:current-step="currentStep"
        :items="steps"
        :is-active-step-valid="isActiveStepValid"
      />
    </VCard>

    <!-- Step 1: Coupon Details -->
    <VForm
      v-if="currentStep === 0"
      ref="step1FormRef"
      :validate-on="step1Submitted ? 'input' : 'submit'"
      @submit.prevent="goNext"
    >
      <VRow>
        <VCol
          cols="12"
          md="8"
          class="d-flex flex-column gap-6"
        >
          <VCard
            variant="outlined"
            :elevation="0"
            class="stepper-card bg-surface pa-6"
          >
            <div class="d-flex align-center gap-3 mb-6">
              <VAvatar
                color="primary"
                variant="tonal"
                rounded
                size="32"
                aria-hidden="true"
              >
                <VIcon
                  icon="ri-book-read-line"
                  size="20"
                />
              </VAvatar>
              <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">
                Basic Information
              </h2>
            </div>

            <div class="d-flex flex-column gap-5">
              <VTextField
                v-model="form.name"
                label="Coupon name"
                placeholder="Enter coupon name"
                :rules="[requiredRule]"
              />

              <VSelect
                v-model="form.type"
                label="Coupon type"
                :items="couponTypeOptions"
                :rules="[requiredRule]"
              />

              <div>
                <VSelect
                  v-model="form.stores"
                  label="Available in store"
                  :items="couponStoreOptions"
                  multiple
                  chips
                  closable-chips
                  :rules="[storesRule]"
                />
                <VCheckbox
                  v-model="selectAllStores"
                  label="Select all store"
                  density="compact"
                  hide-details
                  class="mt-2"
                />
              </div>

              <VRow>
                <VCol
                  cols="12"
                  sm="6"
                >
                  <AppDateTimePicker
                    v-model="form.startDate"
                    label="Start date"
                    placeholder="Select start date"
                    :rules="[requiredRule]"
                  />
                </VCol>
                <VCol
                  cols="12"
                  sm="6"
                >
                  <AppDateTimePicker
                    v-model="form.startTime"
                    label="Start time"
                    placeholder="Select start time"
                    :config="{ enableTime: true, noCalendar: true, dateFormat: 'H:i', time_24hr: true }"
                    :rules="[requiredRule]"
                  />
                </VCol>
              </VRow>

              <VRow>
                <VCol
                  cols="12"
                  sm="6"
                >
                  <AppDateTimePicker
                    v-model="form.endDate"
                    label="End date"
                    placeholder="Select end date"
                    :rules="[requiredRule, endDateRule]"
                  />
                </VCol>
                <VCol
                  cols="12"
                  sm="6"
                >
                  <AppDateTimePicker
                    v-model="form.endTime"
                    label="End time"
                    placeholder="Select end time"
                    :config="{ enableTime: true, noCalendar: true, dateFormat: 'H:i', time_24hr: true }"
                    :rules="[requiredRule]"
                  />
                </VCol>
              </VRow>

              <VTextarea
                v-model="form.description"
                label="Description"
                placeholder="Describe coupon benefits and usage terms"
                rows="3"
              />
            </div>
          </VCard>

          <VCard
            variant="outlined"
            :elevation="0"
            class="stepper-card bg-surface pa-6"
          >
            <div class="d-flex align-center flex-wrap gap-3 mb-6">
              <VAvatar
                color="primary"
                variant="tonal"
                rounded
                size="32"
                aria-hidden="true"
              >
                <VIcon
                  icon="ri-information-line"
                  size="20"
                />
              </VAvatar>
              <h2 class="text-h5 font-weight-medium text-high-emphasis flex-grow-1 mb-0">
                Other Information
              </h2>
              <VBtn
                variant="outlined"
                size="small"
                prepend-icon="ri-add-line"
                @click="addNote"
              >
                Add Information Item
              </VBtn>
            </div>

            <div class="d-flex flex-column gap-4">
              <div
                v-for="(_, index) in form.notes"
                :key="index"
                class="d-flex align-center gap-3"
              >
                <VTextField
                  v-model="form.notes[index]"
                  :label="`Note ${index + 1}`"
                  placeholder="Enter additional coupon note"
                  hide-details="auto"
                  class="flex-grow-1"
                />
                <IconBtn
                  color="error"
                  :aria-label="`Remove note ${index + 1}`"
                  @click="removeNote(index)"
                >
                  <VIcon
                    icon="ri-delete-bin-line"
                    size="20"
                    aria-hidden="true"
                  />
                  <VTooltip
                    activator="parent"
                    location="top"
                  >
                    Remove note
                  </VTooltip>
                </IconBtn>
              </div>
            </div>
          </VCard>

          <VCard
            variant="outlined"
            :elevation="0"
            class="stepper-card bg-surface pa-6"
          >
            <div class="d-flex align-center flex-wrap gap-3 mb-6">
              <VAvatar
                color="primary"
                variant="tonal"
                rounded
                size="32"
                aria-hidden="true"
              >
                <VIcon
                  icon="ri-notification-line"
                  size="20"
                />
              </VAvatar>
              <h2 class="text-h5 font-weight-medium text-high-emphasis flex-grow-1 mb-0">
                Send Notification
              </h2>
              <VSwitch
                v-model="form.notificationActive"
                :label="form.notificationActive ? 'Active' : 'Inactive'"
                color="primary"
                hide-details
              />
            </div>

            <div
              v-if="form.notificationActive"
              class="d-flex flex-column gap-5"
            >
              <VTextField
                v-model="form.notificationTitle"
                label="Title"
                placeholder="Enter notification title"
                :rules="[requiredRule]"
              />
              <VTextarea
                v-model="form.notificationDescription"
                label="Description"
                placeholder="Enter notification body"
                rows="3"
                :rules="[requiredRule]"
              />
            </div>
            <p
              v-else
              class="text-body-2 text-medium-emphasis mb-0"
            >
              Notification is disabled. Turn on Active to send a push notification when this coupon is created.
            </p>
          </VCard>
        </VCol>

        <VCol
          cols="12"
          md="4"
        >
          <VCard
            variant="outlined"
            :elevation="0"
            class="stepper-card bg-surface pa-6"
          >
            <div class="d-flex align-center gap-3 mb-6">
              <VAvatar
                color="primary"
                variant="tonal"
                rounded
                size="32"
                aria-hidden="true"
              >
                <VIcon
                  icon="ri-settings-3-line"
                  size="20"
                />
              </VAvatar>
              <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">
                Settings
              </h2>
            </div>

            <div class="switch-box">
              <VSwitch
                v-model="form.active"
                :label="form.active ? 'Active' : 'Inactive'"
                color="primary"
                hide-details
              />
            </div>

            <VDivider class="my-6" />

            <UiAttachment
              ref="attachmentRef"
              v-model="attachments"
              label="Coupon cover"
              kind="image"
              accept="image/jpeg,image/png"
              :max-file-size="500 * 1024"
              :aspect-ratio="1"
              hint="Upload JPG or PNG, ratio 1:1 with maximal file size 500 KB."
              @errors="imageErrors = $event"
            />
          </VCard>
        </VCol>
      </VRow>
    </VForm>

    <!-- Step 2: Customer Details -->
    <VCard
      v-else-if="currentStep === 1"
      variant="outlined"
      :elevation="0"
      class="stepper-card bg-surface"
    >
      <div class="d-flex flex-wrap align-center justify-space-between gap-4 pa-5 border-b">
        <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">
          Filtered customer
        </h2>
        <VSwitch
          v-model="form.selectAllUsers"
          label="Select All User"
          color="primary"
          hide-details
        />
      </div>

      <div
        v-if="!form.selectAllUsers"
        class="pa-5 border-b"
      >
        <VRow dense>
          <VCol
            cols="12"
            sm="6"
            lg="3"
          >
            <VTextField
              v-model="draftFilters.search"
              placeholder="Search Cust. ID or Num"
              aria-label="Search customer ID or number"
              prepend-inner-icon="ri-search-line"
              density="compact"
              clearable
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            sm="6"
            lg="3"
          >
            <VSelect
              v-model="draftFilters.gender"
              label="Gender"
              :items="customerGenderOptions"
              density="compact"
              clearable
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            sm="6"
            lg="3"
          >
            <VSelect
              v-model="draftFilters.ageRange"
              label="Age Range"
              :items="customerAgeRangeOptions"
              density="compact"
              clearable
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            sm="6"
            lg="3"
          >
            <VSelect
              v-model="draftFilters.profession"
              label="Profession"
              :items="customerProfessionOptions"
              density="compact"
              clearable
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            sm="6"
            lg="3"
          >
            <VSelect
              v-model="draftFilters.region"
              label="Region"
              :items="customerRegionOptions"
              density="compact"
              clearable
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            sm="6"
            lg="3"
          >
            <VSelect
              v-model="draftFilters.memberRank"
              label="Member Rank"
              :items="customerRankOptions"
              density="compact"
              clearable
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            sm="6"
            lg="3"
          >
            <AppDateTimePicker
              v-model="draftFilters.lastUsage"
              placeholder="Last usage date"
              aria-label="Last usage date"
              density="compact"
              hide-details
            />
          </VCol>
          <VCol
            cols="12"
            sm="6"
            lg="3"
            class="d-flex align-center"
          >
            <VSwitch
              v-model="draftFilters.favoriteStoreOnly"
              label="Users who set store as favorite"
              color="primary"
              density="compact"
              hide-details
            />
          </VCol>
        </VRow>

        <div class="d-flex flex-wrap align-center justify-space-between gap-3 mt-5">
          <div class="d-flex align-center gap-3">
            <span class="text-body-2 text-medium-emphasis">Total result</span>
            <VChip
              color="primary"
              variant="tonal"
              size="small"
              class="font-weight-medium tabular-nums"
            >
              {{ matchedCustomers.length }} Users
            </VChip>
          </div>
          <div class="d-flex flex-row flex-wrap align-center gap-3">
            <VBtn
              color="primary"
              variant="tonal"
              :loading="isFiltering"
              @click="applyFilters"
            >
              Apply Filter
            </VBtn>
            <VBtn
              color="secondary"
              variant="text"
              :disabled="!hasActiveFilters"
              @click="resetFilters"
            >
              Reset Filter
            </VBtn>
          </div>
        </div>
      </div>

      <div
        v-else
        class="d-flex align-center gap-3 pa-5 border-b"
      >
        <span class="text-body-2 text-medium-emphasis">Total result</span>
        <VChip
          color="primary"
          variant="tonal"
          size="small"
          class="font-weight-medium tabular-nums"
        >
          All Users ({{ formStepperCustomers.length }})
        </VChip>
      </div>

      <div class="table-scroll">
        <VDataTable
          v-model:page="customerPage"
          v-model:items-per-page="customerPerPage"
          :headers="customerHeaders"
          :items="form.selectAllUsers ? [] : matchedCustomers"
          :loading="isFiltering"
          :items-per-page-options="[5, 10, 20]"
          class="stepper-customer-table text-no-wrap"
        >
          <template #item.name="{ item }">
            <div class="d-flex align-center gap-3 py-2">
              <VAvatar
                size="34"
                color="grey-50"
                class="avatar-subtle-border"
                aria-hidden="true"
              >
                <span class="text-caption font-weight-medium text-high-emphasis">{{ item.initials }}</span>
              </VAvatar>
              <div>
                <div class="text-body-1 font-weight-medium text-high-emphasis">
                  {{ item.name }}
                </div>
                <div class="text-body-2 text-medium-emphasis tabular-nums">
                  MEMBER ID : {{ item.memberNumber }}
                </div>
              </div>
            </div>
          </template>

          <template #item.gender="{ item }">
            <div class="py-2">
              <div class="text-body-1 text-high-emphasis">
                {{ item.gender }}
              </div>
              <div class="text-body-2 text-medium-emphasis">
                {{ item.age }} Years Old
              </div>
            </div>
          </template>

          <template #item.memberCode="{ item }">
            <span class="text-body-1 text-high-emphasis tabular-nums">{{ item.memberCode }}</span>
          </template>

          <template #item.profession="{ item }">
            <span class="text-body-1 text-high-emphasis">{{ item.profession }}</span>
          </template>

          <template #item.region="{ item }">
            <span class="text-body-1 text-high-emphasis">{{ item.region }}</span>
          </template>

          <template #no-data>
            <div class="py-8 text-center">
              <p class="text-body-1 text-medium-emphasis mb-2">
                {{ form.selectAllUsers ? 'You selected all customers for this coupon.' : 'No customers match the current filters.' }}
              </p>
              <VBtn
                v-if="!form.selectAllUsers && hasActiveFilters"
                variant="text"
                @click="resetFilters"
              >
                Reset Filter
              </VBtn>
            </div>
          </template>
        </VDataTable>
      </div>
    </VCard>

    <!-- Step 3: Summary -->
    <VRow v-else>
      <VCol
        cols="12"
        md="8"
        class="d-flex flex-column gap-6"
      >
        <VCard
          variant="outlined"
          :elevation="0"
          class="stepper-card bg-surface pa-6"
        >
          <div class="d-flex align-center flex-wrap justify-space-between gap-3 mb-4">
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">
              Filtered customer on this coupon
            </h2>
            <VChip
              color="primary"
              variant="tonal"
              size="small"
              class="font-weight-medium tabular-nums"
            >
              {{ matchedCustomers.length }} Users
            </VChip>
          </div>

          <p
            v-if="form.selectAllUsers"
            class="text-body-1 text-medium-emphasis mb-0"
          >
            All customers ({{ formStepperCustomers.length }} users) are selected to receive this coupon.
          </p>

          <template v-else-if="matchedCustomers.length">
            <div class="d-flex flex-column gap-3 mb-5">
              <div
                v-for="customer in matchedCustomers.slice(0, 2)"
                :key="customer.id"
                class="d-flex align-center gap-3 pa-3 border rounded-lg"
              >
                <VAvatar
                  size="34"
                  color="grey-50"
                  class="avatar-subtle-border"
                  aria-hidden="true"
                >
                  <span class="text-caption font-weight-medium text-high-emphasis">{{ customer.initials }}</span>
                </VAvatar>
                <div class="min-w-0">
                  <div class="text-body-1 font-weight-medium text-high-emphasis text-truncate">
                    {{ customer.name }}
                  </div>
                  <div class="text-body-2 text-medium-emphasis tabular-nums">
                    MEMBER ID : {{ customer.memberNumber }}
                  </div>
                </div>
              </div>
            </div>

            <VBtn
              variant="outlined"
              @click="usersModalOpen = true"
            >
              See All Users ({{ matchedCustomers.length }} Users)
            </VBtn>
          </template>

          <p
            v-else
            class="text-body-1 text-medium-emphasis mb-0"
          >
            No customers matched your Step 2 filter criteria.
          </p>
        </VCard>

        <VCard
          variant="outlined"
          :elevation="0"
          class="stepper-card bg-surface pa-6"
        >
          <div class="d-flex align-center gap-3 mb-4">
            <VAvatar
              color="primary"
              variant="tonal"
              rounded
              size="32"
              aria-hidden="true"
            >
              <VIcon
                icon="ri-book-read-line"
                size="20"
              />
            </VAvatar>
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">
              Basic Information
            </h2>
          </div>

          <dl class="detail-fields ms-md-11">
            <div
              v-for="field in summaryBasicFields"
              :key="field.label"
              class="detail-row py-4 border-b"
            >
              <dt class="text-body-1 font-weight-medium text-high-emphasis">
                {{ field.label }}
              </dt>
              <dd
                class="text-body-1 ms-0 detail-value"
                :class="field.value ? 'text-high-emphasis' : 'text-medium-emphasis'"
              >
                {{ field.value || 'Not available' }}
              </dd>
            </div>
          </dl>
        </VCard>

        <VCard
          variant="outlined"
          :elevation="0"
          class="stepper-card bg-surface pa-6"
        >
          <div class="d-flex align-center gap-3 mb-4">
            <VAvatar
              color="primary"
              variant="tonal"
              rounded
              size="32"
              aria-hidden="true"
            >
              <VIcon
                icon="ri-information-line"
                size="20"
              />
            </VAvatar>
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">
              Other Information
            </h2>
          </div>

          <dl class="detail-fields ms-md-11">
            <div
              v-if="activeNotes.length"
              class="detail-row py-4 border-b"
            >
              <dt class="text-body-1 font-weight-medium text-high-emphasis">
                Note
              </dt>
              <dd class="text-body-1 text-high-emphasis ms-0 detail-value">
                <ul class="ps-4 mb-0">
                  <li
                    v-for="(note, index) in activeNotes"
                    :key="index"
                    class="mb-1"
                  >
                    {{ note }}
                  </li>
                </ul>
              </dd>
            </div>
            <p
              v-else
              class="text-body-1 text-medium-emphasis mb-0"
            >
              Not available
            </p>
          </dl>
        </VCard>

        <VCard
          variant="outlined"
          :elevation="0"
          class="stepper-card bg-surface pa-6"
        >
          <div class="d-flex align-center flex-wrap gap-3 mb-4">
            <VAvatar
              color="primary"
              variant="tonal"
              rounded
              size="32"
              aria-hidden="true"
            >
              <VIcon
                icon="ri-notification-line"
                size="20"
              />
            </VAvatar>
            <h2 class="text-h5 font-weight-medium text-high-emphasis flex-grow-1 mb-0">
              Notification
            </h2>
            <VChip
              :color="form.notificationActive ? 'success' : 'secondary'"
              variant="tonal"
              size="small"
              class="font-weight-medium"
            >
              {{ form.notificationActive ? 'Active' : 'Inactive' }}
            </VChip>
          </div>

          <dl
            v-if="form.notificationActive"
            class="detail-fields ms-md-11"
          >
            <div class="detail-row py-4 border-b">
              <dt class="text-body-1 font-weight-medium text-high-emphasis">
                Title
              </dt>
              <dd class="text-body-1 text-high-emphasis ms-0 detail-value">
                {{ form.notificationTitle || 'Not available' }}
              </dd>
            </div>
            <div class="detail-row py-4 border-b">
              <dt class="text-body-1 font-weight-medium text-high-emphasis">
                Description
              </dt>
              <dd class="text-body-1 text-high-emphasis ms-0 detail-value">
                {{ form.notificationDescription || 'Not available' }}
              </dd>
            </div>
          </dl>
          <p
            v-else
            class="text-body-1 text-medium-emphasis mb-0 ms-md-11"
          >
            Notification will not be sent for this coupon.
          </p>
        </VCard>
      </VCol>

      <VCol
        cols="12"
        md="4"
      >
        <VCard
          variant="outlined"
          :elevation="0"
          class="stepper-card bg-surface pa-6"
        >
          <div class="d-flex align-center gap-3 mb-5">
            <VAvatar
              color="primary"
              variant="tonal"
              rounded
              size="32"
              aria-hidden="true"
            >
              <VIcon
                icon="ri-settings-3-line"
                size="20"
              />
            </VAvatar>
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">
              Settings
            </h2>
          </div>

          <dl class="d-flex flex-column gap-5">
            <div>
              <dt class="text-body-2 text-medium-emphasis mb-1">
                Status
              </dt>
              <dd class="ms-0">
                <VChip
                  :color="form.active ? 'success' : 'secondary'"
                  variant="tonal"
                  size="small"
                  class="font-weight-medium"
                >
                  {{ form.active ? 'Active' : 'Inactive' }}
                </VChip>
              </dd>
            </div>
            <div>
              <dt class="text-body-2 text-medium-emphasis mb-1">
                Created at
              </dt>
              <dd class="text-body-1 text-high-emphasis ms-0">
                {{ createdAtDisplay }}
              </dd>
            </div>
          </dl>

          <VDivider class="my-6" />

          <p class="text-body-2 font-weight-medium text-high-emphasis mb-3">
            Coupon cover
          </p>
          <VImg
            v-if="coverPreviewUrl"
            :src="coverPreviewUrl"
            alt="Coupon cover preview"
            aspect-ratio="1"
            cover
            class="rounded-lg border"
          />
          <div
            v-else
            class="cover-placeholder d-flex flex-column align-center justify-center rounded-lg border pa-6 text-center"
          >
            <VIcon
              icon="ri-image-line"
              size="28"
              color="secondary"
              class="mb-2"
              aria-hidden="true"
            />
            <span class="text-body-2 text-medium-emphasis">No cover image uploaded</span>
          </div>
        </VCard>
      </VCol>
    </VRow>

    <!-- Selected Users Modal -->
    <VDialog
      v-model="usersModalOpen"
      max-width="480"
      aria-labelledby="selected-users-dialog-title"
    >
      <VCard>
        <DialogCloseBtn @click="usersModalOpen = false" />
        <VCardTitle id="selected-users-dialog-title">
          Filtered customer on this coupon
        </VCardTitle>
        <VDivider />
        <VCardText class="selected-users-list pa-6">
          <div class="d-flex flex-column gap-3">
            <div
              v-for="customer in matchedCustomers"
              :key="customer.id"
              class="d-flex align-center gap-3 pa-3 border rounded-lg"
            >
              <VAvatar
                size="34"
                color="grey-50"
                class="avatar-subtle-border"
                aria-hidden="true"
              >
                <span class="text-caption font-weight-medium text-high-emphasis">{{ customer.initials }}</span>
              </VAvatar>
              <div class="min-w-0">
                <div class="text-body-1 font-weight-medium text-high-emphasis text-truncate">
                  {{ customer.name }}
                </div>
                <div class="text-body-2 text-medium-emphasis tabular-nums">
                  MEMBER ID : {{ customer.memberNumber }}
                </div>
              </div>
            </div>
          </div>
        </VCardText>
        <VDivider />
        <VCardActions class="pa-4">
          <VSpacer />
          <VBtn
            variant="outlined"
            @click="usersModalOpen = false"
          >
            Close
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Discard Confirmation Dialog -->
    <VDialog
      v-model="discardDialog"
      max-width="440"
      aria-labelledby="discard-stepper-title"
    >
      <VCard>
        <DialogCloseBtn @click="discardDialog = false" />
        <VCardTitle id="discard-stepper-title">
          Discard changes?
        </VCardTitle>
        <VCardText>
          Reset this demo coupon stepper back to its initial values?
        </VCardText>
        <VCardActions>
          <VBtn
            color="secondary"
            variant="outlined"
            @click="discardDialog = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="primary"
            @click="confirmDiscard"
          >
            Discard
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <VSnackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="4000"
    >
      {{ snackbarMessage }}
      <template #actions>
        <VBtn
          variant="text"
          :color="snackbarColor === 'error' ? 'on-error' : 'on-success'"
          @click="snackbar = false"
        >
          Close
        </VBtn>
      </template>
    </VSnackbar>
  </section>
</template>

<style scoped>
.stepper-card {
  border-radius: 12px;
}

.switch-box {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  padding: 6px 16px;
}

.avatar-subtle-border {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}

.table-scroll {
  overflow-x: auto;
}

.stepper-customer-table :deep(th),
.stepper-customer-table :deep(td) {
  padding-inline: 20px;
}

.detail-row {
  display: grid;
  grid-template-columns: minmax(120px, 240px) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.detail-value {
  overflow-wrap: anywhere;
}

.cover-placeholder {
  aspect-ratio: 1;
  background: rgba(var(--v-theme-on-surface), 0.02);
}

.selected-users-list {
  max-block-size: 460px;
  overflow-y: auto;
}

.min-w-0 {
  min-inline-size: 0;
}

@media (max-width: 599px) {
  .detail-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }
}
</style>
